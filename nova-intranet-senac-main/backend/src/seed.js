import 'dotenv/config';
import { db } from './config/db.js';
import { newId } from './utils/id.js';
import { hashPassword } from './utils/password.js';
import logger from './utils/logger.js';
import { syncManualDocumentsToDatabase } from './manual-documents.seed.js';

async function upsertSector(name) {
  const [rows] = await db.query('SELECT id FROM unidades WHERE unidade = ? LIMIT 1', [name]);
  if (rows[0]) return rows[0].id;
  const id = newId();
  await db.query('INSERT INTO unidades (id, unidade) VALUES (?, ?)', [id, name]);
  return id;
}

async function upsertTool({ title, description, icon, color, url, sectorId }) {
  // if the tool already exists, update its properties so that running the seed
  // again will propagate icon changes (fixes forgotten updates on the frontend)
  const [rows] = await db.query('SELECT id, description, icon_emoji as icon, color, url FROM tools WHERE title = ? LIMIT 1', [title]);
  if (rows[0]) {
    const existing = rows[0];
    const updates = [];
    const params = [];
    if (existing.icon !== icon) {
      updates.push('icon_emoji = ?');
      params.push(icon);
    }
    if (existing.color !== (color || null)) {
      updates.push('color = ?');
      params.push(color || null);
    }
    const finalUrl = url || '#';
    if (existing.url !== finalUrl) {
      updates.push('url = ?');
      params.push(finalUrl);
    }
    if (existing.description !== (description || null)) {
      updates.push('description = ?');
      params.push(description || null);
    }
    if (updates.length) {
      await db.query(`UPDATE tools SET ${updates.join(', ')} WHERE id = ?`, [...params, existing.id]);
    }
    return existing.id;
  }
  const id = newId();
  await db.query(
    `INSERT INTO tools (id, title, description, type, icon_emoji, color, url, unidade_id, is_active)
     VALUES (?, ?, ?, 'LINK', ?, ?, ?, ?, 1)`,
    [id, title, description || null, icon, color || null, url || '#', sectorId]
  );
  return id;
}

