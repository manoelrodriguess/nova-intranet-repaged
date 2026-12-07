import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

import { db } from './config/db.js';
import { newId } from './utils/id.js';
import logger from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');

const DASHBOARD_MANUAL_CARDS = [
  { id: '01KP3RAP1TTVFX0SX8172QF6CW', slug: 'adm-financas', title: 'Diretoria de Adm e Finanças', category: 'Administrativo' },
  { id: '01KP3RAP208TJZNAW2XZ6VN7C5', slug: 'educacao-profissional', title: 'Diretoria de Educação Profissional', category: 'Educação' },
  { id: '01KP3RAP26MHBG3CQWBBZQKH3Z', slug: 'tecnologia-informacao', title: 'Gerência de Tecnologia da Informação', category: 'TI' },
  { id: '01KP3RAP2BVED9FE186B3VNX99', slug: 'pdti-codeti', title: 'Documentação PDTI/CODETI', category: 'Documentos' },
  { id: '01KP3RAP2JGJ598FEZHD4KMN7P', slug: 'licitacao-compras', title: 'Gerência de Licitação e Compras', category: 'Suprimentos' },
  { id: '01KP3RAP2QJ1H285319QXGEH0D', slug: 'contabilidade-financas', title: 'Gerência de Contabilidade e Finanças', category: 'Financeiro' },
  { id: '01KP3RAP2W5AYRS1601NQ115AM', slug: 'pessoas-cultura', title: 'Gerência de Pessoas e Cultura', category: 'RH' },
  { id: '01KP3RAP3117DPYNPJQ50ACEGY', slug: 'servicos-infraestrutura', title: 'Gerência de Serviços e Infraestrutura', category: 'Infra' },
  { id: '01KP3RAP38V8PMXXD55ACRFJGS', slug: 'institucional', title: 'Conselho Regional', category: 'Institucional' },
  { id: '01KP3RAP3EQ1HDEJ6HZR1DQJNG', slug: 'planejamento-gestao', title: 'Gerência de Planejamento e Gestão', category: 'Gestão' },
  { id: '01KP3RAP3MWY5MNMG07BKETYNZ', slug: 'unidades-operacionais', title: 'Unidades Operacionais', category: 'Operacional' },
  { id: '01KP3RAP3S91JC2HQ2JV3814P7', slug: 'central-atendimento-cas', title: 'Central de Atendimento Senac', category: 'Atendimento' },
  { id: '01KP3RAP3Z9YXJ5H4E6B53F6DR', slug: 'central-oportunidades-egresso', title: 'Central de Oportunidades do Egresso', category: 'Egresso' },
  { id: '01KP3RAP4ERJGTENTF73FESQ2S', slug: 'escritorio-inovacao', title: 'Escritório de Inovação', category: 'Inovação' },
];

function normalizeToolKey(input = '') {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBalanced(source, startIndex, openChar, closeChar) {
  let depth = 0;
  let quote = null;
  let escaped = false;

  for (let i = startIndex; i < source.length; i += 1) {
    const char = source[i];
    const prev = source[i - 1];

    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      continue;
    }

    if (char === '/' && source[i + 1] === '/') {
      const nextLine = source.indexOf('\n', i + 2);
      i = nextLine === -1 ? source.length : nextLine;
      continue;
    }

    if (char === '/' && source[i + 1] === '*') {
      const endComment = source.indexOf('*/', i + 2);
      i = endComment === -1 ? source.length : endComment + 1;
      continue;
    }

    if (char === openChar) depth += 1;
    if (char === closeChar) depth -= 1;
    if (depth === 0 && prev !== '\\') return source.slice(startIndex, i + 1);
  }

  throw new Error(`Nao foi possivel extrair bloco ${openChar}${closeChar}`);
}

function readDirectorates() {
  const filePath = path.join(repoRoot, 'frontend', 'src', 'data', 'manual.ts');
  const source = fs.readFileSync(filePath, 'utf8');
  const marker = 'export const directorates';
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error('directorates nao encontrado em manual.ts');

  const assignmentIndex = source.indexOf('=', markerIndex);
  const arrayStart = source.indexOf('[', assignmentIndex);
  const arraySource = extractBalanced(source, arrayStart, '[', ']');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`result = ${arraySource};`, sandbox);
  return sandbox.result;
}

