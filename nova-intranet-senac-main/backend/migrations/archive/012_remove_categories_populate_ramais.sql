-- Migration 012: Remove categories table and populate ramais/unidades

-- Step 1: Remove foreign key constraint from tools table
ALTER TABLE tools DROP CONSTRAINT fk_tools_category;

-- Step 2: Drop category_id column from tools
ALTER TABLE tools DROP COLUMN category_id;

-- Step 3: Drop categories table
DROP TABLE IF EXISTS categories;

-- Step 4: Populate unidades with unique setores from ramais data
-- Note: This should be run after the ramais table has been populated with data
INSERT IGNORE INTO unidades (id, unidade, created_at, updated_at)
SELECT DISTINCT 
  CONCAT(LEFT(REPLACE(LOWER(r.setor), ' ', '-'), 26), '-', SUBSTRING(MD5(r.setor), 1, 8)) AS id,
  r.setor AS unidade,
  NOW(),
  NOW()
FROM ramais r
WHERE r.setor IS NOT NULL AND r.setor != '';

-- Step 5: Update ramais to link with unidades
UPDATE ramais r
SET r.unidade_id = (
  SELECT u.id 
  FROM unidades u 
  WHERE u.unidade = r.setor 
  LIMIT 1
)
WHERE r.unidade_id IS NULL AND r.setor IS NOT NULL;
