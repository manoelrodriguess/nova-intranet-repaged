export function normalizeAccessPermissions(value) {
  if (!value || !['completa', 'parcial', 'nenhuma'].includes(value.level)) {
    throw new Error('Nível de permissões inválido');
  }
  const complete = value.level === 'completa';
  const partial = value.level === 'parcial';
  if (partial && ['sql', 'psg', 'sites_senac'].some((key) => typeof value[key] !== 'boolean')) {
    throw new Error('Os acessos devem ser valores booleanos');
  }
  return {
    level: value.level,
    sql: complete || (partial && value.sql),
    psg: complete || (partial && value.psg),
    sites_senac: complete || (partial && value.sites_senac),
  };
}

export function readAccessPermissions(value) {
  try {
    return normalizeAccessPermissions(typeof value === 'string' ? JSON.parse(value) : value);
  } catch {
    return { level: 'nenhuma', sql: false, psg: false, sites_senac: false };
  }
}
