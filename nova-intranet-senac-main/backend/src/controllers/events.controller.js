import { db } from '../config/db.js';
import { newId } from '../utils/id.js';

function toDateOnly(value) {
  if (!value) return null;

  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-\d{2}-\d{2}/);
    return match ? match[0] : value;
  }

  if (value instanceof Date) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, '0');
    const day = String(value.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  return String(value);
}

export async function listEvents(_req, res) {
  try {
    const [rows] = await db.query(
      `SELECT id, title, start, [end] AS [end], all_day, category, description, situacao
       FROM events
       WHERE is_active IS NULL OR is_active = 1
       ORDER BY start ASC`
    );

    const data = rows.map((r) => ({
      id: r.id,
      title: r.title,
      start: !!r.all_day ? toDateOnly(r.start) : r.start,
      end: !!r.all_day ? toDateOnly(r.end) : r.end,
      all_day: !!r.all_day,
      category: r.category,
      description: r.description,
      situacao: r.situacao || 'agendado'
    }));

    return res.json({ ok: true, data });
  } catch (err) {
    console.error('listEvents error:', err);
    return res.status(500).json({ message: 'Erro ao listar eventos' });
  }
}

export async function createEvent(req, res) {
  try {
    const { title, start, end, all_day, category, description, situacao } = req.body;
    if (!title || !start) {
      return res.status(400).json({ message: 'Titulo e data sao obrigatorios' });
    }

    const id = newId();
    await db.query(
      `INSERT INTO events (id, title, start, [end], all_day, category, description, situacao, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, GETDATE(), GETDATE())`,
      [id, title, start, end || null, all_day ? 1 : 0, category || null, description || null, situacao || 'agendado']
    );

    return res.json({
      ok: true,
      data: {
        id,
        title,
        start: all_day ? toDateOnly(start) : start,
        end: all_day ? toDateOnly(end || null) : (end || null),
        all_day,
        category,
        description,
        situacao: situacao || 'agendado'
      }
    });
  } catch (err) {
    console.error('createEvent error:', err);
    return res.status(500).json({ message: 'Erro ao criar evento' });
  }
}

export async function updateEvent(req, res) {
  try {
    const { id } = req.params;
    const { title, start, end, all_day, category, description, situacao } = req.body;
    if (!title || !start) {
      return res.status(400).json({ message: 'Titulo e data sao obrigatorios' });
    }

    await db.query(
      `UPDATE events
       SET title = ?, start = ?, [end] = ?, all_day = ?, category = ?, description = ?, situacao = ?, updated_at = GETDATE()
       WHERE id = ?`,
      [title, start, end || null, all_day ? 1 : 0, category || null, description || null, situacao || 'agendado', id]
    );

    return res.json({
      ok: true,
      data: {
        id,
        title,
        start: all_day ? toDateOnly(start) : start,
        end: all_day ? toDateOnly(end || null) : (end || null),
        all_day,
        category,
        description,
        situacao: situacao || 'agendado'
      }
    });
  } catch (err) {
    console.error('updateEvent error:', err);
    return res.status(500).json({ message: 'Erro ao atualizar evento' });
  }
}

export async function deleteEvent(req, res) {
  try {
    const { id } = req.params;

    const [rows] = await db.query(`SELECT id FROM events WHERE id = ?`, [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Evento nao encontrado' });
    }

    await db.query(`DELETE FROM events WHERE id = ?`, [id]);

    return res.json({ ok: true, message: 'Evento deletado com sucesso' });
  } catch (err) {
    console.error('deleteEvent error:', err);
    return res.status(500).json({ message: 'Erro ao deletar evento' });
  }
}