function readToolLinks() {
  const filePath = path.join(repoRoot, 'frontend', 'src', 'lib', 'toolLinks.ts');
  const source = fs.readFileSync(filePath, 'utf8');
  const links = new Map();
  const entryPattern = /\[normalizeToolKey\('([^']+)'\)\]:\s*'([^']*)'/g;

  for (const match of source.matchAll(entryPattern)) {
    links.set(normalizeToolKey(match[1]), match[2]);
  }

  return links;
}

function readDashboardCategoryItems() {
  const filePath = path.join(repoRoot, 'frontend', 'src', 'components', 'post-login', 'PostLoginDashboard.tsx');
  const source = fs.readFileSync(filePath, 'utf8');
  const marker = 'const categoryItems';
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) return {};

  const objectStart = source.indexOf('{', markerIndex);
  const objectSource = extractBalanced(source, objectStart, '{', '}');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`result = ${objectSource};`, sandbox);
  return sandbox.result;
}

function resolveUrl(title, url, linksByTitle) {
  const raw = (url || '').trim();
  const mapped = linksByTitle.get(normalizeToolKey(title));
  if (mapped) return mapped;
  return raw || '#';
}

function mimeTypeFor(docType, url) {
  const normalized = (docType || '').toUpperCase();
  if (normalized === 'PDF' || /\.pdf(\?|#|$)/i.test(url || '')) return 'application/pdf';
  if (normalized === 'DOC') return 'application/msword';
  if (normalized === 'XLS') return 'application/vnd.ms-excel';
  return null;
}

function flattenDashboardItems(category, items, linksByTitle, out, manualDocumentTitles) {
  for (const item of items || []) {
    if (typeof item === 'string') {
      const url = resolveUrl(item, '#', linksByTitle);
      const normalizedTitle = normalizeToolKey(item);
      if (url === '#' || normalizedTitle === 'exemplo' || manualDocumentTitles.has(normalizedTitle)) {
        continue;
      }
      out.push({
        title: item,
        description: `Item do menu ${category}.`,
        type: 'LINK',
        docType: 'LINK',
        url,
        sectorName: category,
        sourceKey: `dashboard:${category}:${item}`,
      });
      continue;
    }

    if (item?.title && Array.isArray(item.items)) {
      const url = resolveUrl(item.title, '#', linksByTitle);
      const normalizedTitle = normalizeToolKey(item.title);
      if (url !== '#' && !manualDocumentTitles.has(normalizedTitle)) {
        out.push({
          title: item.title,
          description: `Grupo do menu ${category}.`,
          type: 'LINK',
          docType: 'LINK',
          url,
          sectorName: category,
          sourceKey: `dashboard:${category}:${item.title}`,
        });
      }
      flattenDashboardItems(item.title, item.items, linksByTitle, out, manualDocumentTitles);
    }
  }
}

function collectManualDocumentTitles(directorates) {
  const titles = new Set();
  for (const dir of directorates) {
    for (const group of dir.groups || []) {
      for (const doc of group.docs || []) {
        titles.add(normalizeToolKey(doc.title));
      }
    }
  }
  return titles;
}

function parseTagsJson(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

async function removeStaleSeedRecords(records) {
  const desiredSourceKeys = new Set(records.map((record) => record.sourceKey));
  for (const record of records) {
    if (record.type === 'DOCUMENT') {
      desiredSourceKeys.add(`document-parent:${record.sectorName}`);
    }
  }
  const [rows] = await db.query(
    `SELECT id, type, tags_json
       FROM tools
      WHERE tags_json LIKE '%"source":"frontend-static-seed"%'`
  );

  let removed = 0;
  for (const row of rows) {
    const tags = parseTagsJson(row.tags_json);
    if (row.type === 'DOCUMENT' || (tags?.sourceKey && !desiredSourceKeys.has(tags.sourceKey))) {
      await db.query(
        'DELETE FROM tools WHERE id = ? AND NOT EXISTS (SELECT 1 FROM documents WHERE tool_id = ?)',
        [row.id, row.id]
      );
      removed += 1;
    }
  }

  return removed;
}

function buildSeedRecords() {
  const directorates = readDirectorates();
  const linksByTitle = readToolLinks();
  const dashboardCategoryItems = readDashboardCategoryItems();
  const manualDocumentTitles = collectManualDocumentTitles(directorates);
  const records = [];
  let sortOrder = 0;

  for (const card of DASHBOARD_MANUAL_CARDS) {
    const dir = directorates.find((item) => item.slug === card.slug);
    records.push({
      id: card.id,
      title: card.title,
      description: dir?.subtitle || `Card do dashboard para ${card.title}.`,
      type: 'LINK',
      docType: 'LINK',
      url: `/manual/${card.slug}`,
      sectorName: card.category,
      sourceKey: `dashboard-card:${card.slug}`,
      sortOrder: sortOrder += 1,
      icon: dir?.icon || null,
    });
  }

  for (const dir of directorates) {
    for (const group of dir.groups || []) {
      for (const doc of group.docs || []) {
        const finalUrl = resolveUrl(doc.title, doc.url, linksByTitle);
        const docType = (doc.type || 'LINK').toUpperCase();
        records.push({
          title: doc.title,
          description: `${dir.name} / ${group.name}`,
          type: 'DOCUMENT',
          docType,
          url: finalUrl,
          sectorName: group.name,
          directorateName: dir.name,
          groupName: group.name,
          sourceKey: `manual:${dir.slug}:${group.slug}:${doc.id}`,
          sortOrder: sortOrder += 1,
          fileName: doc.title,
          mimeType: mimeTypeFor(docType, finalUrl),
          icon: group.icon || dir.icon || null,
        });
      }
    }
  }

  for (const [category, items] of Object.entries(dashboardCategoryItems)) {
    const before = records.length;
    flattenDashboardItems(category, items, linksByTitle, records, manualDocumentTitles);
    for (let index = before; index < records.length; index += 1) {
      records[index].sortOrder = sortOrder += 1;
    }
  }

  const seen = new Set();
  return records.filter((record) => {
    const key = `${normalizeToolKey(record.sectorName)}::${normalizeToolKey(record.title)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function ensureToolCompatibilityColumns() {
  await db.query(`
    IF COL_LENGTH('tools', 'unidade_temp') IS NULL
      ALTER TABLE tools ADD unidade_temp NVARCHAR(150) NULL
  `);
  await db.query(`
    IF COL_LENGTH('tools', 'unidade') IS NULL
      ALTER TABLE tools ADD unidade NVARCHAR(150) NULL
  `);
  await db.query(`
    IF COL_LENGTH('tools', 'sort_order') IS NULL
      ALTER TABLE tools ADD sort_order INT NULL
  `);
}

async function ensureDocumentCompatibilityColumns() {
  await db.query(`
    IF COL_LENGTH('documents', 'title') IS NULL
      ALTER TABLE documents ADD title NVARCHAR(190) NULL
  `);
  await db.query(`
    IF COL_LENGTH('documents', 'description') IS NULL
      ALTER TABLE documents ADD description NVARCHAR(MAX) NULL
  `);
  await db.query(`
    IF COL_LENGTH('documents', 'doc_type') IS NULL
      ALTER TABLE documents ADD doc_type NVARCHAR(20) NULL
  `);
  await db.query(`
    IF COL_LENGTH('documents', 'sort_order') IS NULL
      ALTER TABLE documents ADD sort_order INT NULL
  `);
  await db.query(`
    IF COL_LENGTH('documents', 'is_active') IS NULL
      ALTER TABLE documents ADD is_active BIT NOT NULL DEFAULT 1
  `);
}

async function findExistingTool(record) {
  if (record.id) {
    const [byId] = await db.query('SELECT TOP 1 id FROM tools WHERE id = ?', [record.id]);
    if (byId[0]) return byId[0].id;
  }

  const [rows] = await db.query(
    `SELECT TOP 1 id
       FROM tools
      WHERE title = ?
        AND type <> 'DOCUMENT'
        AND (
          RTRIM(COALESCE(unidade_temp, '')) = ?
          OR RTRIM(COALESCE(unidade, '')) = ?
          OR RTRIM(COALESCE(unidade_id, '')) = ?
        )`,
    [record.title, record.sectorName, record.sectorName, record.sectorName]
  );
  return rows[0]?.id || null;
}

async function ensureDocumentParentTool(record) {
  const [rows] = await db.query(
    `SELECT TOP 1 id
       FROM tools
      WHERE title = ?
        AND type <> 'DOCUMENT'`,
    [record.sectorName]
  );
  if (rows[0]) return rows[0].id;

  const toolId = newId();
  const tagsJson = JSON.stringify({
    source: 'frontend-static-seed',
    sourceKey: `document-parent:${record.sectorName}`,
    sectorName: record.sectorName,
  });

  await db.query(
    `INSERT INTO tools
      (id, title, description, type, doc_type, icon_emoji, color, url, unidade_id, unidade_temp, unidade, tags_json, sort_order, is_active, created_at, updated_at)
     VALUES
      (?, ?, ?, 'LINK', 'LINK', ?, ?, '#', NULL, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
    [
      toolId,
      record.sectorName,
      `Card de documentos: ${record.sectorName}`,
      record.icon || null,
      null,
      record.sectorName,
      record.sectorName,
      tagsJson,
      record.sortOrder || null,
    ]
  );

  return toolId;
}

async function upsertDocumentRecord(record) {
  const parentToolId = await ensureDocumentParentTool(record);
  const [docRows] = await db.query(
    `SELECT TOP 1 id
       FROM documents
      WHERE tool_id = ?
        AND title = ?`,
    [parentToolId, record.title]
  );

  if (docRows[0]) {
    await db.query(
      `UPDATE documents
          SET title = ?,
              description = ?,
              doc_type = ?,
              file_url = ?,
              file_name = ?,
              mime_type = ?,
              sort_order = ?,
              updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND hidden_at IS NULL`,
      [
        record.title,
        record.description || null,
        record.docType || null,
        record.url || '#',
        record.fileName || record.title,
        record.mimeType || null,
        record.sortOrder || null,
        docRows[0].id,
      ]
    );
    return 'updated';
  }

  await db.query(
    `INSERT INTO documents
      (id, tool_id, title, description, doc_type, file_url, file_name, mime_type, size_bytes, sort_order, is_active, created_at, updated_at)
     VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
    [
      newId(),
      parentToolId,
      record.title,
      record.description || null,
      record.docType || null,
      record.url || '#',
      record.fileName || record.title,
      record.mimeType || null,
      record.sortOrder || null,
    ]
  );
  return 'created';
}

async function upsertToolRecord(record) {
  if (record.type === 'DOCUMENT') {
    return upsertDocumentRecord(record);
  }

  const existingId = await findExistingTool(record);
  const toolId = existingId || record.id || newId();
  const tagsJson = JSON.stringify({
    source: 'frontend-static-seed',
    sourceKey: record.sourceKey,
    sectorName: record.sectorName,
    directorateName: record.directorateName || null,
    groupName: record.groupName || null,
  });

  if (existingId) {
    await db.query(
      `UPDATE tools
          SET title = ?,
              description = ?,
              type = ?,
              doc_type = ?,
              icon_emoji = COALESCE(?, icon_emoji),
              url = ?,
              unidade_id = NULL,
              unidade_temp = ?,
              unidade = ?,
              tags_json = ?,
              sort_order = ?,
              is_active = 1,
              updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
      [
        record.title,
        record.description || null,
        record.type,
        record.docType || null,
        record.icon || null,
        record.url || '#',
        record.sectorName,
        record.sectorName,
        tagsJson,
        record.sortOrder || null,
        toolId,
      ]
    );
  } else {
    await db.query(
      `INSERT INTO tools
        (id, title, description, type, doc_type, icon_emoji, color, url, unidade_id, unidade_temp, unidade, tags_json, sort_order, is_active, created_at, updated_at)
       VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [
        toolId,
        record.title,
        record.description || null,
        record.type,
        record.docType || null,
        record.icon || null,
        null,
        record.url || '#',
        null,
        record.sectorName,
        record.sectorName,
        tagsJson,
        record.sortOrder || null,
      ]
    );
  }

  return existingId ? 'updated' : 'created';
}

export async function syncManualDocumentsToDatabase() {
  await ensureToolCompatibilityColumns();
  await ensureDocumentCompatibilityColumns();
  const records = buildSeedRecords();
  const removed = await removeStaleSeedRecords(records);
  let created = 0;
  let updated = 0;

  for (const record of records) {
    const result = await upsertToolRecord(record);
    if (result === 'created') created += 1;
    if (result === 'updated') updated += 1;
  }

  logger.info({ created, updated, removed, total: records.length }, 'Documentos estaticos sincronizados no banco');
  return { created, updated, removed, total: records.length };
}
