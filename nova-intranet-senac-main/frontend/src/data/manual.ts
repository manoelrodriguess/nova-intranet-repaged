export type ManualDoc = {
  id: string
  title: string
  url: string
  type?: 'PDF' | 'DOC' | 'XLS' | 'LINK'
}

export type ManualGroup = {
  documentSector?: string
  slug: string
  name: string
  description?: string
  icon?: string
  docs: ManualDoc[]
}

export type Directorate = {
  slug: string
  name: string
  subtitle?: string
  icon?: string
  groups: ManualGroup[]
}

export const directorates: Directorate[] = [
  {
    slug: 'adm-financas',
    name: 'Diretoria de Adm e Finanças',
    subtitle: 'Diretoria de Adm e Finanças',
    icon: '📁',
    groups: [
      {
        slug: 'compras-e-normativos',
        name: 'Compras & Normativos',
        icon: '🛒',
        description: 'Resoluções e materiais sobre compras, contratos e normativos relacionados.',
        docs: [
          { id: 'portaria---compras-e-contratações', title: 'Portaria - Compras e Contratações', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/Portaria_n_069-2024_IN_001-06_Compras_e_Contratacoes_(part%201)-signed.pdf', type: 'PDF' },
          { id: 'in-assinada---compras-e-contratações', title: 'IN assinada - Compras e Contratações', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/Portaria_n_069-2024_IN_001-06_Compras_e_Contratacoes_(part%202)-signed.pdf', type: 'PDF' },
          { id: 'certificado-assinaturas-compras', title: 'Certificado das Assinaturas - Compras e Contratações', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/Portaria_n_069-2024_IN_001-06_Compras_e_Contratacoes-audit.pdf', type: 'PDF' },
          { id: 'f001-01---autorizacao-fornecimento---pedido-compra', title: 'F001-01 - Autorização Fornecimento - Pedido Compra', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'f001-02---ordem-de-servico', title: 'F001-02 - Ordem de Serviço', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'f001-03---termo-dispensa---inexigibilidade', title: 'F001-03 - Termo Dispensa - Inexigibilidade', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'modelo-i---notificacao-a-contratada', title: 'Modelo I - Notificação a contratada', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-ii---tr-compras', title: 'Modelo II - TR (Compras)', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'formulario-de-procedimento', title: 'Formulário de procedimento', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'resolucao-1270-2024-licitacao-e-contratos', title: 'Resolução 1270-2024 - Licitação e Contratos', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/SENAC1270-2024.pdf', type: 'PDF' },
          { id: 'resolucao-1268-2024-patrocinio', title: 'Resolução 1268-2024 - Patrocínio', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/1268-2024-patrocinio.pdf', type: 'PDF' },
          { id: 'resolucao-011-2023-convenios', title: 'Resolução 011-2023 - Convênios e Acordos', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/9-Resolucao011-2023_CONVENIOS%20E_ACORDOS.pdf', type: 'PDF' },
        ],
      },
      {
        slug: 'patrimonio-e-transporte',
        name: 'Patrimônio & Transporte',
        icon: '🏷️',
        description: 'Gestão patrimonial, transferências e procedimentos de transporte.',
        docs: [
          { id: 'in-00201---gestão-patrimonial', title: 'IN 002.01 - Gestão Patrimonial', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/01/in00201.pdf', type: 'PDF' },
          { id: 'in-00201-anexo', title: 'IN 002.01 (anexo) - Gestão Patrimonial', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/01/in00201a.pdf', type: 'PDF' },
          { id: 'f002-02-solicitacao-baixa-de-bem', title: 'F002-02 - Solicitação Baixa de Bem', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'f002-03-transferencia-de-bem-externa', title: 'F002-03 - Transferência de Bem (externa)', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'f002-04-transferencia-de-bem-interna', title: 'F002-04 - Transferência de Bem (interna)', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'f003-01-termo-de-responsabilidade', title: 'F003-01 - Termo de responsabilidade', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'in-003011---transporte', title: 'IN 003.01(1) - Transporte', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/01/0030101.pdf', type: 'PDF' },
          { id: 'in-00301-anexo', title: 'IN 003.01 (anexo) - Transporte', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/2024/01/in00301.pdf', type: 'PDF' },
          { id: 'f003-02-acompanhamento-veiculo', title: 'F003-02 - Acompanhamento veículo', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'f003-04-controle-de-uso-do-veiculo', title: 'F003-04 - Controle de uso do veículo', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'f003-06-reembolso-quilometragem', title: 'F003-06 - Reembolso quilometragem', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
      {
        slug: 'formularios-e-relatorios',
        name: 'Formulários & Relatórios',
        icon: '🧾',
        description: 'Formulários de controle e relatórios operacionais e financeiros.',
        docs: [
          { id: 'lista-de-controle-de-procedimento', title: 'Lista de controle de procedimento', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'analise-orcamentaria', title: 'Análise orçamentária', url: 'https://example.com/documento', type: 'XLS' },
          { id: 'relatorio-material-didatico', title: 'Relatório de acompanhamento do material didático', url: 'https://example.com/documento', type: 'XLS' },
        ],
      },
    ],
  },

  // Diretoria de Educação Profissional
  {
    slug: 'educacao-profissional',
    name: 'Diretoria de Educação Profissional',
    subtitle: 'Diretoria de Educação Profissional',
    icon: '🎓',
    groups: [
      {
        slug: 'documentos-gerais',
        name: 'Documentos',
        icon: '📄',
        description: 'Protocolos, formulários e orientações de ensino.',
        docs: [
          { id: 'protocolo-primeiros-socorros', title: 'Protocolo de primeiros socorros, incêndios e similares', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/Protocolo_de_Primeiros%20Socorros.pdf', type: 'PDF' },
          { id: 'avaliacao-final-curso', title: 'Avaliação final de curso', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'form-mudanca-carga-horaria', title: 'Formulário de mudança de carga horária dos planos de cursos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'form-solicitacao-planos-cursos', title: 'Formulário de Solicitação de Planos de Cursos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'solicitacao-liberacao-matricula-web', title: 'Solicitação Liberação e Matrícula Web de Cursos 2020', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'reproducao-materiais-instrucionais', title: 'Reprodução de materiais instrucionais e de divulgação', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'visitas-tecnicas-estagio', title: 'Visitas técnicas, estágio curricular e prática supervisionada', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'controle-frequencia-integralizacao', title: 'Controle de registro da frequência e período de integralização curricular', url: 'https://example.com/documento', type: 'XLS' },
        ],
      },
    ],
  },

  // Gerência de Tecnologia da Informação
  {
    slug: 'tecnologia-informacao',
    name: 'Gerência de Tecnologia da Informação',
    subtitle: 'Gerência de Tecnologia da Informação',
    icon: '💻',
    groups: [
      {
        slug: 'politicas-e-manuais',
        name: 'Políticas e Manuais',
        icon: '🔒',
        description: 'Políticas de segurança, manuais de sistemas e tutoriais.',
        docs: [
          { id: 'politica-seguranca-informacao', title: 'Política de Segurança da Informação', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/Politica_de_Seguranca_da_Informacao.pdf', type: 'PDF' },
          { id: 'manual-sistema-gestao-mudanca', title: 'Manual Sistema de Gestão de Mudança de Horário', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/Manual%20do%20SGMH.pdf', type: 'PDF' },
          { id: 'ficha-conclusao-servico', title: 'Ficha de Conclusão de Serviço', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/O.S%20-%20Senac.pdf', type: 'PDF' },
          { id: 'manual-do-manager', title: 'Manual do Manager', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/Manual%20do%20Manager.pdf', type: 'PDF' },
          { id: 'manual-novo-send', title: 'Manual do Novo Send', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/Manual%20do%20Novo%20Send.pdf', type: 'PDF' },
          { id: 'video-criar-processo-novo-send', title: 'Vídeo - Criar Processo no Novo Send', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/CriarProcessoSend.mp4', type: 'LINK' },
          { id: 'video-responder-processo-novo-send', title: 'Vídeo - Responder Processo no Novo Send', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/ResponderProcessoSend.mp4', type: 'LINK' },
        ],
      },
    ],
  },

  // Documentação PDTI/CODETI
  {
    slug: 'pdti-codeti',
    name: 'Documentação PDTI/CODETI',
    subtitle: 'Documentação PDTI/CODETI',
    icon: '🗂️',
    groups: [
      {
        slug: 'modelos-e-templates',
        name: 'Modelos e Templates',
        icon: '📑',
        description: 'Modelos e templates para documentos, projetos e processos de TI.',
        docs: [
          { id: 'codeti', title: 'CODETI', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/PDTI_CODETI/GTI.ENV.0003_2025___00___CODETI.pdf', type: 'LINK' },
          { id: 'modelo-acordo-nivel-servico', title: 'Modelo Acordo de Nível de serviço', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-especificacao-tecnica', title: 'Modelo de Especificação Técnica', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-gerenciamento-projetos', title: 'Modelo Gerenciamento de Projetos', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-projeto-investimento-ti', title: 'Modelo Projeto para Investimento em TI', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-relatorio-status', title: 'Modelo Relatório de Status', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-solicitacao-mudanca', title: 'Modelo Solicitação de Mudança', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-termo-abertura', title: 'Modelo Termo de Abertura', url: 'https://example.com/documento', type: 'DOC' },
          { id: 'modelo-termo-aceite', title: 'Modelo Termo de Aceite', url: 'https://example.com/documento', type: 'DOC' },
        ],
      },
    ],
  },

  // Gerência de Licitação e Compras
  {
    slug: 'licitacao-compras',
    name: 'Gerência de Licitação e Compras',
    subtitle: 'Gerência de Licitação e Compras',
    icon: '🧾',
    groups: [
      {
        slug: 'requisicoes',
        name: 'Requisições & Manuais',
        icon: '🧾',
        description: 'Tutoriais, manuais e formulários para análise.',
        docs: [
          { id: 'tutorial-mxmweb', title: 'Tutorial Requisições e Aprovação MXMWEB', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GTI/TUTORIALMXMWEB.pdf', type: 'LINK' },
          { id: 'manual-instrucoes-pedido-mxm', title: 'Manual de Instruções de Pedido de Compra no MXM', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GLC/ManuCompras.pdf', type: 'PDF' },
          { id: 'ficha-analise-amostra', title: 'Ficha de Análise de Amostra', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
      {
        slug: 'curso-contratos',
        name: 'Curso de Contratos',
        icon: '📚',
        description: 'Materiais e orientações sobre gestão e contratos.',
        docs: [
          { id: 'gestao-contratos-sistema', title: 'Gestão de Contratos Sistema', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'slides-curso-contratos', title: 'Slides', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
    ],
  },

  // Gerência de Contabilidade e Finanças
  {
    slug: 'contabilidade-financas',
    name: 'Gerência de Contabilidade e Finanças',
    subtitle: 'Gerência de Contabilidade e Finanças',
    icon: '💰',
    groups: [
      {
        slug: 'contabilidade-geral',
        name: 'Contabilidade & Finanças',
        icon: '📄',
        description: 'Formulários e documentos para rotinas contábeis e financeiras.',
        docs: [
          { id: 'formulario-adiantamento', title: 'Formulário de Adiantamento', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'formulario-estorno', title: 'Formulário de Estorno', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'capa-prestacao-contas', title: 'Capa de Prestação de Contas', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'termo-resp-fundo-fixo-1', title: 'Termo de Responsabilidade do Fundo Fixo (1 assinatura)', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'termo-resp-fundo-fixo-2', title: 'Termo de Responsabilidade do Fundo Fixo (2 assinaturas)', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'devolucao-de-taxa', title: 'Devolução de Taxa', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'solicitacao-emissao-nota-fiscal', title: 'Solicitação de Emissão de Nota Fiscal', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
      {
        slug: 'carteira-fiscal',
        name: 'Carteira Fiscal',
        icon: '📑',
        description: 'Documentos e procedimentos fiscais e tributários.',
        docs: [
          { id: 'declaracao-inss', title: 'Declaração INSS', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'declaracao-rfb-optante-simples', title: 'Declaração RFB Optante por Simples', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'notas-fiscais-servico', title: 'Notas Fiscais de Serviço', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'procedimentos-fundo-rotativo', title: 'Procedimentos Fundo Rotativo', url: 'https://example.com/documento', type: 'DOC' },
        ],
      },
    ],
  },

  // Gerência de Pessoas e Cultura
  {
    slug: 'pessoas-cultura',
    name: 'Gerência de Pessoas e Cultura',
    subtitle: 'Gerência de Pessoas e Cultura',
    icon: '👥',
    groups: [
      {
        slug: 'beneficios-auxilios-treinamento',
        name: 'Benefícios, Auxílios e Treinamento',
        icon: '🎓',
        description: 'Formulários de benefícios, auxílios e solicitações de treinamento.',
        docs: [
          { id: 'recibo-auxilio-creche', title: 'Recibo Reembolso Auxílio Creche', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/Recibo_Reembolso_Auxilio_Creche.pdf', type: 'PDF' },
          { id: 'form-beneficio-desconto-mediotec', title: 'Formulário para benefício de desconto no MédioTec', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/mediotec.pdf', type: 'PDF' },
          { id: 'solicitacao-vale-alimentacao-refeicao', title: 'Solicitação de Vale Alimentação / Refeição', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/REFEICAO-ALIMENTACAO1.pdf', type: 'PDF' },
          { id: 'requerimento-auxilio-saude', title: 'Requerimento de Auxílio Saúde', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/auxilioSaude.pdf', type: 'PDF' },
          { id: 'recibo-auxilio-saude', title: 'Recibo de Auxílio Saúde', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/auxSaude.pdf', type: 'PDF' },
          { id: 'modelo-recibo-reembolso-eventos', title: 'Modelo de Recibo para Reembolso de eventos', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/MODELO_RECIBO_REEMBOLSO-EVENTOS1.pdf', type: 'PDF' },
          { id: 'form-solicitacao-eventos', title: 'Formulário de Solicitação de Eventos e Cursos', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/solicitacao_cursos_novo.pdf', type: 'PDF' },
          { id: 'form-solicitacao-cursos-subsidios-funcionarios', title: 'Formulário de Solicitação para cursos subsidiados - Funcionários', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/AUTORIZACAO_PARA_CURSOS_DE_QUALIFICACAO.pdf', type: 'PDF' },
          { id: 'form-solicitacao-cursos-subsidios-dependentes', title: 'Formulário de Solicitação para cursos subsidiados - Dependentes', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/cursoDependentes.pdf', type: 'PDF' },
          { id: 'form-solicitacao-visita-tecnica', title: 'Formulário de Solicitação de visita técnica', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/visita_Tecnica.pdf', type: 'PDF' },
        ],
      },
      {
        slug: 'gestao-pessoal-cadastros',
        name: 'Gestão de Pessoal e Cadastros',
        icon: '👤',
        description: 'Formulários para contratação, transferência, cadastros e folha de pagamento.',
        docs: [
          { id: 'solicitacao-contratacao-pessoal', title: 'Solicitação de contratação de pessoal (exceto para instrutor temporário)', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/contratacaoDePessoas.pdf', type: 'PDF' },
          { id: 'solicitacao-transferencia-pessoal', title: 'Solicitação de transferência de pessoal', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/Formulario_para_transferencia_de_pessoal_2022.pdf', type: 'PDF' },
          { id: 'solicitacao-contratacao-instrutor-temporario', title: 'Solicitação de contratação de instrutor temporário', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/contratacao_instrutor_temporario.pdf', type: 'PDF' },
          { id: 'form-dados-pessoais', title: 'Formulário de dados pessoais', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/dadosPessoais.pdf', type: 'PDF' },
          { id: 'form-dados-pessoais-autonomos', title: 'Formulário de dados pessoais (Autônomos)', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/autonomos.pdf', type: 'PDF' },
          { id: 'cadastro-estagiario', title: 'Cadastro de Estagiário', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/Cadastro_Estagio.pdf', type: 'PDF' },
          { id: 'ficha-atualizacao-cadastro', title: 'Ficha de Atualização de Cadastro', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GRH/formularioAtualizacao.pdf', type: 'PDF' },
        ],
      },
    ],
  },

  // Gerência de Serviços e Infraestrutura
  {
    slug: 'servicos-infraestrutura',
    name: 'Gerência de Serviços e Infraestrutura',
    subtitle: 'Gerência de Serviços e Infraestrutura',
    icon: '🛠️',
    groups: [
      {
        slug: 'gestao-bens-patrimonio',
        name: 'Gestão de Bens e Patrimônio',
        icon: '📦',
        description: 'Formulários e documentos para controle e transferência de bens e patrimônio.',
        docs: [
          { id: 'baixa-de-bens', title: 'Baixa de bens', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'transferencia-de-bens', title: 'Transferência de bens', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'transferencia-interna-bens', title: 'Transferência Interna de bens', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'movimentacao-de-bens', title: 'Movimentação de bens', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mapa-cotacao-precos', title: 'Mapa de cotação de preços', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mapa-cotacao-precos-spmc', title: 'Mapa de cotação de preços - SPMC', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'termo-responsabilidade-geral', title: 'Termo de responsabilidade geral', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
      {
        slug: 'gestao-frota-servicos',
        name: 'Gestão de Frota, Serviços e Infraestrutura',
        icon: '🚗',
        description: 'Formulários para solicitação de veículos, serviços e materiais.',
        docs: [
          { id: 'solicitacao-veiculo', title: 'Solicitação de veículo', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'controle-diario-veiculos', title: 'Controle diário dos veículos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'movimentacao-diaria-veiculos', title: 'Movimentação diária dos veículos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'requisicao-servicos', title: 'Requisição de serviços', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'requisicao-material', title: 'Requisição de material', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'formulario-chaveiro', title: 'Formulário para chaveiro', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'termo-resp-cessao-auditorio', title: 'Termo de responsabilidade de cessão do auditório', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },

    ],
  },

  // Institucional
  {
    slug: 'institucional',
    name: 'Institucional',
    subtitle: 'Institucional',
    icon: '🏛️',
    groups: [
      {
        slug: 'conselho-regional',
        name: 'Conselho Regional',
        icon: '📋',
        description: 'Documentos do Conselho Regional',
        docs: [
          { id: 'solicitacao-alteracao-cancelamento-documentos', title: 'Solicitação de Alteração / Cancelamento de Documentos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'lista-controle-registros-sistema', title: 'Lista de Controle de Registros do Sistema', url: 'https://example.com/documento', type: 'XLS' },
        ],
      },
    ],
  },

  // Gerência de Planejamento e Gestão
  {
    slug: 'planejamento-gestao',
    name: 'Gerência de Planejamento e Gestão',
    subtitle: 'Gerência de Planejamento e Gestão',
    icon: '📈',
    groups: [
      {
        slug: 'planejamento-estrategico',
        name: 'Planejamento Estratégico',
        icon: '🧭',
        description: 'Ferramentas e formulários para planejamento e gestão estratégica.',
        docs: [
          { id: 'form-avaliacao-estrategica', title: 'Formulário de Avaliação Estratégica', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'formulario-cenario', title: 'Formulário de Cenário', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'form-programacao-unidade', title: 'Formulário de programação da unidade', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'quadro-sintese-producao', title: 'Quadro síntese da produção', url: 'https://example.com/documento', type: 'XLS' },
          { id: 'quadro-educacao-profissional', title: 'Quadro de Educação Profissional', url: 'https://example.com/documento', type: 'XLS' },
          { id: 'quadro-acoes-extensivas', title: 'Quadro de ações extensivas', url: 'https://example.com/documento', type: 'XLS' },
          { id: 'relatorio-atividades', title: 'Relatório de atividades', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },

    ],
  },

  {
    slug: 'unidades-operacionais',
    name: 'Unidades Operacionais',
    subtitle: 'Unidades Operacionais',
    icon: '🏢',
    groups: [
      {
        slug: 'unidades-operacionais',
        name: 'Unidades Operacionais',
        icon: '🏢',
        description: 'Planilhas e documentos para unidades operacionais.',
        docs: [
          { id: 'planilha-formacao-preco', title: 'Planilha de formação de preço base de custo (interno)', url: 'https://example.com/documento', type: 'XLS' },
          { id: 'planilha-orcamentaria', title: 'Planilha orçamentária', url: 'https://example.com/documento', type: 'XLS' },
        ],
      },
    ],
  },

  // Manual da Central de Atendimento Senac - CAS
  {
    slug: 'central-atendimento-cas',
    name: 'Manual da Central de Atendimento - CAS',
    subtitle: 'Central de Atendimento Senac - CAS',
    icon: '☎️',
    groups: [
      {
        slug: 'cas-manuais-matriculas',
        name: 'Manuais & Matrículas',
        icon: '📘',
        description: 'Manuais, guias e todos os tipos de matrícula.',
        docs: [
          { id: 'manual-operacional-cas', title: 'Manual Operacional', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Manual_Operacional.pdf', type: 'PDF' },
          { id: 'guia-rapido-matriculas', title: 'Guia Rápido para Matrículas', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Guia_Rapido_para_Matriculas.pdf', type: 'PDF' },
          { id: 'matricula-psg', title: 'Matrícula PSG', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_PSG.png', type: 'LINK' },
          { id: 'matricula-aprendizagem', title: 'Matrícula Aprendizagem', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_Aprendizagem.png', type: 'LINK' },
          { id: 'matricula-comercial', title: 'Matrícula Comercial', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_Comercial.png', type: 'LINK' },
          { id: 'matricula-graduacao', title: 'Matrícula Curso de Graduação', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_curso_de_graduacao.png', type: 'LINK' },
          { id: 'matricula-idiomas', title: 'Matrícula de Idiomas', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_de_idiomas.png', type: 'LINK' },
          { id: 'matricula-receita-antecipada', title: 'Matrícula de Receita Antecipada e Matrícula em Contrato', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_de_Receita_antecipada_e_Matricula_em_contrato.png', type: 'LINK' },
          { id: 'matricula-recurso-dr', title: 'Matrícula Recurso DR', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_DR.png', type: 'LINK' },
          { id: 'matricula-gpc', title: 'Matrícula GPC', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_GPC.png', type: 'LINK' },
          { id: 'matricula-pessoa-juridica', title: 'Matrícula Pessoa Jurídica', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_Pessoa_juridica.png', type: 'LINK' },
          { id: 'matricula-dispensa-disciplina', title: 'Matrícula por dispensa de disciplina', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_por_dispensa_de_disciplina.png', type: 'LINK' },
          { id: 'matricula-recuperacao', title: 'Matrícula por recuperação', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_por_recuperacao.png', type: 'LINK' },
          { id: 'matricula-sebrae', title: 'Matrícula Sebrae', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matricula_Sebrae.png', type: 'LINK' },
          { id: 'matriculas-programas-projetos', title: 'Matrículas de programas e projetos', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Matriculas_de_programas_e_projetos.png', type: 'LINK' },
          { id: 'rematricula', title: 'Rematrícula', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Rematricula.png', type: 'LINK' },
          { id: 'relatorio-diario-matriculas', title: 'Relatório diário de matrículas', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
      {
        slug: 'cas-processos-operacoes',
        name: 'Processos & Operações',
        icon: '⚙️',
        description: 'Atendimento, telemarketing, solicitações e documentos de processo.',
        docs: [
          { id: 'atendimento-cliente-presencial', title: 'Atendimento ao cliente presencial', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Atendimento_ao_cliente_presencial.png', type: 'LINK' },
          { id: 'telemarketing-ativo', title: 'Telemarketing Ativo', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Telemarketing_ativo.png', type: 'LINK' },
          { id: 'telemarketing-receptivo', title: 'Telemarketing Receptivo', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Telemarketing_Receptivo.png', type: 'LINK' },
          { id: 'cursos-nao-programados-telemarketing', title: 'Cursos solicitados e não programados (Telemarketing)', url: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/CAS/Manual_da_Central_de_Atendimento/Cursos_nao_programados_telemarketing.png', type: 'LINK' },
          { id: 'solicitacao-curso-presencial', title: 'Solicitação de curso (Presencial)', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'dados-sobre-convenio-contrato', title: 'Dados sobre convênio / contrato', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'contrato-adesao', title: 'Contrato de adesão', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'boleto-pagamento', title: 'Boleto de pagamento', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
    ],
  },

  // Central de Oportunidades do Egresso
  {
    slug: 'central-oportunidades-egresso',
    name: 'Central de Oportunidades do Egresso',
    subtitle: 'Central de Oportunidades do Egresso',
    icon: '🎯',
    groups: [
      {
        slug: 'egresso-documentos',
        name: 'Egresso',
        icon: '🧾',
        description: 'Documentos e formulários para acompanhamento de egressos.',
        docs: [
          { id: 'ficha-cadastral-egresso', title: 'Ficha cadastral de egresso', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'encaminhamento-egresso-emprego', title: 'Encaminhamento de egresso para emprego', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'encaminhamento-egresso-prestacao-servico', title: 'Encaminhamento de egresso para prestação de serviço', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'encaminhamento-egresso-servico-extra', title: 'Encaminhamento de egresso para serviço extra', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'solicitacao-candidato-emprego', title: 'Solicitação de candidato ao emprego', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'relatorio-mensal-colocacao-egressos', title: 'Relatório mensal - colocação de egressos no mercado de trabalho', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
    ],
  },

  // Escritório de Inovação
  {
    slug: 'escritorio-inovacao',
    name: 'Escritório de Inovação',
    subtitle: 'Escritório de Inovação',
    icon: '💡',
    groups: [
      {
        slug: 'pop-e-fluxos',
        name: 'POPs e Fluxos',
        icon: '⚙️',
        description: 'Procedimentos operacionais padrão e fluxos de processos.',
        docs: [
          { id: 'pop-prestacao-contas', title: 'POP Prestação de Contas', url: 'https://intranet.pe.senac.br/dr/intranet/Utilitarios/escritorio_inovacao/PO.GF.03_PRESTACAO_DE_CONTAS.pdf', type: 'PDF' },
          { id: 'fluxo-prestacao-contas', title: 'FLUXO Prestação de Contas', url: 'https://intranet.pe.senac.br/dr/intranet/Utilitarios/escritorio_inovacao/PO.GF.03_PRESTACAO_DE_CONTAS_FLUXO.pdf', type: 'PDF' },
          { id: 'pop-movimentacao-patrimonial', title: 'POP Movimentação Patrimonial', url: 'https://intranet.pe.senac.br/dr/intranet/Utilitarios/escritorio_inovacao/PO.GPO.02_MOVIMENTACAO_PATRIMONIAL.pdf', type: 'PDF' },
          { id: 'fluxo-movimentacao-patrimonial', title: 'FLUXO Movimentação Patrimonial', url: 'https://intranet.pe.senac.br/dr/intranet/Utilitarios/escritorio_inovacao/PO.GPO.02_MOVIMENTACAO_PATRIMONIAL_FLUXO.pdf', type: 'PDF' },
        ],
      },
    ],
  },

  // DEP - Departamento de Educação Profissional
  {
    slug: 'dep',
    name: 'DEP - Manuais e Procedimentos',
    subtitle: 'DEP - Manuais e Procedimentos',
    icon: '📚',
    groups: [
      {
        slug: 'manuais-materiais',
        name: 'Manuais e Materiais',
        icon: '📖',
        description: 'Manuais de referência, recursos didáticos e materiais educacionais.',
        docs: [
          // Manuais de Referência - Profissionalizante
          { id: 'mr-barbeiro-2025', title: 'MR Barbeiro 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-cabeleireiro-2025', title: 'MR Cabeleireiro 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-depilador-2025', title: 'MR Depilador 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-design-cilios-2025', title: 'MR Design de Cílios 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-design-sobrancelha-2025', title: 'MR Design de Sobrancelha 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-embelezamento-unhas-2025', title: 'MR Embelezamento de Unhas 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-estetica-2025', title: 'MR Estética 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-maquiagem-2025', title: 'MR Maquiagem 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-massagem-2025', title: 'MR Massagem 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-massoterapia-2025', title: 'MR Massoterapia 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-micropigmentacao-sobrancelha-2025', title: 'MR Micropigmentação de Sobrancelha 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-podologia-2025', title: 'MR Podologia 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'mr-salao-empresa-2025', title: 'MR Salão Empresa 2025', url: 'https://example.com/documento', type: 'PDF' },
          // Manuais de Referência - Superior
          { id: 'mr-estetica-superior', title: 'MR Estética (Superior)', url: 'https://example.com/documento', type: 'PDF' },
          // Recursos Didáticos
          { id: 'manual-elaboracao-apostila', title: 'Breve Manual para Elaboração de Apostila', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'formulario-servicos-recursos-didaticos', title: 'Formulário de Serviços Recursos Didáticos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'modelo-solicitacao-livros-senac', title: 'Modelo de solicitação de livros Editora Senac', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'guia-bibliografico-documentos-senac', title: 'Guia Bibliográfico de Documentos Institucionais do Senac PE - PDF', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'manual-orientacao-trabalhos-academicos', title: 'Manual de Orientação de Trabalhos Acadêmicos Senac PE', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'modelo-documento-norteador', title: 'Modelo elaboração documento norteador', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
      {
        slug: 'procedimentos-orientacoes',
        name: 'Procedimentos e Orientações',
        icon: '⚙️',
        description: 'Manuais de procedimentos operacionais e orientações educacionais.',
        docs: [
          // Manuais de Procedimentos Operacionais
          { id: 'biblioteca', title: 'BIBLIOTECA', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'central-atendimento-senac', title: 'CENTRAL DE ATENDIMENTO SENAC', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'secretaria', title: 'SECRETARIA', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'manual-enfermeiro-2025', title: 'MANUAL DO ENFERMEIRO RESPONSÁVEL TÉCNICO - 2025', url: 'https://example.com/documento', type: 'PDF' },
          // Orientações
          { id: 'formasys', title: 'FormaSUS', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'coordenacao-pedagogica', title: 'Coordenação Pedagógica', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'administrativo-financeiro', title: 'Administrativo/Financeiro', url: 'https://example.com/documento', type: 'LINK' },
          // Sistema
          { id: 'acoes-extensivas-cadastro', title: 'Ações Extensivas - Cadastro', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'acoes-extensivas-listagem', title: 'Ações Extensivas - Listagem', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'cursos-cadastro', title: 'Cursos - Cadastro', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'cursos-listagem', title: 'Cursos - Listagem', url: 'https://example.com/documento', type: 'LINK' },
          { id: 'planos-de-cursos', title: 'Planos de Cursos', url: 'https://example.com/documento', type: 'LINK' },
        ],
      },
      {
        slug: 'regulacao-competicoes',
        name: 'Regulação e Competições',
        icon: '⚖️',
        description: 'Documentos de regulação institucional e orientações para competições.',
        docs: [
          // Regulação
          { id: 'regimento-escolar-2025', title: 'Regimento Escolar 2025', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'termo-advertencia', title: 'Termo de Advertência', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'termo-suspensao', title: 'Termo de Suspensão', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'plano-acompanhamento-ajuste-conduta', title: 'Plano de Acompanhamento - Ajuste de Conduta', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'diretrizes-psg', title: 'Diretrizes PSG', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'diretrizes-mps', title: 'Diretrizes MPS', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'diretrizes-educacao-profissional-tecnologica', title: 'Diretrizes Educação Profissional Tecnológica', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'diretrizes-dei-eventos-senac', title: 'Diretrizes DEI para eventos no SENAC PE_RD', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'regimento-interno', title: 'Regimento Interno', url: 'https://example.com/documento', type: 'PDF' },
          // Competições
          { id: 'competicoes-orientacoes-regulamento', title: 'Orientações e Regulamento de Competições', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'competicoes-etapas', title: 'Etapas de Competições', url: 'https://example.com/documento', type: 'LINK' },
        ],
      },
    ],
  },

  // GCF - Gerência de Contabilidade e Finanças
  {
    slug: 'gcf',
    name: 'GCF - Manuais e Procedimentos',
    subtitle: 'GCF - Gerência de Contabilidade e Finanças',
    icon: '💰',
    groups: [
      {
        slug: 'procedimentos-financeiros',
        name: 'Procedimentos Financeiros',
        icon: '📑',
        description: 'Ordens de serviço e procedimentos que normatizam atividades financeiras.',
        docs: [
          { id: 'os-010-2016-movimentacao-diaria-tesouraria', title: 'Nº 010.2016 - Movimentação Diária Tesouraria', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-011-2016-cobranca-inadimplencia', title: 'Nº 011.2016 - Cobrança de Inadimplência', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-011-2017-fluxo-cobranca', title: 'Nº 011.2017 - Fluxo de Execução das Rotinas de Cobrança', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-034-2019-taxas-faculdade', title: 'Nº 034.2019 - Valores das Taxas Faculdade', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-041-2017-taxas-senac', title: 'Nº 041.2017 - Valores das Taxas SENAC', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-012-2022-pagamento-cartoes', title: 'Nº 012/2022 - Pagamento com Cartões', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-013-2022-devolucao-taxa-matricula', title: 'Nº 013/2022 - Devolução Taxa de matrícula', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-020-2024-adiantamentos-especificos', title: 'Nº 020/2024 - Adiantamentos específicos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'os-042-2025-fundo-rotativo', title: 'Nº 042/2025 - Fundo Rotativo', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-169-2024-locacao-espaco', title: 'nº 169.2024 Locação de Espaço', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-148-2024-aluguel-cecon', title: 'nº 148.2024 - Aluguel CECON', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-232-1981-responsabilidades', title: 'nº 232.1981 - Responsabilidades, multas e infrações', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-191-2018-descontos-salao-lanchonete', title: 'nº 191.2018 - Descontos Salão e Lanchonete', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-035-2024-viagens-internacionais', title: 'nº 035/2024 - Viagens Internacionais', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-022-2021-desconto-estagiarios', title: 'nº 022-2021 Concessão de Descontos para Estagiários', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
      {
        slug: 'normativos-gerais',
        name: 'Normativos e Referências',
        icon: '⚖️',
        description: 'Resoluções, regulamentações e documentos de referência.',
        docs: [
          { id: 'port-0148-2021-cartoes-prepagos', title: 'nº 0148-2021 Cartões pré-pagos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-034-2024-viagens-nacionais', title: 'nº 034/2024 - Viagens Nacionais', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-0148-2022-descontos-negs-dividas', title: 'nº 0148/2022 - Descontos Negociações de dívidas', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-225-2025-concessao-descontos', title: 'nº 225/2025 - Concessão de descontos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-287-2025-cartoes-prepagos', title: 'nº 287/2025 - Cartões pré pagos', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'port-149-2025-diarias-conselho', title: 'nº 149/2025 Concessão de Diárias Reuniões do Conselho', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'res-011-2023', title: 'Resolução Nº 11 - 2023', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'res-034-2022', title: 'Resolução Nº 34 - 2022', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'res-017-2019', title: 'Resolução Nº 017 - 2019', url: 'https://example.com/documento', type: 'PDF' },
          { id: 'codeco-2025', title: 'Codeco 2025', url: 'https://example.com/documento', type: 'PDF' },
        ],
      },
    ],
  },
]
