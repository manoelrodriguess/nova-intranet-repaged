/**
 * Converts MySQL queries to SQL Server syntax
 * Handles placeholders, date functions, and LIMIT/OFFSET patterns
 */
export function convertMySQLtoSQLServer(query, params = []) {
  let convertedQuery = query;
  let convertedParams = [...(params || [])];
  
  // Step 1: Replace date functions with static intervals
  convertedQuery = convertedQuery.replace(/NOW\(\)/g, 'GETDATE()');
  convertedQuery = convertedQuery.replace(/DATE_ADD\(NOW\(\), INTERVAL (\d+) DAY\)/g, 'DATEADD(day, $1, GETDATE())');
  convertedQuery = convertedQuery.replace(/DATE_SUB\(NOW\(\), INTERVAL (\d+) DAY\)/g, 'DATEADD(day, -$1, GETDATE())');
  convertedQuery = convertedQuery.replace(/DATE_ADD\(([^,]+), INTERVAL (\d+) DAY\)/g, 'DATEADD(day, $2, $1)');
  convertedQuery = convertedQuery.replace(/DATE_SUB\(([^,]+), INTERVAL (\d+) DAY\)/g, 'DATEADD(day, -$2, $1)');
  
  // Step 2: Extract and handle LIMIT clauses to place TOP correctly
  // Handle "LIMIT n" -> "TOP n" (place after SELECT)
  let topValue = null;
  let offsetFetchClause = '';
  
  // Check for LIMIT offset, count pattern (numeric)
  const limitOffsetNumMatch = convertedQuery.match(/LIMIT\s+(\d+)\s*,\s*(\d+)/);
  if (limitOffsetNumMatch) {
    const offset = limitOffsetNumMatch[1];
    const count = limitOffsetNumMatch[2];
    offsetFetchClause = `OFFSET ${offset} ROWS FETCH NEXT ${count} ROWS ONLY`;
    convertedQuery = convertedQuery.replace(/LIMIT\s+\d+\s*,\s*\d+/, offsetFetchClause);
  }
  
  // Check for LIMIT n (numeric only)
  const limitNumMatch = convertedQuery.match(/LIMIT\s+(\d+)(?!\s*,|\s+OFFSET|\s+ROWS)/);
  if (limitNumMatch && !offsetFetchClause) {
    topValue = limitNumMatch[1];
    convertedQuery = convertedQuery.replace(/LIMIT\s+\d+(?!\s*,|\s+OFFSET|\s+ROWS)/, '');
  }
  
  // Check for LIMIT ? OFFSET ? pattern
  if (/LIMIT\s+\?\s+OFFSET\s+\?/.test(convertedQuery)) {
    // This will be handled specially - keep markers for now
    convertedQuery = convertedQuery.replace(/LIMIT\s+\?\s+OFFSET\s+\?/, 'OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY');
    
    if (convertedParams.length >= 2) {
      convertedParams = convertedParams.slice(0, -2);
    }
  } else if (/LIMIT\s+\?(?!\s*OFFSET)/.test(convertedQuery)) {
    // Simple LIMIT ? - will use TOP marker
    convertedQuery = convertedQuery.replace(/LIMIT\s+\?/, '');
  }
  
  // Step 3: Apply TOP if we found a numeric LIMIT
  if (topValue && !offsetFetchClause) {
    // Place TOP right after SELECT (with potential DISTINCT)
    convertedQuery = convertedQuery.replace(/SELECT\s+(DISTINCT\s+)?/i, `SELECT $1TOP ${topValue} `);
  }
  
  // Step 4: Replace remaining ? with @paramN
  let paramIndex = 0;
  convertedQuery = convertedQuery.replace(/\?/g, () => {
    return `@param${paramIndex++}`;
  });
  
  return { query: convertedQuery, params: convertedParams, paramCount: paramIndex };
}
