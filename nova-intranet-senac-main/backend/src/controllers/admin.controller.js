import { db } from '../config/db.js';
import { newId } from '../utils/id.js';
import { hashPassword } from '../utils/password.js';
import { auditLog } from '../utils/audit.js';
import logger from '../utils/logger.js';
import { normalizeAccessPermissions, readAccessPermissions } from '../utils/accessPermissions.js';

async function permissionsColumn() {
  const [rows] = await db.query("SELECT COL_LENGTH('Colaborador', 'access_permissions_json') AS column_length");
  return rows[0]?.column_length != null
    ? 'access_permissions_json'
    : 'NULL AS access_permissions_json';
}

export async function listUsers(req, res) {
  try {
    const limit = Math.min(10000, parseInt(req.query.limit || '50', 10));
    const offset = Math.max(0, parseInt(req.query.offset || '0', 10));
    const accessColumn = await permissionsColumn();
    
    const [rows] = await db.query(
      `SELECT chapa, email, nome AS name, cargo, unidade AS sector_name, is_admin, dataNascimento, 
              cpf, escolaridade, fone, sexo, situacao, ${accessColumn}
       FROM Colaborador 
       ORDER BY nome ASC
       OFFSET ? ROWS FETCH NEXT ? ROWS ONLY`, 
      [offset, limit]
    );
    
    const result = await db.query(`SELECT COUNT(*) as total FROM Colaborador`);
    const total = result[0]?.[0]?.total || 0;
    const hasMore = offset + rows.length < total;
    
    return res.json({ ok: true, data: rows.map(({ access_permissions_json, ...user }) => ({ ...user, access_permissions: readAccessPermissions(access_permissions_json) })), total, hasMore });
  } catch (err) {
    logger.error({ err }, 'listUsers error');
    return res.status(500).json({ message: 'Erro ao listar usuários', error: err.message });
  }
}

export async function getUser(req, res) {
  try {
    const accessColumn = await permissionsColumn();
    const chapa = req.params.id; // Using chapa as the identifier
    
    const [rows] = await db.query(
      `SELECT TOP 1 chapa, email, nome AS name, cargo, unidade AS sector_name, is_admin, 
              dataNascimento, cpf, escolaridade, fone, sexo, situacao, ${accessColumn}
       FROM Colaborador 
       WHERE chapa = ?`, 
      [chapa]
    );
    
    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }
    
    const { access_permissions_json, ...user } = rows[0];
    return res.json({ ok: true, data: { ...user, access_permissions: readAccessPermissions(access_permissions_json) } });
  } catch (err) {
    logger.error({ err }, 'getUser error');
    return res.status(500).json({ message: 'Erro ao buscar usuário', error: err.message });
  }
}

export async function createUser(req, res) {
  try {
    const { chapa, email, name, password, cargo, sector_name, role, is_admin } = req.body;
    
    if (!chapa || !name) {
      return res.status(400).json({ message: 'Chapa e Nome são obrigatórios' });
    }
    
    const password_hash = password ? await hashPassword(password) : await hashPassword('changeme');
    
    // Gerar email padrão se não fornecido (campo é obrigatório no banco)
    const emailToUse = email && email.trim() ? email.trim() : `${chapa}@intranet.local`;
    
    // Converter role para is_admin: 'ADMIN' -> 1, caso contrário -> 0
    const isAdminValue = role === 'ADMIN' || is_admin ? 1 : 0;

    await db.query(
      `INSERT INTO colaborador (chapa, email, nome, senha, cargo, unidade, is_admin, cpf, escolaridade, fone, sexo, situacao, dataNascimento)
       VALUES (?, ?, ?, ?, ?, ?, ?, '', '', '', '', '', '')`,
      [chapa, emailToUse, name, password_hash, cargo || '', sector_name || null, isAdminValue]
    );

    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'create_user',
      entity: 'users',
      entityId: chapa,
      module: 'Admin Users',
      actionType: 'CREATE',
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
    });

    return res.status(201).json({ ok: true, data: { chapa, email: emailToUse, name, cargo, sector_name } });
  } catch (err) {
    logger.error({ err }, 'createUser error');
    if (err.message?.includes('Violation of PRIMARY KEY')) {
      return res.status(409).json({ message: 'Chapa já existe' });
    }
    return res.status(500).json({ message: 'Erro ao criar usuário', error: err.message });
  }
}

