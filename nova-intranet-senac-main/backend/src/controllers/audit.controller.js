import { db } from '../config/db.js';

function formatStoredBrasiliaDate(value) {
  if (!value) return value;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const pad = (part, size = 2) => String(part).padStart(size, '0');

  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
  ].join('-') + 'T' + [
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
  ].join(':') + `.${pad(date.getUTCMilliseconds(), 3)}-03:00`;
}

// Mapeamento de nomes técnicos para português legível
const fieldLabels = {
  'name': 'Nome',
  'nome': 'Nome',
  'email': 'Email',
  'chapa': 'Chapa do usuário',
  'role': 'Cargo',
  'cargo': 'Cargo',
  'sector_id': 'Setor',
  'sector_name': 'Setor',
  'unidade': 'Setor',
  'is_active': 'Status do usuário',
  'is_admin': 'Administrador',
  'password_hash': 'Senha',
  'senha': 'Senha',
  'created_at': 'Data de criação',
  'updated_at': 'Data de atualização',
};

// Formatar valor para exibição
async function formatValue(value, field) {
  // Se for sector_id, buscar o nome do setor
  if (field === 'sector_id' && value && /^\d+$/.test(String(value))) {
    try {
      const [sectors] = await db.query('SELECT TOP 1 unidade FROM Unidade WHERE id = ?', [value]);
      if (sectors.length > 0) {
        return sectors[0].unidade;
      }
    } catch (e) {
      // Se der erro, retorna o ID mesmo
    }
  }
  
  if (field === 'role') {
    const roleMap = {
      'USER': 'Usuário',
      'ADMIN': 'Administrador',
      'EDITOR': 'Editor',
      'EMPLOYEE': 'Funcionário',
      'INTERN': 'Estagiário',
      'GERENTE': 'Gerente',
    };
    return roleMap[value] || value;
  }
  
  // Se for is_active, traduzir
  if (field === 'is_active') {
    return value === 1 || value === true ? 'Ativo' : 'Inativo';
  }

  if (field === 'is_admin') {
    return value === 1 || value === true ? 'Sim' : 'NÃ£o';
  }
  
  // Se for null ou undefined, mostrar como "-"
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  
  return String(value);
}

function normalizeUserAuditValue(value) {
  if (!value || typeof value !== 'object') {
    return value;
  }

  const normalized = { ...value };

  if (normalized.name === undefined && normalized.nome !== undefined) {
    normalized.name = normalized.nome;
  }
  if (normalized.sector_name === undefined && normalized.unidade !== undefined) {
    normalized.sector_name = normalized.unidade;
  }

  delete normalized.nome;
  delete normalized.unidade;
  delete normalized.senha;
  delete normalized.password_hash;

  return normalized;
}

// Extrair e formatar apenas os campos que mudaram
async function extractChangedFields(before, after) {
  const changes = [];
  
  if (!before || !after) {
    return changes;
  }

  before = normalizeUserAuditValue(before);
  after = normalizeUserAuditValue(after);
  
  // Encontrar campos que mudaram
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);
  
  for (const key of allKeys) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      // Ignorar campos técnicos que não interessam ao usuário
      if (['updated_at', 'created_at'].includes(key)) {
        continue;
      }
      
      const beforeValue = await formatValue(before[key], key);
      const afterValue = await formatValue(after[key], key);
      
      changes.push({
        field: key,
        label: fieldLabels[key] || key,
        before: beforeValue,
        after: afterValue,
      });
    }
  }
  
  return changes;
}

