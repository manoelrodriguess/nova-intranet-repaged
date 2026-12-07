import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../config/db.js';
import { newId } from '../utils/id.js';
import { createNotificationSafe } from '../utils/notifications.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAMAIS_FALLBACK_PATH = path.resolve(__dirname, '../../../frontend/src/data/ramais.json');

let ramaisFallbackCache = null;

function normalizeText(value) {
  return (value ?? '').toString().trim();
}

function quoteIdentifier(identifier) {
  return `[${identifier.replace(/]/g, ']]')}]`;
}

function normalizeRamalRow(row, fallbackIndex = 0) {
  const setor = normalizeText(row.setor || row.department);
  const colaborador = normalizeText(row.colaborador || row.nome || row.person);
  const ramalInterno = normalizeText(row.ramalInterno || row.ramal || row.extension);
  const unidade = normalizeText(row.unidade || setor);
  const id = normalizeText(row.id) || `fallback-${fallbackIndex + 1}`;

  return {
    id,
    unidade,
    setor,
    colaborador,
    ramalInterno,
  };
}

async function resolveTableName(candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }

  const placeholders = candidates.map(() => '?').join(', ');
  const [rows] = await db.query(
    `SELECT TABLE_NAME
       FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_NAME IN (${placeholders})`,
    candidates
  );

  const tableNames = new Map(
    rows.map((row) => [normalizeText(row.TABLE_NAME).toLowerCase(), normalizeText(row.TABLE_NAME)])
  );

  for (const candidate of candidates) {
    const resolved = tableNames.get(candidate.toLowerCase());
    if (resolved) {
      return resolved;
    }
  }

  return null;
}

async function getTableColumns(tableName) {
  const [rows] = await db.query(
    `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = ?`,
    [tableName]
  );

  return new Set(rows.map((row) => normalizeText(row.COLUMN_NAME).toLowerCase()));
}

async function loadFallbackRamais() {
  if (ramaisFallbackCache) {
    return ramaisFallbackCache;
  }

  try {
    const fileContent = await readFile(RAMAIS_FALLBACK_PATH, 'utf8');
    const parsed = JSON.parse(fileContent);
    ramaisFallbackCache = Array.isArray(parsed)
      ? parsed.map((row, index) => normalizeRamalRow(row, index))
      : [];
  } catch {
    ramaisFallbackCache = [];
  }

  return ramaisFallbackCache;
}

