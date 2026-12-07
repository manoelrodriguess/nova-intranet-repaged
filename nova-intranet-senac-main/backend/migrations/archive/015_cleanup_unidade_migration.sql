-- Cleanup e Fix para migração de unidade

-- ===== COLABORADORES =====
-- Se unidade_temp tem dados, usar para popular unidade
UPDATE colaboradores 
SET unidade = unidade_temp 
WHERE unidade_temp IS NOT NULL AND unidade IS NULL;

-- Remover coluna temporária
ALTER TABLE colaboradores 
DROP COLUMN unidade_temp;

-- ===== TOOLS =====
-- Adicionar coluna temporária com o nome da unidade
ALTER TABLE tools 
ADD COLUMN unidade_temp VARCHAR(150) NULL;

-- Popular a coluna temporária com os nomes das unidades
UPDATE tools t
LEFT JOIN unidades u ON t.unidade_id = u.id
SET t.unidade_temp = u.unidade
WHERE t.unidade_id IS NOT NULL;

-- Remover Foreign Key constraint
ALTER TABLE tools 
DROP FOREIGN KEY fk_tools_unidade;

-- Dropar a coluna antiga
ALTER TABLE tools 
DROP COLUMN unidade_id;

-- Remover índice antigo
DROP INDEX idx_tools_unidade ON tools;

-- Renomear a coluna temporária
ALTER TABLE tools 
CHANGE COLUMN unidade_temp unidade VARCHAR(150) NULL;

-- Criar novo índice
ALTER TABLE tools 
ADD INDEX idx_tools_unidade (unidade);

-- ===== RAMAIS =====
-- Remover coluna temporária
ALTER TABLE ramais 
DROP COLUMN unidade_temp;
