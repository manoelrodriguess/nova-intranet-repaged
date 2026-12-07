-- Atualiza URLs dos tools existentes (somente quando url estiver vazia/NULL/#)

UPDATE tools
SET url = 'https://www3.pe.senac.br/RM/web/app/RH/PortalMeuRH/#/login'
WHERE title = 'Portal RH' AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://www6.pe.senac.br/beneficio/colaborador/'
WHERE title = 'Auxílio Creche' AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://www6.pe.senac.br/gestao_faculdade/app_Login/'
WHERE title = 'Gestão Faculdade Senac' AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://intranet.pe.senac.br/dr/intranet.net/glc/index.html'
WHERE title = 'GLC - Fluxos' AND (url IS NULL OR url = '' OR url = '#');

-- No layout aparece como GSID, mas o link é GSJD
UPDATE tools
SET url = 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/index.html'
WHERE title IN ('GSID - Fluxos e Normativos','GSJD - Fluxos e Normativos')
  AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://intranet.pe.senac.br/dr/sgps/'
WHERE title IN ('Gestão de Prestação de Serviço','Gestão de Prestação de Serviços')
  AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://intranet.pe.senac.br/dr/orcamento/'
WHERE title IN ('Planilha Formação de Preço','Planilha de Formação de Preço')
  AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://app1.pe.senac.br/spc/login'
WHERE title = 'Gestão de Inadimplentes' AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://www6.pe.senac.br/manuais-referencia/'
WHERE title IN ('DEP - Manuais de Referência','DEP - Manuais de Referencia')
  AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/MANUAL_CADASTRO_DE_USUARIO_EXTERNO.pdf'
WHERE title IN ('Manual do Usuário SEI','Manual do Usuario SEI')
  AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://www7.pe.senac.br/gestaocongresso/login'
WHERE title IN ('Gestão Congresso','Gestao Congresso')
  AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://csc.senac.br/index.php'
WHERE title IN ('GLPI','GLPI - DN')
  AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://www7.pe.senac.br/ambienteremoto/login'
WHERE title = 'Ambiente Remoto Rede Física' AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://www5.pe.senac.br/Termo-de-compromisso/src/View/login.php'
WHERE title = 'Termo Compromisso' AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/jessicaacioly_pe_senac_br/IQC1YbDF4YOIR7XAt77c32jaAVjj21UYxUM4oq_DGZWsvak?rtime=VbsHmmVf3kg'
WHERE title = 'Matrículas de PCD e Transtornos - 2025' AND (url IS NULL OR url = '' OR url = '#');

UPDATE tools
SET url = 'https://outlook.office365.com/book/AgendamentoPsicopedaggico@pe.senac.br/?ismsaljsauthenabled=true'
WHERE title = 'Agendamento Psicopedagógico' AND (url IS NULL OR url = '' OR url = '#');