async function listRamaisFromDatabase(q, unidade) {
  const ramaisTableName = await resolveTableName(['ramais', 'Ramal', 'ramal']);
  if (!ramaisTableName) {
    return null;
  }

  const ramaisColumns = await getTableColumns(ramaisTableName);
  const unidadesTableName = ramaisColumns.has('unidade')
    ? null
    : ramaisColumns.has('unidade_id')
      ? await resolveTableName(['unidades', 'Unidade', 'unidade'])
      : null;
  const unidadesColumns = unidadesTableName ? await getTableColumns(unidadesTableName) : new Set();

  const trimExpr = (expr) => `LTRIM(RTRIM(COALESCE(${expr}, '')))`;
  const unitsNameExpr = unidadesColumns.has('unidade')
    ? 'u.unidade'
    : unidadesColumns.has('name')
      ? 'u.name'
      : null;

  const unidadeExpr = ramaisColumns.has('unidade')
    ? trimExpr('r.unidade')
    : unitsNameExpr
      ? trimExpr(unitsNameExpr)
      : ramaisColumns.has('setor')
        ? trimExpr('r.setor')
        : ramaisColumns.has('department')
          ? trimExpr('r.department')
          : `''`;

  const setorExpr = ramaisColumns.has('setor')
    ? trimExpr('r.setor')
    : ramaisColumns.has('department')
      ? trimExpr('r.department')
      : `''`;

  const colaboradorExpr = ramaisColumns.has('colaborador')
    ? trimExpr('r.colaborador')
    : ramaisColumns.has('nome')
      ? trimExpr('r.nome')
      : ramaisColumns.has('person')
        ? trimExpr('r.person')
        : `''`;

  const ramalInternoExpr = ramaisColumns.has('ramalinterno')
    ? trimExpr('r.ramalInterno')
    : ramaisColumns.has('ramal')
      ? trimExpr('r.ramal')
      : ramaisColumns.has('extension')
        ? trimExpr('r.extension')
        : `''`;

  const idExpr = ramaisColumns.has('id')
    ? `CAST(r.id AS VARCHAR(64))`
    : `CONCAT(${colaboradorExpr}, '-', ${ramalInternoExpr})`;

  const joins = [];
  const params = [];
  const where = ['1=1'];

  if (unitsNameExpr && unidadesTableName) {
    joins.push(`LEFT JOIN ${quoteIdentifier(unidadesTableName)} u ON u.id = r.unidade_id`);
  }

  if (q) {
    where.push(`(${colaboradorExpr} LIKE ? OR ${setorExpr} LIKE ? OR ${ramalInternoExpr} LIKE ? OR ${unidadeExpr} LIKE ?)`);
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }

  if (unidade) {
    where.push(`${unidadeExpr} = ?`);
    params.push(unidade);
  }

  const [rows] = await db.query(
    `SELECT ${idExpr} AS id,
            ${unidadeExpr} AS unidade,
            ${setorExpr} AS setor,
            ${colaboradorExpr} AS colaborador,
            ${ramalInternoExpr} AS ramalInterno
       FROM ${quoteIdentifier(ramaisTableName)} r
       ${joins.join(' ')}
      WHERE ${where.join(' AND ')}
      ORDER BY unidade, setor, colaborador ASC`,
    params
  );

  return rows.map((row, index) => normalizeRamalRow(row, index));
}

async function listRamaisFromFallback(q, unidade) {
  const rows = await loadFallbackRamais();
  const query = q.toLowerCase();
  const selectedUnit = unidade.toLowerCase();

  return rows.filter((row) => {
    const matchesQuery = !query
      || row.colaborador.toLowerCase().includes(query)
      || row.setor.toLowerCase().includes(query)
      || row.ramalInterno.toLowerCase().includes(query)
      || row.unidade.toLowerCase().includes(query);

    const matchesUnit = !selectedUnit || row.unidade.toLowerCase() === selectedUnit;

    return matchesQuery && matchesUnit;
  });
}

export async function listRamais(req, res) {
  try {
    const q = normalizeText(req.query.q);
    const unidade = normalizeText(req.query.unidade);
    const databaseRows = await listRamaisFromDatabase(q, unidade);
    const rows = databaseRows ?? await listRamaisFromFallback(q, unidade);

    return res.json({ ok: true, data: rows });
  } catch (err) {
    console.error('listRamais error', err);
    return res.status(500).json({ message: 'Erro ao carregar ramais', error: err.message });
  }
}

function hasColumn(columns, name) {
  return columns.has(name.toLowerCase());
}

function addField(fields, values, params, columns, field, value) {
  if (!hasColumn(columns, field)) return;
  fields.push(quoteIdentifier(field));
  values.push('?');
  params.push(value);
}

function resolveRamalPayload(body = {}) {
  return {
    unidade: normalizeText(body.unidade),
    setor: normalizeText(body.setor || body.department),
    colaborador: normalizeText(body.colaborador || body.nome || body.person),
    ramalInterno: normalizeText(body.ramalInterno || body.ramal || body.extension),
    unidadeId: normalizeText(body.unidade_id || body.unidadeId),
  };
}

