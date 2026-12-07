import { db } from '../config/db.js';

export async function home(_req, res) {
  const SECTOR_ORDER = [
    'Pessoas & Educa\u00e7\u00e3o',
    'Gest\u00e3o & Administra\u00e7\u00e3o',
    'Tecnologia & Sistemas',
    'Atendimento & Comunica\u00e7\u00e3o',
  ];

  const SYSTEM_ORDER = {
    'Pessoas & Educa\u00e7\u00e3o': [
      'Portal RH',
      'Aux\u00edlio Creche',
      'Contrata\u00e7\u00e3o de Instrutores',
      'Termo Compromisso',
      'Gest\u00e3o Faculdade Senac',
      'Acompanhamento Vestibular',
      'Matr\u00edculas Jovem Aprendiz',
      'Acompanhamento do Aluno',
      'Produ\u00e7\u00e3o Faculdade',
      'Matr\u00edculas de PCD e Transtornos - 2025',
      'Plano Educacional Individual',
      'Agendamento Psicopedag\u00f3gico',
    ],
    'Gest\u00e3o & Administra\u00e7\u00e3o': [
      'GLC - Fluxos',
      'GSID - Fluxos e Normativos',
      'SIG',
      'Dashboard Corporativo',
      'SEI',
      'Licita\u00e7\u00e3o',
      'Gest\u00e3o de Presta\u00e7\u00e3o de Servi\u00e7o',
      'Controle de Pagamento',
      'Planilha Forma\u00e7\u00e3o de Pre\u00e7o',
      'Gest\u00e3o de Inadimplentes',
      'Assinamos',
      'DEP - Manuais de Refer\u00eancia',
      'Gerenciamento de Bolsa',
      'Manual do Usu\u00e1rio SEI',
      'Gest\u00e3o Congresso',
    ],
    'Tecnologia & Sistemas': [
      'MxM - WebManager',
      'GLPI - DN',
      'Portal GTI',
      'Ambiente Remoto Rede F\u00edsica',
    ],
    'Atendimento & Comunica\u00e7\u00e3o': [
      'Abrir Chamado',
      'CRM',
      'Servi\u00e7os Gerais',
      'Eventos',
      'Agenda UIP',
      'Minha Agenda UIP',
      'Uso de Imagem',
      'WebMail',
    ],
  };

  const [toolRows] = await db.query(
    `SELECT id, title, description, NULL AS icon, NULL AS color, url, type,
            COALESCE(NULLIF(RTRIM(unidade_temp), ''), NULLIF(RTRIM(unidade), '')) AS sector_name
     FROM tools
     WHERE is_active = 1 AND 
           (RTRIM(COALESCE(unidade_temp, '')) IN (${SECTOR_ORDER.map(() => '?').join(',')})
            OR RTRIM(COALESCE(unidade, '')) IN (${SECTOR_ORDER.map(() => '?').join(',')}))`,
    [...SECTOR_ORDER, ...SECTOR_ORDER]
  );

  const toolsBySectorName = {};
  for (const tool of toolRows) {
    const sectorName = tool.sector_name;
    if (!SECTOR_ORDER.includes(sectorName)) continue;
    if (!toolsBySectorName[sectorName]) toolsBySectorName[sectorName] = [];
    toolsBySectorName[sectorName].push({
      id: tool.id,
      title: tool.title,
      description: tool.description,
      icon: tool.icon,
      color: tool.color,
      url: tool.url,
      type: tool.type,
    });
  }

  const sectors = SECTOR_ORDER.map((name) => {
    const systems = toolsBySectorName[name] || [];
    const order = SYSTEM_ORDER[name] || [];
    systems.sort((a, b) => {
      const leftIndex = order.indexOf(a.title);
      const rightIndex = order.indexOf(b.title);
      return (leftIndex === -1 ? 999 : leftIndex) - (rightIndex === -1 ? 999 : rightIndex);
    });

    return {
      id: null,
      name,
      icon: null,
      systems,
    };
  });

  const defaultMostAccessedTitles = [
    'Abrir Chamado',
    'WebMail',
    'Portal RH',
    'MXM - WebManager',
    'SIG',
    'GLC - Fluxos',
    'CRM',
    'Dashboard Corporativo',
  ];
  const [mostAccessedRows] = await db.query(
    `SELECT id, title, description, NULL AS icon, NULL AS color, url
     FROM tools
     WHERE title IN (${defaultMostAccessedTitles.map(() => '?').join(',')}) AND is_active = 1`,
    defaultMostAccessedTitles
  );
  const mostAccessedByTitle = Object.fromEntries(mostAccessedRows.map((tool) => [tool.title, tool]));
  const mostAccessed = defaultMostAccessedTitles.map((title) => mostAccessedByTitle[title]).filter(Boolean);

  const [notifications] = await db.query(
    `SELECT id, title, body, type, icon, created_at
     FROM notifications
     WHERE admin_only = 0
     ORDER BY created_at DESC
     LIMIT 5`
  );

  return res.json({ sectors, mostAccessed, notifications });
}