async function main() {
  logger.info('📌 Rodando seed...');

  // Criar setores
  const gti = await upsertSector('GTI');
  const pessoas = await upsertSector('Pessoas & Educação');
  const gestao = await upsertSector('Gestão & Administração');
  const tecnologia = await upsertSector('Tecnologia & Sistemas');
  const atendimento = await upsertSector('Atendimento & Comunicação');

  // admin padrão (chapa sem sufixo)
  const adminChapa = 'admin';
  const adminEmail = 'admin@local';
  const [u] = await db.query(
    'SELECT id FROM Colaborador WHERE chapa IN (?, ?) OR email IN (?, ?) LIMIT 1',
    [adminChapa, 'admin@local', adminChapa, adminEmail]
  );
  if (!u[0]) {
    const id = newId();
    const password_hash = await hashPassword('admin123');
    await db.query(
      `INSERT INTO Colaborador (id, chapa, email, nome, senha, role, unidade_id, is_active)
       VALUES (?, ?, ?, 'Admin', ?, 'ADMIN', ?, 1)`,
      [id, adminChapa, adminEmail, password_hash, gti]
    );
    logger.info('✅ Criado usuário admin (chapa: admin, senha: admin123)');
  } else {
    logger.info('ℹ️ Admin já existe');
  }

  // usuário de teste: Lucas (chapa sem sufixo)
  const lucasChapa = 'lucas';
  const lucasEmail = 'lucas@local';
  const [lu] = await db.query(
    'SELECT id FROM Colaborador WHERE chapa IN (?, ?) OR email IN (?, ?) LIMIT 1',
    [lucasChapa, 'lucas@local', lucasChapa, lucasEmail]
  );
  if (!lu[0]) {
    const id = newId();
    const password_hash = await hashPassword('lucas123');
    await db.query(
      `INSERT INTO Colaborador (id, chapa, email, nome, senha, role, unidade_id, is_active)
       VALUES (?, ?, ?, 'Lucas', ?, 'USER', ?, 1)`,
      [id, lucasChapa, lucasEmail, password_hash, gti]
    );
    logger.info('✅ Criado usuário Lucas (chapa: lucas, senha: lucas123)');
  } else {
    logger.info('ℹ️ Lucas já existe');
  }

  // setores + tools (espelhando exatamente as opções do layout original do front)

  const toolsBySector = {
    'Pessoas & Educação': [
      { title: 'Portal RH', icon: '👥', color: '', url: 'https://www3.pe.senac.br/RM/web/app/RH/PortalMeuRH/#/login' },
      { title: 'Auxílio Creche', icon: '👶', color: 'from-pink-500 to-pink-600', url: 'https://www6.pe.senac.br/beneficio/colaborador/' },
      { title: 'Contratação de Instrutores', icon: '👔', color: 'from-blue-500 to-blue-600', url: '#' },
      { title: 'Termo Compromisso', icon: '📄', color: '', url: 'https://www5.pe.senac.br/Termo-de-compromisso/src/View/login.php' },
      { title: 'Gestão Faculdade Senac', icon: '🎓', color: 'from-blue-500 to-blue-600', url: 'https://www6.pe.senac.br/gestao_faculdade/app_Login/' },
      { title: 'Acompanhamento Vestibular', icon: '📊', color: '', url: '#' },
      { title: 'Matrículas Jovem Aprendiz', icon: '📈', color: 'from-indigo-500 to-indigo-600', url: '#' },
      { title: 'Acompanhamento do Aluno', icon: '📚', color: '', url: '#' },
      { title: 'Produção Faculdade', icon: '🎯', color: 'from-violet-500 to-violet-600', url: '#' },
      { title: 'Matrículas de PCD e Transtornos - 2025', icon: '♿', color: 'from-blue-500 to-blue-600', url: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/jessicaacioly_pe_senac_br/IQC1YbDF4YOIR7XAt77c32jaAVjj21UYxUM4oq_DGZWsvak?rtime=VbsHmmVf3kg' },
      { title: 'Plano Educacional Individual', icon: '📝', color: 'from-purple-500 to-purple-600', url: '#' },
      { title: 'Agendamento Psicopedagógico', icon: '🧠', color: '', url: 'https://outlook.office365.com/book/AgendamentoPsicopedaggico@pe.senac.br/?ismsaljsauthenabled=true' },
    ],
    'Gestão & Administração': [
      { title: 'GLC - Fluxos', description: 'material de apoio, solicitação de cadastro', icon: '�', color: '', url: 'https://intranet.pe.senac.br/dr/intranet.net/glc/index.html' },
      { title: 'GSID - Fluxos e Normativos', icon: '📋', color: '', url: 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/index.html' },
      { title: 'SIG', icon: '📈', color: 'f', url: 'https://cloud.plataforma.senac.br/#/login?returnUrl=%2F' },
      { title: 'Dashboard Corporativo', icon: '�', color: 'from-sky-500 to-sky-600', url: '#' },
      { title: 'SEI', icon: '🗂️', color: '', url: 'https://seisenac.df.senac.br/sip/login.php?sigla_orgao_sistema=Senac-DF&sigla_sistema=SEI&infra_url=L3NlaS8=' },
      { title: 'Licitação', icon: '⚖️', color: '', url: '#' },
      { title: 'Gestão de Prestação de Serviço', icon: '🤝', color: '', url: 'https://intranet.pe.senac.br/dr/sgps/' },
      { title: 'Controle de Pagamento', icon: '💳', color: '', url: 'https://app1.pe.senac.br/pagamento/login' },
      { title: 'Planilha Formação de Preço', icon: '💰', color: 'f', url: 'https://intranet.pe.senac.br/dr/orcamento/' },
      { title: 'Gestão de Inadimplentes', icon: '💸', color: '', url: 'https://app1.pe.senac.br/spc/login' },
      { title: 'Assinamos', icon: '✍️', color: '', url: '#' },
      { title: 'DEP - Manuais de Referência', icon: 'ℹ️', color: '', url: 'https://www6.pe.senac.br/manuais-referencia/' },
      { title: 'Gerenciamento de Bolsa', icon: '🏆', color: 'from-blue-500 to-blue-600', url: '#' },
      { title: 'Manual do Usuário SEI', icon: '↗️', color: 'from-lime-500 to-lime-600', url: 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/MANUAL_CADASTRO_DE_USUARIO_EXTERNO.pdf' },
      { title: 'Gestão Congresso', icon: '🏛️', color: 'from-lime-500 to-lime-600', url: 'https://www7.pe.senac.br/gestaocongresso/login' },
    ],
    'Tecnologia & Sistemas': [
      { title: 'MxM - WebManager', icon: '💻', color: 'from-indigo-500 to-indigo-600', url: '#' },
      { title: 'GLPI - DN', icon: '🔧', color: '', url: 'https://csc.senac.br/index.php' },
      { title: 'Portal GTI', icon: '⚙️', color: 'from-purple-500 to-purple-600', url: '#' },
      { title: 'Ambiente Remoto Rede Física', icon: '🌐', color: '', url: 'https://www7.pe.senac.br/ambienteremoto/login' },
    ],
    'Atendimento & Comunicação': [
      { title: 'Abrir Chamado', icon: '🎧', color: 'from-purple-500 to-purple-600', url: 'https://app1.pe.senac.br/taskmanager/login' },
      { title: 'CRM', icon: '�️', color: 'from-fuchsia-500 to-fuchsia-600', url: '#' },
      { title: 'Serviços Gerais', icon: '🔨', color: '', url: '#' },
      { title: 'Eventos', icon: '🎉', color: '', url: '#' },
      { title: 'Agenda UIP', icon: '📅', color: '', url: '#' },
      { title: 'Minha Agenda UIP', icon: '✅', color: '', url: '#' },
      { title: 'Uso de Imagem', icon: '📷', color: '', url: '#' },
      { title: 'WebMail', icon: '📧', color: '', url: '#' },
    ],
  };

  const sectorIds = {
    'Pessoas & Educação': pessoas,
    'Gestão & Administração': gestao,
    'Tecnologia & Sistemas': tecnologia,
    'Atendimento & Comunicação': atendimento,
  };

  for (const [sectorName, list] of Object.entries(toolsBySector)) {
    const sectorId = sectorIds[sectorName];
    for (const t of list) {
      await upsertTool({
        title: t.title,
        description: t.description,
        icon: t.icon,
        color: t.color,
        url: t.url,
        sectorId,
      });
    }
  }

  // prepopulate a few calendar events so new installs aren't empty
  const [evCountRows] = await db.query('SELECT COUNT(*) as c FROM events');
  if (evCountRows[0] && evCountRows[0].c === 0) {
    const sampleEvents = [
      { title: 'Reunião Geral - Diretoria', start: '2026-03-05', category: 'Reuniões e eventos', description: 'Horário - 14h' },
      { title: 'Treinamento: Segurança da Informação', start: '2026-03-12', category: 'Treinamentos', description: 'Horário - 10h' },
      { title: 'Prazos: Envio de prestações', start: '2026-03-20', category: 'Prazos importantes', description: 'Horário - 16h', situacao: 'concluído' },
    ];
    for (const ev of sampleEvents) {
      const id = newId();
      await db.query(
        `INSERT INTO events (id, title, start, all_day, category, description, situacao, is_active)
         VALUES (?, ?, ?, 1, ?, ?, ?, 1)`,
        [id, ev.title, ev.start, ev.category, ev.description || null, ev.situacao || 'agendado']
      );
    }
    logger.info('🗓️  Eventos de exemplo criados');
  }

  await syncManualDocumentsToDatabase();

  logger.info('✅ Seed concluído');
  process.exit(0);
}

main().catch((err) => {
  logger.error({ err }, 'seed error');
  process.exit(1);
});