function buildRamalIdentityWhere(columns) {
  if (hasColumn(columns, 'id')) {
    return {
      clause: `${quoteIdentifier('id')} = ?`,
      params: (id) => [id],
    };
  }

  if (hasColumn(columns, 'colaborador') && hasColumn(columns, 'ramalInterno')) {
    return {
      clause: `CONCAT(LTRIM(RTRIM(COALESCE(${quoteIdentifier('colaborador')}, ''))), '-', LTRIM(RTRIM(COALESCE(${quoteIdentifier('ramalInterno')}, '')))) = ?`,
      params: (id) => [id],
    };
  }

  const err = new Error('Tabela de ramais nao possui identificador compativel.');
  err.statusCode = 400;
  throw err;
}

async function getRamaisTable() {
  const tableName = await resolveTableName(['ramais', 'Ramal', 'ramal']);
  if (!tableName) {
    const err = new Error('Tabela de ramais nao encontrada.');
    err.statusCode = 500;
    throw err;
  }
  return { tableName, columns: await getTableColumns(tableName) };
}

async function resolvePayloadUnidadeId(ramaisColumns, payload) {
  if (!hasColumn(ramaisColumns, 'unidade_id')) return payload.unidadeId || null;
  if (payload.unidadeId) return payload.unidadeId;
  if (!payload.unidade) return null;

  const unidadesTableName = await resolveTableName(['unidades', 'Unidade', 'unidade']);
  if (!unidadesTableName) return null;

  const unidadesColumns = await getTableColumns(unidadesTableName);
  if (!hasColumn(unidadesColumns, 'id')) return null;

  const nameColumn = hasColumn(unidadesColumns, 'unidade')
    ? 'unidade'
    : hasColumn(unidadesColumns, 'name')
      ? 'name'
      : null;

  if (!nameColumn) return null;

  const [rows] = await db.query(
    `SELECT TOP 1 ${quoteIdentifier('id')} AS id
       FROM ${quoteIdentifier(unidadesTableName)}
      WHERE LTRIM(RTRIM(COALESCE(${quoteIdentifier(nameColumn)}, ''))) = ?`,
    [payload.unidade]
  );

  return normalizeText(rows?.[0]?.id) || null;
}

export async function createRamal(req, res) {
  try {
    const { tableName, columns } = await getRamaisTable();
    const payload = resolveRamalPayload(req.body);
    const unidadeId = await resolvePayloadUnidadeId(columns, payload);

    if (!payload.colaborador || !payload.ramalInterno) {
      return res.status(400).json({ message: 'Colaborador e ramal sao obrigatorios' });
    }

    const fields = [];
    const values = [];
    const params = [];
    const id = newId();

    addField(fields, values, params, columns, 'id', id);
    addField(fields, values, params, columns, 'unidade', payload.unidade || payload.setor || null);
    addField(fields, values, params, columns, 'unidade_id', unidadeId);
    addField(fields, values, params, columns, 'setor', payload.setor || null);
    addField(fields, values, params, columns, 'colaborador', payload.colaborador);
    addField(fields, values, params, columns, 'nome', payload.colaborador);
    addField(fields, values, params, columns, 'person', payload.colaborador);
    addField(fields, values, params, columns, 'ramalInterno', payload.ramalInterno);
    addField(fields, values, params, columns, 'ramal', payload.ramalInterno);
    addField(fields, values, params, columns, 'extension', payload.ramalInterno);

    if (hasColumn(columns, 'created_at')) {
      fields.push(quoteIdentifier('created_at'));
      values.push('CURRENT_TIMESTAMP');
    }
    if (hasColumn(columns, 'updated_at')) {
      fields.push(quoteIdentifier('updated_at'));
      values.push('CURRENT_TIMESTAMP');
    }

    await db.query(
      `INSERT INTO ${quoteIdentifier(tableName)} (${fields.join(', ')})
       VALUES (${values.join(', ')})`,
      params
    );

    await createNotificationSafe(db, {
      title: `Novo ramal: ${payload.colaborador}`,
      body: `Ramal ${payload.ramalInterno} cadastrado${payload.unidade ? ` em ${payload.unidade}` : ''}.`,
      type: 'ramal',
      icon: 'Phone',
    });

    const responseId = hasColumn(columns, 'id') ? id : `${payload.colaborador}-${payload.ramalInterno}`;
    return res.status(201).json({ ok: true, data: { id: responseId, ...payload, unidadeId } });
  } catch (err) {
    console.error('createRamal error', err);
    return res.status(err.statusCode || 500).json({ message: 'Erro ao criar ramal', error: err.message });
  }
}

