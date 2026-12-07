import type { SidebarButtonSetting } from './dashboardCustomization';

export type SidebarItem = string | { title: string; items: string[] };

export const defaultSidebarItems: Record<string, SidebarItem[]> = {
    'SENAC MAIS.': ['FAQ'],
    'ASSESSORIA JURÍDICA': ['Nº 02/2024 - Contratações de Ações do SEBRAE'],
    'CIPA': ['VOTE AQUI'],
    'DOCUMENTOS': ['Consulta biblioteca'],
    'GPC': ['Liberação de acesso (computadores)','Horas extras','Ocorrência de ponto - consultar','Tabela de pagamentos'],
    'GDI': ['Plano Ação 2021','CODEPE 2024','Estrutura orçamentária 2024','Estrutura orçamentária 2025','PAAR 2022','Dashboard Produção','Dashboard PAAR2022','Dashboard PAAR 2023 Orçamento inicial e Retificado','Dashboard Resultado2021'],
    'DEP': [
      {
        title: 'MANUAIS DE REFERÊNCIA - PROFISSIONALIZANTE',
        items: [
          'MR Barbeiro 2025',
          'MR Cabeleireiro 2025',
          'MR Depilador 2025',
          'MR Design de Cílios 2025',
          'MR Design de Sobrancelha 2025',
          'MR Embelezamento de Unhas 2025',
          'MR Estetica 2025',
          'MR Maquiagem 2025',
          'MR Massagem 2025',
          'MR Massoterapia 2025',
          'MR Micropigmentação de Sobrancelha 2025',
          'MR Podologia 2025',
          'MR Salão Empresa 2025'
        ]
      },
      {
        title: 'MANUAIS DE REFERÊNCIA - SUPERIOR',
        items: [
          'MR Estética'
        ]
      },
      {
        title: 'MANUAIS DE PROCEDIMENTOS OPERACIONAIS',
        items: [
          'BIBLIOTECA',
          'CENTRAL DE ATENDIMENTO SENAC',
          'SECRETARIA',
          'MANUAL DO ENFERMEIRO RESPONSÁVEL TÉCNICO - 2025'
        ]
      },
      {
        title: 'COMPETIÇÕES',
        items: [
          'Orientações e Regulamento',
          'Etapas'
        ]
      },
      {
        title: 'ORIENTAÇÕES',
        items: [
          'FormaSUS',
          'Coordenação Pedagógica',
          'Administrativo/Financeiro'
        ]
      },
      {
        title: 'SISTEMA',
        items: [
          'Ações Extensivas - Cadastro',
          'Ações Extensivas - Listagem',
          'Cursos - Cadastro',
          'Cursos - Listagem',
          'Planos de Cursos'
        ]
      },
      {
        title: 'RECURSOS DIDÁTICOS',
        items: [
          'Breve Manual para Elaboração de Apostila',
          'Formulário de Serviços Recursos Didáticos',
          'Modelo de solicitação de livros Editora Senac',
          'Guia Bibliográfico de Documentos Institucionais do Senac PE - PDF',
          'Manual de Orientação de Trabalhos Acadêmicos Senac PE',
          'Modelo elaboração documento norteador'
        ]
      },
      {
        title: 'REGULAÇÃO',
        items: [
          'Regimento Escolar 2025',
          'Termo de Advertência',
          'Termo de Suspensão',
          'Plano de Acompanhamento - Ajuste de Conduta',
          'Diretrizes PSG',
          'Diretrizes MPS',
          'Diretrizes Educação Profissional Tecnológica',
          'Diretrizes DEI para eventos no SENAC PE_RD',
          'Regimento Interno'
        ]
      }
    ],
    'SISTEMA DE DIÁRIAS': ['Solicitação','Diretor/Gerentes','Prestação','Funcionário','Financeiro','Relatório','Relatório dos Atrasados','Relatório dos Inadimplentes','Sistema'],
    'GTI': ['Help desk - Solicitar suporte','Help desk - Acompanhar solicitações','Organograma','Acesso GTI - Pessoas autorizadas','Diagrama Conexões dos Prédios e Fibras Ópticas','Controle de Equipamento'],
    'FACULDADE': ['Agendamento Eventos Faculdade','Sistema de Gestão de Arquivos'],
    'GSI': ['Buscar Ramais','Ramais Abreviados','Consumo de combustível da unidade','Relatório de rateio das unidades'],
    'GCF': [
      {
        title: 'ORDENS DE SERVIÇO',
        items: [
          'Nº 010.2016 - Movimentação Diária Tesouraria',
          'Nº 011.2016 - Cobrança de Inadimplência',
          'Nº 011.2017 - Fluxo de Execução das Rotinas de Cobrança',
          'Nº 034.2019 - Valores das Taxas Faculdade',
          'Nº 041.2017 - Valores das Taxas SENAC',
          'Nº 012/2022 - Pagamento com Cartões',
          'Nº 013/2022 - Devolução Taxa de matrícula',
          'Nº 020/2024 - Adiantamentos específicos',
          'Nº 042/2025 - Fundo Rotativo'
        ]
      },
      {
        title: 'PORTARIAS',
        items: [
          'nº 169.2024 Locação de Espaço',
          'nº 148.2024 - Aluguel CECON',
          'nº 232.1981 - Responsabilidades, multas e infrações',
          'nº 191.2018 - Descontos Salão e Lanchonete',
          'nº 035/2024 - Viagens Internacionais',
          'nº 022-2021 Concessão de Descontos para Estagiários',
          'nº 0148-2021 Cartões pré-pagos',
          'nº 034/2024 - Viagens Nacionais',
          'nº 0148/2022 - Descontos Negociações de dívidas',
          'nº 225/2025 - Concessão de descontos',
          'nº 287/2025 - Cartões pré pagos',
          'nº 149/2025 Concessão de Diárias Reuniões do Conselho'
        ]
      },
      {
        title: 'RESOLUÇÕES',
        items: [
          'Resolução Nº 11 - 2023',
          'Resolução Nº 34 - 2022',
          'Resolução Nº 017 - 2019'
        ]
      },
      {
        title: 'DOCUMENTOS',
        items: [
          'Codeco 2025'
        ]
      }
    ],
    'GLC': [
      'Coordenação de Compras',
      'Coordenação de Licitações',
      {
        title: 'Coordenação de Contratos',
        items: ['Catálogo Uniformes Senac/PE']
      }
    ],
    'DAF': ['exemplo'],
    'IDIOMAS': ['Agendamento de Eventos UIS','Agendar reforco e reposicao gramatical'],
    'OUTROS': ['Consultar CEP','Produção','Controle de catracas','Relatório Arquivos de Retorno','SISTEC','Cadastros de Interesse','Mapa de Salas'],
    'PSG': ['exemplo'],
    'DESEMPENHO': ['Autoavaliação','Alterar Autoavaliação','Folha de Comentários - Funcionário']
  };

export function getSidebarItems(item: SidebarButtonSetting): SidebarItem[] {
  return item.items ?? (item.lines.length ? item.lines : defaultSidebarItems[item.sourceLabel || item.label] ?? []);
}

export function formatSidebarItems(items: SidebarItem[]): string {
  return items.map((item) => typeof item === 'string' ? item : '[' + item.title + ']\n' + item.items.join('\n')).join('\n');
}

export function parseSidebarItems(text: string): SidebarItem[] {
  const items: SidebarItem[] = [];
  let group: { title: string; items: string[] } | undefined;
  for (const line of text.split('\n').map((line) => line.trim()).filter(Boolean)) {
    if (line.startsWith('[') && line.endsWith(']')) {
      group = { title: line.slice(1, -1), items: [] };
      items.push(group);
    } else if (group) group.items.push(line);
    else items.push(line);
  }
  return items;
}
