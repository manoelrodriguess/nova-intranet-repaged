-- Migration 014: Alterar coluna unidade_id para armazenar nome da unidade em vez do ID
-- Nota: ramais já foi migrado em migration 013

-- ===== COLABORADORES =====
-- Adicionar coluna temporária com o nome da unidade
ALTER TABLE colaboradores 
ADD COLUMN unidade_temp VARCHAR(150) NULL;

-- Popular a coluna temporária com os nomes das unidades
UPDATE colaboradores c
LEFT JOIN unidades u ON c.unidade_id = u.id
SET c.unidade_temp = u.unidade
WHERE c.unidade_id IS NOT NULL;

-- Remover Foreign Key constraint
ALTER TABLE colaboradores 
DROP FOREIGN KEY fk_colaboradores_unidade;

-- Dropar a coluna antiga
ALTER TABLE colaboradores 
DROP COLUMN unidade_id;

-- Renomear a coluna temporária
ALTER TABLE colaboradores 
CHANGE COLUMN unidade_temp unidade VARCHAR(150) NULL;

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

-- Renomear a coluna temporária
ALTER TABLE tools 
CHANGE COLUMN unidade_temp unidade VARCHAR(150) NULL;

-- Remover índice antigo e criar novo
ALTER TABLE tools 
DROP INDEX idx_tools_unidade;

ALTER TABLE tools 
ADD INDEX idx_tools_unidade (unidade);