export async function updateUser(req, res) {
  try {
    let accessPermissions;
    if (req.body.access_permissions !== undefined) {
      try {
        accessPermissions = normalizeAccessPermissions(req.body.access_permissions);
      } catch (err) {
        return res.status(400).json({ message: err.message });
      }
    }
    const accessColumn = await permissionsColumn();
    if (accessPermissions && accessColumn.startsWith('NULL') && accessPermissions.level !== 'nenhuma') {
      return res.status(503).json({ message: 'O banco precisa da migração de permissões antes de salvar novos acessos.' });
    }
    const { chapa: requestedChapa, email, name, password, cargo, sector_name, is_admin } = req.body;
    const chapa = req.params.id;
    if (requestedChapa !== undefined && (typeof requestedChapa !== 'string' || !requestedChapa.trim())) {
      return res.status(400).json({ message: 'Informe uma chapa válida' });
    }
    
    const [existingRows] = await db.query(
      `SELECT TOP 1 chapa, email, nome, cargo, unidade, is_admin, ${accessColumn} FROM Colaborador WHERE chapa = ?`,
      [chapa]
    );
    
    if (!existingRows || existingRows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }
    
    const existing = existingRows[0];
    const nextChapa = requestedChapa?.trim() ?? existing.chapa;
    const beforeValue = JSON.stringify(existing);
    const updates = [];
    const params = [];
    if (nextChapa !== existing.chapa) {
      updates.push('chapa = ?');
      params.push(nextChapa);
    }
    if (accessPermissions && !accessColumn.startsWith('NULL')) {
      updates.push('access_permissions_json = ?');
      params.push(JSON.stringify(accessPermissions));
    }
    
    // Se email for fornecido, usar; senão manter o existente ou gerar um padrão
    if (email !== undefined) { 
      const emailToUse = email && email.trim() ? email.trim() : existing.email || `${nextChapa}@intranet.local`;
      updates.push('email = ?'); 
      params.push(emailToUse); 
    }
    if (name !== undefined) { updates.push('nome = ?'); params.push(name); }
    if (cargo !== undefined) { updates.push('cargo = ?'); params.push(cargo || ''); }
    if (sector_name !== undefined) { updates.push('unidade = ?'); params.push(sector_name || null); }
    if (password) { 
      const ph = await hashPassword(password); 
      updates.push('senha = ?'); 
      params.push(ph); 
    }
    if (is_admin !== undefined && is_admin !== null) { 
      updates.push('is_admin = ?'); 
      params.push(is_admin ? 1 : 0); 
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ message: 'Nada para atualizar' });
    }

    params.push(chapa);
    const [result] = await db.query(
      `UPDATE colaborador SET ${updates.join(', ')} WHERE chapa = ?;
       SELECT @@ROWCOUNT AS affected_rows;`,
      params
    );
    if (!result[0]?.affected_rows) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    const [updatedRows] = await db.query(
      `SELECT TOP 1 chapa, email, nome AS name, cargo, unidade AS sector_name, is_admin, ${accessColumn} FROM colaborador WHERE chapa = ?`,
      [nextChapa]
    );

    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'update_user',
      entity: 'users',
      entityId: nextChapa,
      module: 'Admin Users',
      actionType: 'UPDATE',
      beforeValue,
      afterValue: JSON.stringify(updatedRows[0] || {}),
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
    });

    return res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, 'updateUser error');
    if (err.number === 2601 || err.number === 2627) {
      return res.status(409).json({ message: 'A chapa ou o e-mail já está em uso' });
    }
    if (err.number === 547) {
      return res.status(409).json({ message: 'O banco impediu a alteração por causa de registros vinculados ao usuário' });
    }
    return res.status(500).json({ message: 'Erro ao atualizar usuário', error: err.message });
  }
}

export async function deleteUser(req, res) {
  try {
    const chapa = req.params.id;
    
    const [existingRows] = await db.query(
      `SELECT TOP 1 chapa, email, nome, cargo FROM Colaborador WHERE chapa = ?`, 
      [chapa]
    );
    
    if (!existingRows || existingRows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    await db.query(`DELETE FROM Colaborador WHERE chapa = ?`, [chapa]);

    await auditLog(db, {
      userId: req.user?.chapa || null,
      action: 'delete_user',
      entity: 'users',
      entityId: chapa,
      module: 'Admin Users',
      actionType: 'DELETE',
      beforeValue: JSON.stringify(existingRows[0]),
      afterValue: null,
      ip: req.ip || null,
      origin: req.headers['user-agent'] || null,
    });

    return res.status(204).send();
  } catch (err) {
    logger.error({ err }, 'deleteUser error');
    return res.status(500).json({ message: 'Erro ao deletar usuário', error: err.message });
  }
}
