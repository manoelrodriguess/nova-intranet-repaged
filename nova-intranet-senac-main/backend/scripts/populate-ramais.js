import 'dotenv/config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../src/config/db.js';
import { newId } from '../src/utils/id.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function normalizeText(value) {
  return (value ?? '').toString().trim();
}

function quoteIdentifier(identifier) {
  return `[${identifier.replace(/]/g, ']]')}]`;
}

async function resolveTableName(candidates) {
  const placeholders = candidates.map(() => '?').join(', ');
  const [rows] = await db.query(
    `SELECT TABLE_NAME
       FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_NAME IN (${placeholders})`,
    candidates
  );

  const availableNames = new Map(
    rows.map((row) => [normalizeText(row.TABLE_NAME).toLowerCase(), normalizeText(row.TABLE_NAME)])
  );

  for (const candidate of candidates) {
    const resolved = availableNames.get(candidate.toLowerCase());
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

function resolveRamaisJsonPath() {
  const candidates = [
    path.join(__dirname, '../../frontend/src/data/ramais.json'),
    path.join(__dirname, '../../frontend/ramais-corrected-final.json'),
    path.join(__dirname, '../../frontend/ramais-parsed-utf8.json'),
  ];

  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(`Nenhum arquivo de ramais encontrado. Caminhos testados: ${candidates.join(', ')}`);
  }

  return found;
}

function readJsonFile(filePath) {
  const buffer = fs.readFileSync(filePath);

  if (buffer[0] === 0xff && buffer[1] === 0xfe) {
    return buffer.slice(2).toString('utf16le');
  }
  if (buffer[0] === 0xfe && buffer[1] === 0xff) {
    return buffer.slice(2).toString('utf16be');
  }

  const fileContent = buffer.toString('utf8');
  return fileContent.charCodeAt(0) === 0xfeff ? fileContent.slice(1) : fileContent;
}

async function populateRamais() {
  try {
    console.log('[populateRamais] Iniciando populacao de ramais e unidades...');

    const ramaisJsonPath = resolveRamaisJsonPath();
    console.log('[populateRamais] Arquivo:', ramaisJsonPath);

    const fileContent = readJsonFile(ramaisJsonPath);
    const ramalData = JSON.parse(fileContent);
    console.log(`[populateRamais] Lidos ${ramalData.length} registros`);

    const ramaisTableName = await resolveTableName(['ramais', 'Ramal', 'ramal']);
    const unidadesTableName = await resolveTableName(['unidades', 'Unidade', 'unidade']);

    if (!ramaisTableName) {
      throw new Error('Tabela de ramais nao encontrada no banco.');
    }

    const ramaisColumns = await getTableColumns(ramaisTableName);
    const unidadesColumns = unidadesTableName ? await getTableColumns(unidadesTableName) : new Set();

    console.log(`[populateRamais] Tabela de ramais: ${ramaisTableName}`);
    if (unidadesTableName) {
      console.log(`[populateRamais] Tabela de unidades: ${unidadesTableName}`);
    } else {
      console.log('[populateRamais] Tabela de unidades nao encontrada; seguindo sem carga de unidades');
    }

    console.log('[populateRamais] Limpando dados antigos...');
    await db.query(`DELETE FROM ${quoteIdentifier(ramaisTableName)}`);
    if (unidadesTableName && unidadesColumns.has('id') && unidadesColumns.has('unidade')) {
      await db.query(`DELETE FROM ${quoteIdentifier(unidadesTableName)}`);
    }

    const setores = [...new Set(ramalData.map((row) => normalizeText(row.setor)).filter(Boolean))];
    console.log(`[populateRamais] ${setores.length} setores unicos`);

    const unidadeIdByName = new Map();
    let unidadesInserted = 0;

    if (unidadesTableName && unidadesColumns.has('id') && unidadesColumns.has('unidade')) {
      for (const setor of setores) {
        const unidadeId = newId();

        try {
          await db.query(
            `INSERT INTO ${quoteIdentifier(unidadesTableName)} (id, unidade) VALUES (?, ?)`,
            [unidadeId, setor]
          );
          unidadeIdByName.set(setor, unidadeId);
          unidadesInserted++;
        } catch (err) {
          console.warn(`[populateRamais] Erro ao inserir unidade "${setor}":`, err.message);
        }
      }

      console.log(`[populateRamais] ${unidadesInserted} unidades inseridas`);
    } else {
      console.log('[populateRamais] Carga de unidades ignorada: schema ausente ou incompativel');
    }

    let inserted = 0;
    let skipped = 0;

    for (const ramal of ramalData) {
      const setor = normalizeText(ramal.setor);
      const colaborador = normalizeText(ramal.nome);
      const ramalInterno = normalizeText(ramal.ramal) || null;

      if (!setor || !colaborador) {
        skipped++;
        continue;
      }

      try {
        const fields = [];
        const values = [];
        const params = [];

        const addParam = (field, value) => {
          fields.push(quoteIdentifier(field));
          values.push('?');
          params.push(value);
        };

        const addRaw = (field, expression) => {
          fields.push(quoteIdentifier(field));
          values.push(expression);
        };

        if (ramaisColumns.has('id')) {
          addParam('id', newId());
        }

        if (ramaisColumns.has('unidade')) {
          addParam('unidade', setor);
        } else if (ramaisColumns.has('unidade_id')) {
          addParam('unidade_id', unidadeIdByName.get(setor) || null);
        }

        if (ramaisColumns.has('setor')) {
          addParam('setor', setor);
        }

        if (ramaisColumns.has('colaborador')) {
          addParam('colaborador', colaborador);
        } else if (ramaisColumns.has('person')) {
          addParam('person', colaborador);
        }

        if (ramaisColumns.has('ramalinterno')) {
          addParam('ramalInterno', ramalInterno);
        } else if (ramaisColumns.has('extension')) {
          addParam('extension', ramalInterno);
        }

        if (ramaisColumns.has('created_at')) {
          addRaw('created_at', 'CURRENT_TIMESTAMP');
        }

        if (ramaisColumns.has('updated_at')) {
          addRaw('updated_at', 'CURRENT_TIMESTAMP');
        }

        if (!fields.length) {
          throw new Error('Nenhuma coluna compativel encontrada para inserir registros');
        }

        await db.query(
          `INSERT INTO ${quoteIdentifier(ramaisTableName)} (${fields.join(', ')})
           VALUES (${values.join(', ')})`,
          params
        );
        inserted++;
      } catch (err) {
        console.warn(`[populateRamais] Erro ao inserir ramal "${colaborador}":`, err.message);
      }
    }

    console.log(`[populateRamais] ${inserted} ramais inseridos (${skipped} pulados)`);

    const [ramalCount] = await db.query(`SELECT COUNT(*) as count FROM ${quoteIdentifier(ramaisTableName)}`);
    console.log(`[populateRamais] Total de ramais: ${ramalCount[0].count}`);

    if (unidadesTableName && unidadesColumns.has('id') && unidadesColumns.has('unidade')) {
      const [unidadeCount] = await db.query(`SELECT COUNT(*) as count FROM ${quoteIdentifier(unidadesTableName)}`);
      console.log(`[populateRamais] Total de unidades: ${unidadeCount[0].count}`);
    }
  } catch (err) {
    console.error('[populateRamais] Erro:', err);
    process.exit(1);
  }
}

populateRamais().then(() => {
  console.log('[populateRamais] Concluido com sucesso!');
  process.exit(0);
});