export async function updateRamal(req, res) {
  try {
    const { tableName, columns } = await getRamaisTable();
    const identity = buildRamalIdentityWhere(columns);

    const payload = resolveRamalPayload(req.body);
    const unidadeId = await resolvePayloadUnidadeId(columns, payload);
    const updates = [];
    const params = [];

    const addUpdate = (field, value) => {
      if (!hasColumn(columns, field)) return;
      updates.push(`${quoteIdentifier(field)} = ?`);
      params.push(value);
    };

    if (req.body.unidade !== undefined) addUpdate('unidade', payload.unidade || null);
    if (req.body.unidade !== undefined || req.body.unidade_id !== undefined || req.body.unidadeId !== undefined) addUpdate('unidade_id', unidadeId);
    if (req.body.setor !== undefined || req.body.department !== undefined) addUpdate('setor', payload.setor || null);
    if (req.body.colaborador !== undefined || req.body.nome !== undefined || req.body.person !== undefined) {
      addUpdate('colaborador', payload.colaborador);
      addUpdate('nome', payload.colaborador);
      addUpdate('person', payload.colaborador);
    }
    if (req.body.ramalInterno !== undefined || req.body.ramal !== undefined || req.body.extension !== undefined) {
      addUpdate('ramalInterno', payload.ramalInterno);
      addUpdate('ramal', payload.ramalInterno);
      addUpdate('extension', payload.ramalInterno);
    }
    if (hasColumn(columns, 'updated_at')) {
      updates.push(`${quoteIdentifier('updated_at')} = CURRENT_TIMESTAMP`);
    }

    if (!updates.length) {
      return res.status(400).json({ message: 'Nada para atualizar' });
    }

    const [existingRows] = await db.query(
      `SELECT TOP 1 1 AS found
         FROM ${quoteIdentifier(tableName)}
        WHERE ${identity.clause}`,
      identity.params(req.params.id)
    );
    if (!existingRows[0]) return res.status(404).json({ message: 'Ramal nao encontrado' });

    await db.query(
      `UPDATE ${quoteIdentifier(tableName)}
          SET ${updates.join(', ')}
        WHERE ${identity.clause}`,
      [...params, ...identity.params(req.params.id)]
    );

    await createNotificationSafe(db, {
      title: `Ramal atualizado${payload.colaborador ? `: ${payload.colaborador}` : ''}`,
      body: payload.ramalInterno ? `Novo ramal informado: ${payload.ramalInterno}.` : 'Cadastro de ramal atualizado.',
      type: 'ramal',
      icon: 'Phone',
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error('updateRamal error', err);
    return res.status(err.statusCode || 500).json({ message: 'Erro ao atualizar ramal', error: err.message });
  }
}

export async function deleteRamal(req, res) {
  try {
    const { tableName, columns } = await getRamaisTable();
    const identity = buildRamalIdentityWhere(columns);

    await db.query(
      `DELETE FROM ${quoteIdentifier(tableName)}
        WHERE ${identity.clause}`,
      identity.params(req.params.id)
    );

    await createNotificationSafe(db, {
      title: 'Ramal removido',
      body: 'Um cadastro de ramal foi removido do diretorio.',
      type: 'ramal',
      icon: 'Phone',
    });

    return res.status(204).send();
  } catch (err) {
    console.error('deleteRamal error', err);
    return res.status(err.statusCode || 500).json({ message: 'Erro ao remover ramal', error: err.message });
  }
}
