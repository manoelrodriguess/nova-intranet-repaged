-- Remove tools que não existem na aba principal / estavam no lugar errado.
-- IMPORTANTE: remove favoritos antes para respeitar FK favorites.tool_id -> tools.id

SET @titles := 'Histórico Acadêmico,Relatório Desempenho Alunos,Diretoria de Educação Profissional,Gerencia de Pessoas e Cultura,Escritório de Inovação,Diretoria de Adm e Finanças,Gerencia de Licitação e Compras,Gerencia de Contabilidade e Finanças,Gerencia de Serviços e Infraestrutura,Conselho Regional,Gerencia de Planejamento e Gestão,Unidades Operacionais,Gerencia de Tecnologia da Informação,Documentação PDTI/CODETI,Relacionamento com Comunidade,Central de Atendimento Senac,Central de Oportunidades do Egresso';

-- Deleta favoritos vinculados aos tools removidos
DELETE f
FROM favorites f
JOIN tools t ON t.id = f.tool_id
WHERE t.title IN (
  'Histórico Acadêmico',
  'Relatório Desempenho Alunos',
  'Diretoria de Educação Profissional',
  'Gerencia de Pessoas e Cultura',
  'Gerência de Pessoas e Cultura',
  'Gerência de Pessoas e Cultura',
  'Gerência de Pessoas e Cultura',
  'Escritório de Inovação',
  'Diretoria de Adm e Finanças',
  'Diretoria de Adm e Financas',
  'Diretoria de Administração e Finanças',
  'Diretoria de Administracao e Financas',
  'Gerencia de Licitação e Compras',
  'Gerência de Licitação e Compras',
  'Gerencia de Contabilidade e Finanças',
  'Gerência de Contabilidade e Finanças',
  'Gerencia de Serviços e Infraestrutura',
  'Gerência de Serviços e Infraestrutura',
  'Conselho Regional',
  'Gerencia de Planejamento e Gestão',
  'Gerência de Planejamento e Gestão',
  'Unidades Operacionais',
  'Gerencia de Tecnologia da Informação',
  'Gerência de Tecnologia da Informação',
  'Documentação PDTI/CODETI',
  'Relacionamento com Comunidade',
  'Central de Atendimento Senac',
  'Central de Oportunidades do Egresso'
);

-- Deleta os tools
DELETE FROM tools
WHERE title IN (
  'Histórico Acadêmico',
  'Relatório Desempenho Alunos',
  'Diretoria de Educação Profissional',
  'Gerencia de Pessoas e Cultura',
  'Escritório de Inovação',
  'Diretoria de Adm e Finanças',
  'Diretoria de Adm e Financas',
  'Diretoria de Administração e Finanças',
  'Diretoria de Administracao e Financas',
  'Gerencia de Licitação e Compras',
  'Gerência de Licitação e Compras',
  'Gerencia de Contabilidade e Finanças',
  'Gerência de Contabilidade e Finanças',
  'Gerencia de Serviços e Infraestrutura',
  'Gerência de Serviços e Infraestrutura',
  'Conselho Regional',
  'Gerencia de Planejamento e Gestão',
  'Gerência de Planejamento e Gestão',
  'Unidades Operacionais',
  'Gerencia de Tecnologia da Informação',
  'Gerência de Tecnologia da Informação',
  'Documentação PDTI/CODETI',
  'Relacionamento com Comunidade',
  'Central de Atendimento Senac',
  'Central de Oportunidades do Egresso'
);

-- Corrige nome: Gerenciamento de Bots -> Gerenciamento de Bolsa
UPDATE tools
SET title = 'Gerenciamento de Bolsa'
WHERE title = 'Gerenciamento de Bots';