export async function listAuditLogs(req, res) {
  try {
    const limit = Math.min(500, Math.max(1, parseInt(req.query.limit || '100', 10)));
    const offset = Math.max(0, parseInt(req.query.offset || '0', 10));
    const where = ["(a.entity IS NULL OR a.entity <> 'documents')"];
    const params = [];

    if (req.query.userId) {
      where.push('a.user_id = ?');
      params.push(req.query.userId);
    }
    if (req.query.module) {
      where.push('a.module LIKE ?');
      params.push(`%${req.query.module}%`);
    }
    if (req.query.actionType) {
      where.push('a.action_type = ?');
      params.push(req.query.actionType.toUpperCase());
    }
    if (req.query.fromDate) {
      where.push('a.created_at >= ?');
      params.push(`${req.query.fromDate}T00:00:00`);
    }
    if (req.query.toDate) {
      where.push('a.created_at < DATEADD(day, 1, ?)');
      params.push(`${req.query.toDate}T00:00:00`);
    }
    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await db.query(
      `SELECT a.id, a.user_id, u.nome AS user_name, a.action, a.action_type, a.module, a.entity, a.entity_id, a.target_field, a.before_value, a.after_value, a.ip, a.origin, a.meta, a.created_at
       FROM audit_logs a
       LEFT JOIN Colaborador u ON LTRIM(RTRIM(u.chapa)) = LTRIM(RTRIM(a.user_id))
       ${whereClause}
       ORDER BY a.created_at DESC
       OFFSET ? ROWS FETCH NEXT ? ROWS ONLY`,
      [...params, offset, limit]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(1) AS total
       FROM audit_logs a
       ${whereClause}`,
      params
    );

    const data = rows.map((row) => ({
      ...row,
      created_at: formatStoredBrasiliaDate(row.created_at),
    }));

    return res.json({ ok: true, data, total, hasMore: offset + rows.length < total });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: 'Erro ao carregar logs de auditoria' });
  }
}

export async function listUserAuditLogs(req, res) {
  try {
    const limit = Math.min(10000, Math.max(1, parseInt(req.query.limit || '100', 10)));
    const offset = Math.max(0, parseInt(req.query.offset || '0', 10));
    const dateFilter = req.query.date; // Esperado em formato YYYY-MM-DD

    // Construir query com filtro de data opcional
    let whereClause = 'WHERE a.entity = \'users\'';
    let countWhereClause = 'WHERE entity = \'users\'';
    const params = [];
    const countParams = [];

    if (dateFilter) {
      // Filtrar pela data (entre 00:00:00 e 23:59:59 do dia especificado)
      whereClause += ' AND CAST(a.created_at AS date) = CAST(? AS date)';
      countWhereClause += ' AND CAST(created_at AS date) = CAST(? AS date)';
      params.push(dateFilter);
      countParams.push(dateFilter);
    }

    const [rows] = await db.query(
      `SELECT a.id, a.user_id, u.nome AS user_name, a.action_type, a.entity_id, 
              a.before_value, a.after_value, a.created_at, a.ip
       FROM audit_logs a
       LEFT JOIN Colaborador u ON LTRIM(RTRIM(u.chapa)) = LTRIM(RTRIM(a.user_id))
       ${whereClause}
       ORDER BY a.created_at DESC
       OFFSET ? ROWS FETCH NEXT ? ROWS ONLY`,
      [...params, offset, limit]
    );

    // Contar total usando sintaxe segura
    const countResult = await db.query(
      `SELECT COUNT(1) AS total FROM audit_logs ${countWhereClause}`,
      countParams
    );
    const total = countResult[0][0].total;

    // Formatar os dados de forma legível
    const formattedData = [];
    
    for (const log of rows) {
      let whatChanged = 'Alteração';
      let changedFields = [];
      let before = null;
      let after = null;
      let modifiedUserName = '';
      let modifiedUserChapa = '';

      try {
        if (log.before_value) {
          before = typeof log.before_value === 'string' ? JSON.parse(log.before_value) : log.before_value;
        }
        if (log.after_value) {
          after = typeof log.after_value === 'string' ? JSON.parse(log.after_value) : log.after_value;
        }

        // Buscar dados do usuário que foi modificado
        if (log.entity_id) {
          const [modifiedUser] = await db.query(
            'SELECT TOP 1 nome AS name, chapa FROM Colaborador WHERE chapa = ?',
            [log.entity_id]
          );
          if (modifiedUser.length > 0) {
            modifiedUserName = modifiedUser[0].name;
            modifiedUserChapa = modifiedUser[0].chapa || '-';
          }
        }

        // Se não encontrou no banco (usuário deletado), extrair do JSON
        if (!modifiedUserName && before && (before.name || before.nome)) {
          modifiedUserName = before.name || before.nome;
          modifiedUserChapa = before.chapa || '-';
        }
        
        // Se ainda não encontrou (criar usuário), tentar do after_value
        if (!modifiedUserName && after && (after.name || after.nome)) {
          modifiedUserName = after.name || after.nome;
          modifiedUserChapa = after.chapa || '-';
        }

        // Determinar o que mudou
        if (log.action_type === 'CREATE') {
          whatChanged = `Novo usuário criado: ${modifiedUserName}`;
        } else if (log.action_type === 'UPDATE') {
          // Extrair campos que mudaram
          changedFields = await extractChangedFields(before, after);
          
          if (changedFields.length > 0) {
            // Criar título descritivo baseado nos campos alterados
            const fieldDescriptions = changedFields.map(f => `${f.label}: "${f.before}" → "${f.after}"`);
            whatChanged = `${modifiedUserName}: ${fieldDescriptions.join('; ')}`;
          }
        } else if (log.action_type === 'DELETE') {
          whatChanged = `Usuário deletado: ${modifiedUserName}`;
        }
      } catch (e) {
        // Se houver erro parsing, mantém como 'Alteração'
      }

      formattedData.push({
        id: log.id,
        user: log.user_name || 'Sistema',
        modifiedUser: modifiedUserName,
        modifiedUserChapa: modifiedUserChapa,
        what: whatChanged,
        when: formatStoredBrasiliaDate(log.created_at),
        action_type: log.action_type,
        before_value: log.before_value,
        after_value: log.after_value,
        changedFields: changedFields, // Dados estruturados das mudanças
      });
    }

    return res.json({ ok: true, data: formattedData, total, hasMore: offset + rows.length < total });
  } catch (err) {
    console.error('[AUDIT ERROR]', err.message);
    return res.status(500).json({ ok: false, message: 'Erro ao carregar auditoria de usuários' });
  }
}
