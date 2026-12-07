import type { SidebarItem } from './sidebarItems';

export type DashboardCardSetting = {
  id: string;
  title: string;
  icon?: string;
  category: string;
  slug?: string;
  url?: string;
  lines: string[];
  visible?: boolean;
};

export type SidebarButtonSetting = {
  id: string;
  label: string;
  icon?: string;
  sourceLabel?: string;
  items?: SidebarItem[];
  url?: string;
  lines: string[];
  visible?: boolean;
};

export type DashboardCustomization = {
  cards: DashboardCardSetting[];
  sidebar: SidebarButtonSetting[];
};

export const DASHBOARD_CUSTOMIZATION_KEY = 'senac-dashboard-customization-v1';
export const DASHBOARD_CUSTOMIZATION_EVENT = 'senac-dashboard-customization-changed';
const RESTORE_MISSING_DEFAULT_CARDS_KEY = 'senac-dashboard-restored-missing-default-cards-v1';

export const defaultDashboardCards: DashboardCardSetting[] = [
  ['01KP3RAP1TTVFX0SX8172QF6CW', 'Diretoria de Adm e Finanças', 'Administrativo', 'adm-financas'],
  ['01KP3RAP208TJZNAW2XZ6VN7C5', 'Diretoria de Educação Profissional', 'Educação', 'educacao-profissional'],
  ['01KP3RAP26MHBG3CQWBBZQKH3Z', 'Gerência de Tecnologia da Informação', 'TI', 'tecnologia-informacao'],
  ['01KP3RAP2BVED9FE186B3VNX99', 'Documentação PDTI/CODETI', 'Documentos', 'pdti-codeti'],
  ['01KP3RAP2JGJ598FEZHD4KMN7P', 'Gerência de Licitação e Compras', 'Suprimentos', 'licitacao-compras'],
  ['01KP3RAP2QJ1H285319QXGEH0D', 'Gerência de Contabilidade e Finanças', 'Financeiro', 'contabilidade-financas'],
  ['01KP3RAP2W5AYRS1601NQ115AM', 'Gerência de Pessoas e Cultura', 'RH', 'pessoas-cultura'],
  ['01KP3RAP3117DPYNPJQ50ACEGY', 'Gerência de Serviços e Infraestrutura', 'Infra', 'servicos-infraestrutura'],
  ['01KP3RAP38V8PMXXD55ACRFJGS', 'Conselho Regional', 'Institucional', 'institucional'],
  ['01KP3RAP3EQ1HDEJ6HZR1DQJNG', 'Gerência de Planejamento e Gestão', 'Gestão', 'planejamento-gestao'],
  ['01KP3RAP3MWY5MNMG07BKETYNZ', 'Unidades Operacionais', 'Operacional', 'unidades-operacionais'],
  ['01KP3RAP3S91JC2HQ2JV3814P7', 'Central de Atendimento Senac', 'Atendimento', 'central-atendimento-cas'],
  ['01KP3RAP3Z9YXJ5H4E6B53F6DR', 'Central de Oportunidades do Egresso', 'Egresso', 'central-oportunidades-egresso'],
  ['01KP3RAP4ERJGTENTF73FESQ2S', 'Escritório de Inovação', 'Inovação', 'escritorio-inovacao'],
].map(([id, title, category, slug]) => ({ id, title, category, slug, lines: [], visible: true }));

const sidebarLabels = ['SENAC MAIS.', 'ASSESSORIA JURÍDICA', 'CIPA', 'DOCUMENTOS', 'GPC', 'GDI', 'DEP', 'SISTEMA DE DIÁRIAS', 'GTI', 'FACULDADE', 'GSI', 'GCF', 'GLC', 'DAF', 'IDIOMAS', 'OUTROS', 'PSG', 'DESEMPENHO'];

export const defaultSidebarButtons: SidebarButtonSetting[] = sidebarLabels.map((label, index) => ({
  id: `sidebar-${index + 1}`,
  label,
  sourceLabel: label,
  lines: [],
  visible: true,
}));

export const defaultDashboardCustomization = (): DashboardCustomization => ({
  cards: defaultDashboardCards.map((item) => ({ ...item, lines: [...item.lines] })),
  sidebar: defaultSidebarButtons.map((item) => ({ ...item, lines: [...item.lines] })),
});

export function loadDashboardCustomization(): DashboardCustomization {
  try {
    const value = localStorage.getItem(DASHBOARD_CUSTOMIZATION_KEY);
    if (!value) return defaultDashboardCustomization();
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed?.cards) || !Array.isArray(parsed?.sidebar)) return defaultDashboardCustomization();

    // Recuperação única dos cards padrão removidos antes de a exclusão ser movida
    // para dentro da tela de edição. Mantém edições e cards personalizados.
    if (!localStorage.getItem(RESTORE_MISSING_DEFAULT_CARDS_KEY)) {
      const cardsById = new Map(parsed.cards.map((card: DashboardCardSetting) => [card.id, card]));
      const customCards = parsed.cards.filter((card: DashboardCardSetting) => !defaultDashboardCards.some((item) => item.id === card.id));
      parsed.cards = [
        ...defaultDashboardCards.map((defaultCard) => cardsById.get(defaultCard.id) || { ...defaultCard, lines: [...defaultCard.lines] }),
        ...customCards,
      ];
      localStorage.setItem(DASHBOARD_CUSTOMIZATION_KEY, JSON.stringify(parsed));
      localStorage.setItem(RESTORE_MISSING_DEFAULT_CARDS_KEY, 'true');
    }
    return parsed;
  } catch {
    return defaultDashboardCustomization();
  }
}

export function saveDashboardCustomization(value: DashboardCustomization) {
  localStorage.setItem(DASHBOARD_CUSTOMIZATION_KEY, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(DASHBOARD_CUSTOMIZATION_EVENT));
}
