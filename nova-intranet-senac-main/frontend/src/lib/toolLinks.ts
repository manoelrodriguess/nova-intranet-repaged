// Mapa de links para sistemas, usado como fallback quando o backend ainda não
// possui o campo URL preenchido (url === '#' ou vazio).
// Mantém o layout intacto e só influencia o comportamento de clique.

/**
 * Normaliza títulos para melhorar o casamento entre o texto do card e o link.
 * - remove acentos
 * - converte para lower-case
 * - remove pontuação (vira espaço)
 * - normaliza múltiplos espaços
 */
export function normalizeToolKey(input?: string) {
  return (input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, ' ') // pontuação vira espaço
    .replace(/\s+/g, ' ')
    .trim();
}

// Chaves precisam estar normalizadas (use normalizeToolKey no title).
export const TOOL_LINKS_BY_TITLE: Record<string, string> = {
      [normalizeToolKey('Matrículas Jovem Aprendiz')]: 'https://www6.pe.senac.br/aprendizagem/login.php',
    [normalizeToolKey('Ramais')]: 'https://intranet.pe.senac.br/dr/intranet.net/ramais',
    [normalizeToolKey('SENAC MAIS.')]: 'https://intranet.pe.senac.br/dr/intranet.net/documentos/gercom/senac_mais_faq.pdf',
  [normalizeToolKey('Abrir Chamado')]: 'https://app1.pe.senac.br/taskmanager/login',
  [normalizeToolKey('GLC - Fluxos')]: 'https://intranet.pe.senac.br/dr/intranet.net/glc/index.html',
  [normalizeToolKey('WebMail')]: 'https://outlook.office.com/mail/',
  [normalizeToolKey('Portal RH')]: 'https://www3.pe.senac.br/RM/web/app/RH/PortalMeuRH/#/login',
  [normalizeToolKey('SIG')]: 'https://cloud.plataforma.senac.br/#/login?returnUrl=%2F',
  [normalizeToolKey('MxM - WebManager')]: 'https://pewebmanager.mxm.senac.br/principal/dashboard',
  [normalizeToolKey('Auxílio Creche')]: 'https://www6.pe.senac.br/beneficio/colaborador/',
  [normalizeToolKey('DEP - Manuais de Referência')]: 'https://www6.pe.senac.br/manuais-referencia/',
  [normalizeToolKey('GLPI')]: 'https://csc.senac.br/index.php',
  [normalizeToolKey('GLPI - DN')]: 'https://csc.senac.br/index.php',
  [normalizeToolKey('SEI')]: 'https://seisenac.df.senac.br/sip/login.php?sigla_orgao_sistema=Senac-DF&sigla_sistema=SEI&infra_url=L3NlaS8=',
  [normalizeToolKey('Manual do Usuário SEI')]: 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/MANUAL_CADASTRO_DE_USUARIO_EXTERNO.pdf',
  // No banco aparece como GSID, mas o link é GSJD.
  [normalizeToolKey('GSID - Fluxos e Normativos')]: 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/index.html',
  [normalizeToolKey('GSJD - Fluxos e Normativos')]: 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/index.html',
  [normalizeToolKey('Controle de Pagamento')]: 'https://app1.pe.senac.br/pagamento/login',
  [normalizeToolKey('Planilha Formação de Preço')]: 'https://intranet.pe.senac.br/dr/orcamento/',
  [normalizeToolKey('Planilha de Formação de Preço')]: 'https://intranet.pe.senac.br/dr/orcamento/',
  [normalizeToolKey('Gestão Faculdade Senac')]: 'https://www6.pe.senac.br/gestao_faculdade/app_Login/',
  [normalizeToolKey('Gestão de Prestação de Serviço')]: 'https://intranet.pe.senac.br/dr/sgps/',
  [normalizeToolKey('Gestão de Prestação de Serviços')]: 'https://intranet.pe.senac.br/dr/sgps/',
  [normalizeToolKey('Assinamos')]: 'https://senac.assinamos.com.br/app/login',
  [normalizeToolKey('Agenda UIP')]: 'https://www6.pe.senac.br/agenda/login.php',
  [normalizeToolKey('Eventos')]: 'https://www6.pe.senac.br/evento/login.php',
  // Atualizações/adições feitas a partir da lista fornecida pelo usuário
  [normalizeToolKey('Eventos')]: 'https://intranet.pe.senac.br/dr/agendaeventos/eventossenac.html',
  [normalizeToolKey('Nº 02/2024 - Contratações de Ações do SEBRAE')]: 'https://intranet.pe.senac.br/dr/intranet.net/documentos/glcc/PARECER_REFERENCIAL_N_02.2024_SEBRAE_(CT_112.2022_e_CT_33.2024).pdf',
  // GDI
  [normalizeToolKey('Plano Ação 2021')]: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GPG/',
  [normalizeToolKey('CODEPE 2024')]: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GPG/Codepe_2024.pdf',
  [normalizeToolKey('Estrutura orçamentária 2024')]: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GPG/Estrutura_Orcamentaria_2024.pdf',
  [normalizeToolKey('Estrutura orçamentária 2025')]: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GPG/Estrutura_Orcamentaria_2025.pdf',
  [normalizeToolKey('PAAR 2022')]: 'https://intranet.pe.senac.br/dr/intranet/utilitarios/manual%20de%20procedimentos/anexos/GPG/PAAR_2022.pdf',
  [normalizeToolKey('Dashboard Produção')]: 'https://app.powerbi.com/view?r=eyJrIjoiY2JmMGYxNzctZjc2OC00ZDIwLWIxNzctMTM0MDBiMWZlYjRiIiwidCI6IjRhMjJmMTE2LTUxY2UtNGZlMy1hZWFhLTljNDYxNDNkMDg4YiJ9&pageName=ReportSection',
  [normalizeToolKey('Dashboard PAAR2022')]: 'https://app.powerbi.com/view?r=eyJrIjoiNzcxMTlkNmQtNmUyYy00MzljLWEwZGUtNzk4YTg4YWY3ZjYxIiwidCI6IjRhMjJmMTE2LTUxY2UtNGZlMy1hZWFhLTljNDYxNDNkMDg4YiJ9',
  [normalizeToolKey('Dashboard PAAR 2023 Orçamento inicial e Retificado')]: 'https://app.powerbi.com/view?r=eyJrIjoiMGM2MDk4NzctMWFjNC00YmMyLWI2NTQtYjY2YzM0ZWM3NmRlIiwidCI6IjRhMjJmMTE2LTUxY2UtNGZlMy1hZWFhLTljNDYxNDNkMDg4YiJ9',
  [normalizeToolKey('Dashboard Resultado2021')]: 'https://app.powerbi.com/view?r=eyJrIjoiZGU3NjhhZjMtNGFiNS00MDFmLWFkMmUtZTMxNjA2ZTQ5ZjA0IiwidCI6IjRhMjJmMTE2LTUxY2UtNGZlMy1hZWFhLTljNDYxNDNkMDg4YiJ9&pageName=ReportSection8520572eb94539cdb741',
  // DEP - Manuais e Procedimentos
  [normalizeToolKey('MR Barbeiro 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/Ef6GPo4zyk9NmfVn1O_tbUwBUoSNJyYoaZh3VX8wtZF30w?e=EjrjfC',
  [normalizeToolKey('MR Cabeleireiro 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EU5yabShwehFkN3vK4Q292IBYoJwtDrKQdLzMD80f_fREQ?e=iuiq3b',
  [normalizeToolKey('MR Depilador 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EThySYsv0xxJtLvrwEskTpUBda6R1FFuc3C1zYvlwZ8CPQ?e=133ycu',
  [normalizeToolKey('MR Design de Cílios 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EcFakaU0pQxPsrgrJ1x_xnEBsDQCh0BpLT00zgqnHpKl8g?e=t0FrJw',
  [normalizeToolKey('MR Design de Sobrancelha 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EVPfYlDdSi5Ljbqc-6IBXB8Bgy0PKkA46P9SwtD1-NQCEw?e=VXeAfn',
  [normalizeToolKey('MR Embelezamento de Unhas 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EavyKYihGuhPoSiA5zYcBCIBT_CQkDKQnk0Xzq6o9nN0cg?e=0thLnp',
  [normalizeToolKey('MR Estética 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EbHX8JEecvBGoHYFcGiYWGwBpsH7KtTmEpM8fi7cEeaVsg?e=9A407A',
  [normalizeToolKey('MR Maquiagem 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/ETRMXT42SN9LuaUr0K1O5OkB3pwTNjX7WtDGizmgVstVHA?e=Ielnwq',
  [normalizeToolKey('MR Massagem 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EY5ozgd_lXNCs4-LIOFcX7gBC3iUJCkMNzlseX-sGvH4dA?e=gStSfX',
  [normalizeToolKey('MR Massoterapia 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EWgT-3664fZGgwbOzLbesDcBKGPy_NN9upH6inrC7qIUsA?e=KvbPF3',
  [normalizeToolKey('MR Micropigmentação de Sobrancelha 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EcLtgqR6FTdNjoy3_s0UlCYB10FKuGf0vL2pgLHZBn5pBA?e=Uzoqvw',
  [normalizeToolKey('MR Podologia 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/EUgB39OrmOJPu-KDR7wBD-YBn8JwFkNpyQ3AujfLo_YCKA?e=N3ecYx',
  [normalizeToolKey('MR Salão Empresa 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/diegoalisson_pe_senac_br/Ef8E-FRYGtZFg-eX-8qb4m0BWotjw9mRJoghMQAwnbt-mQ?e=eYmibC',
  [normalizeToolKey('MANUAL DO ENFERMEIRO RESPONSÁVEL TÉCNICO - 2025')]: 'https://intranet.pe.senac.br/dr/dep/Manual_do_Enfermeiro_Responsavel_Tecnico2025.pdf',
  [normalizeToolKey('Formasus')]: 'https://intranet.pe.senac.br/dr/dep/orientacoes/OrientacoesFormaSUS.pdf',
  [normalizeToolKey('Breve Manual para Elaboração de Apostila')]: 'https://intranet.pe.senac.br/dr/dep/recursos_didaticos/Breve_Manual_para_Elaboracao_da_Apostila.pdf',
  [normalizeToolKey('Guia Bibliográfico de Documentos Institucionais do Senac PE - PDF')]: 'https://intranet.pe.senac.br/dr/dep/recursos_didaticos/1/0e8bea0b-b4b1-4048-841e-236fed288ab1.pdf',
  [normalizeToolKey('Manual de Orientação de Trabalhos Acadêmicos Senac PE')]: 'https://intranet.pe.senac.br/dr/dep/recursos_didaticos/1/a64b9d0e-d018-4eed-8dc5-99b2664dda9d.pdf',
  [normalizeToolKey('Modelo elaboração documento norteador')]: 'https://intranet.pe.senac.br/dr/dep/recursos_didaticos/1/414dfa70-bae0-42e2-a57d-511fe366caf9.pdf',
  [normalizeToolKey('Regimento Escolar 2025')]: 'https://intranet.pe.senac.br/dr/dep/regulacao/Regimento_Escolar_2025.pdf',
  [normalizeToolKey('Diretrizes PSG')]: 'https://intranet.pe.senac.br/dr/dep/regulacao/diretrizes_psg.pdf',
  [normalizeToolKey('Diretrizes MPS')]: 'https://intranet.pe.senac.br/dr/dep/regulacao/diretrizes_mps.pdf',
  [normalizeToolKey('Diretrizes Educação Profissional Tecnológica')]: 'https://intranet.pe.senac.br/dr/dep/regulacao/diretrizes_educacao_profissional.pdf',
  [normalizeToolKey('Diretrizes DEI para eventos no SENAC PE_RD')]: 'https://intranet.pe.senac.br/dr/dep/regulacao/diretrizes_dei_para_eventos_no_senac_pe_rd.pdf',
  [normalizeToolKey('Regimento Interno')]: 'https://intranet.pe.senac.br/dr/dep/regulacao/regimento_interno.pdf',
  // GTI
  [normalizeToolKey('Diagrama Conexões dos Prédios e Fibras Ópticas')]: 'https://intranet.pe.senac.br/dr/intranet.net/CPD/diagramas/Pr%c3%a9dios%20e%20Fibras%20%c3%b3pticas.pdf',
  // FACULDADE
  [normalizeToolKey('Agendamento Eventos Faculdade')]: 'https://intranet.pe.senac.br/dr/agendamento_fac/Agenda%20de%20Eventos%20Senac.html',
  // GCF - Ordens, Portarias, Resoluções e Documentos
  [normalizeToolKey('Nº 010.2016 - Movimentação Diária Tesouraria')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Ordem%20de%20Servico/ORDEM%20DE%20SERVI%C3%87O%20N%C2%BA%20010.2016%20-%20REPOSI%C3%87%C3%83O%20TESOURARIA.pdf',
  [normalizeToolKey('Nº 011.2016 - Cobrança de Inadimplência')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Ordem%20de%20Servico/ORDEM%20DE%20SERVI%C3%87O%20N%C2%BA%20011.2017%20-%20COBRAN%C3%87A.pdf',
  [normalizeToolKey('Nº 011.2017 - Fluxo de Execução das Rotinas de Cobrança')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Ordem%20de%20Servico/OS_11%20FLUXO%20DE%20EXECU%C3%87%C3%83O%20DAS%20ROTINAS%20DE%20COBRAN%C3%87A.pdf',
  [normalizeToolKey('Nº 034.2019 - Valores das Taxas Faculdade')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Ordem%20de%20Servico/ORDEM%20DE%20SERVI%C3%87O%20N%C2%BA%20034.2019%20-%20NOVOS%20VALORES%20DAS%20TAXAS%20DA%20FACULDADE.pdf',
  [normalizeToolKey('Nº 041.2017 - Valores das Taxas SENAC')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Ordem%20de%20Servico/ORDEM%20DE%20SERVI%C3%87O%20N%C2%BA%20041.2017%20-%20NOVOS%20VALORES%20DAS%20TAXAS%20DE%20SERVI%C3%87O%20SENAC.pdf',
  [normalizeToolKey('Nº 012/2022 - Pagamento com Cartões')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Ordem_de_Servico_n_012-2022-PagamentoCartao(part1)-assinado.pdf',
  [normalizeToolKey('Nº 013/2022 - Devolução Taxa de matrícula')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Ordem_de_Servico_n_013-2022-DevolucaoTaxa(part1)-assinado.pdf',
  [normalizeToolKey('Nº 020/2024 - Adiantamentos específicos')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/20-2024.pdf',
  [normalizeToolKey('Nº 042/2025 - Fundo Rotativo')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/366f9f74df435259f5f4fa7b87d2e967cd85df638e89467d8ef5b60dedfd.pdf',
  // Portarias
  [normalizeToolKey('nº 169.2024 Locação de Espaço')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/Portaria_169-2024_Locacao_Espacos.pdf',
  [normalizeToolKey('nº 148.2024 - Aluguel CECON')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/portaria-148-2019-CECON.pdf',
  [normalizeToolKey('nº 232.1981 - Responsabilidades, multas e infrações')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/PORTARIA%20N%20232-1981%20-%20RESPONSABILIDADES%20MULTAS%20E%20INFRACOES.pdf',
  [normalizeToolKey('nº 191.2018 - Descontos Salão e Lanchonete')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/Portaria%20n%c2%ba%20191-2018%20Descontos%20Sal%c3%a3o%20e%20Lanchonete.pdf',
  [normalizeToolKey('nº 035/2024 - Viagens Internacionais')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/Portaria_n_035_2024_Diarias_Internacionais.pdf',
  [normalizeToolKey('nº 022-2021 Concessão de Descontos para Estagiários')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/Portaria_n_022_2021_DescontoEmpresaEscola_Estagiarios.pdf',
  [normalizeToolKey('nº 0148-2021 Cartões pré-pagos')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/PORTARIA%2001482021%20cartoes%20pre%20pagos.pdf',
  [normalizeToolKey('nº 034/2024 - Viagens Nacionais')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/Portaria_n_034_2024_Diarias_Viagens_Nacionais.pdf',
  [normalizeToolKey('nº 0148/2022 - Descontos Negociações de dívidas')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/Portaria_n_148_2022_Negociacao_historico_de_assinaturas.pdf',
  [normalizeToolKey('nº 225/2025 - Concessão de descontos')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/Portaria_n_225-2025.pdf',
  [normalizeToolKey('nº 287/2025 - Cartões pré pagos')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/portaria_n_287_DE_2025_cartoes_pre_pagos.pdf',
  [normalizeToolKey('nº 149/2025 Concessão de Diárias Reuniões do Conselho')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Portarias/PORTARIA_149_2025_CONCESSAO_DE_DIARIAS_REUNIOES_DO_CONSELHO.pdf',
  // Resoluções
  [normalizeToolKey('Resolução Nº 11 - 2023')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Resolucao11-2023ConvenioeAcordos-Compliance(part%201).pdf',
  [normalizeToolKey('Resolução Nº 34 - 2022')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/RESOLUCAO034-2022(part1).pdf',
  [normalizeToolKey('Resolução Nº 017 - 2019')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/Resolucao_017_2019_Concessao_diaria_PR_e_CR_Senac_002.pdf',
  // Documentos GCF
  [normalizeToolKey('Codeco 2025')]: 'https://intranet.pe.senac.br/dr/intranet.net/GF/Arquivos/codeco_2025.pdf',
  // Idiomas / Outros
  [normalizeToolKey('Agendamento de Eventos UIS')]: 'https://intranet.pe.senac.br/dr/agendamento_uis/Agenda%20de%20Eventos%20Senac.html',
  [normalizeToolKey('Agendar reforco e reposicao gramatical')]: 'https://intranet.pe.senac.br/dr/agendamento_uis/Agenda_Reposicao.html',
  [normalizeToolKey('Consultar CEP')]: 'https://intranet.pe.senac.br/dr/temp/cep.html',
  [normalizeToolKey('Produção')]: 'https://intranet.pe.senac.br/dr/producao/relatorios.aspx',
  [normalizeToolKey('Relatório Arquivos de Retorno')]: 'https://intranet.pe.senac.br/dr/intranet.net/outros/RelatorioArquivosretorno.aspx',
  [normalizeToolKey('Mapa de Salas')]: 'https://intranet.pe.senac.br/dr/mapadesalas/',
  // Correções: itens da sidebar que usavam rótulos diferentes (FAQ / Coordenação de Contratos)
  [normalizeToolKey('FAQ')]: 'https://intranet.pe.senac.br/dr/intranet.net/documentos/gercom/senac_mais_faq.pdf',
  [normalizeToolKey('Coordenação de Contratos')]: 'https://intranet.pe.senac.br/dr/intranet.net/GLCC/Uniformes_Catalogo_Senac_PE_2024.pdf',
  [normalizeToolKey('Acompanhamento Vestibular')]: 'https://www6.pe.senac.br/evento/dashboard-vestibular2025.php',
  [normalizeToolKey('Licitação')]: 'https://www6.pe.senac.br/licitacao/login.php',
  [normalizeToolKey('Contratação de Instrutores')]: 'https://www7.pe.senac.br/contratoinstrutor/login',
  [normalizeToolKey('Minha Agenda UIP')]: 'https://www6.pe.senac.br/minhaagenda/login.php',
  [normalizeToolKey('CRM')]: 'https://intranet.pe.senac.br/dr/crm/',
  [normalizeToolKey('Acompanhamento do Aluno')]: 'https://www6.pe.senac.br/feedback/login.php',
  [normalizeToolKey('Gestão Congresso')]: 'https://www7.pe.senac.br/gestaocongresso/login',
  [normalizeToolKey('Dashboard Corporativo')]: 'https://senacpernambuco.sharepoint.com/sites/ComunicandoTIC',
  [normalizeToolKey('Produção Faculdade')]: 'https://www7.pe.senac.br/producaofaculdade/login',
  [normalizeToolKey('Ambiente Remoto Rede Física')]: 'https://www7.pe.senac.br/ambienteremoto/login',
  [normalizeToolKey('Termo Compromisso')]: 'https://www5.pe.senac.br/Termo-de-compromisso/src/View/login.php',
  [normalizeToolKey('Portal GTI')]: 'https://senacpernambuco.sharepoint.com/sites/GTIComunica/_layouts/15/AccessDenied.aspx?Source=https%3A%2F%2Fsenacpernambuco%2Esharepoint%2Ecom%2Fsites%2FGTIComunica&correlation=80d3f1a1%2D30d5%2Db000%2D89bf%2D39c74510076a&Type=web&SiteId=07f4e1ad%2D8dfa%2D4651%2D9946%2D33444925d866',
  [normalizeToolKey('Gestão de Inadimplentes')]: 'https://app1.pe.senac.br/spc/login',
  [normalizeToolKey('Serviços Gerais')]: 'https://app1.pe.senac.br/servicosgerais/login',
  [normalizeToolKey('Uso de Imagem')]: 'https://www7.pe.senac.br/usoimagem/login',
  [normalizeToolKey('Matrículas de PCD e Transtornos - 2025')]: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/jessicaacioly_pe_senac_br/IQC1YbDF4YOIR7XAt77c32jaAVjj21UYxUM4oq_DGZWsvak?rtime=VbsHmmVf3kg',
  [normalizeToolKey('Agendamento Psicopedagógico')]: 'https://outlook.office365.com/book/AgendamentoPsicopedaggico@pe.senac.br/?ismsaljsauthenabled=true',
};

export function resolveToolUrl(title: string, url?: string) {
  const raw = (url || '').trim();
  if (raw && raw !== '#') return raw;

  const key = normalizeToolKey(title);
  return TOOL_LINKS_BY_TITLE[key] || '#';
}
