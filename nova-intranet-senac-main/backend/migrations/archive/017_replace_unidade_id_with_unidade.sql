-- Migration 017: Substituir unidade_id por unidade (nome)
-- Remove coluna de ID e usa nome diretamente

-- ===== COLABORADORES =====
-- Adicionar coluna temporária com o nome da unidade
ALTER TABLE colaboradores 
ADD COLUMN unidade_temp VARCHAR(150) NULL;

-- Popular com nomes das unidades (se não já tiver)
UPDATE colaboradores c
LEFT JOIN unidades u ON c.unidade_id = u.id
SET c.unidade_temp = u.unidade
WHERE c.unidade_id IS NOT NULL AND c.unidade_temp IS NULL;

-- Se já tem unidade (de migrations anterior), usar como fallback
UPDATE colaboradores 
SET unidade_temp = unidade 
WHERE unidade IS NOT NULL AND unidade_temp IS NULL;

-- Remover Foreign Key constraint
ALTER TABLE colaboradores 
DROP FOREIGN KEY fk_colaboradores_unidade;

-- Dropar coluna unidade_id
ALTER TABLE colaboradores 
DROP COLUMN unidade_id;

-- Se coluna unidade não existe, renomear temp, senão descartar temp
ALTER TABLE colaboradores 
CHANGE COLUMN unidade_temp unidade VARCHAR(150) NULL;

-- ===== TOOLS =====
-- Adicionar coluna temporária com o nome da unidade
ALTER TABLE tools 
ADD COLUMN unidade_temp VARCHAR(150) NULL;

-- Popular com nomes das unidades
UPDATE tools t
LEFT JOIN unidades u ON t.unidade_id = u.id
SET t.unidade_temp = u.unidade
WHERE t.unidade_id IS NOT NULL AND t.unidade_temp IS NULL;

-- Se já tem unidade, usar como fallback
UPDATE tools 
SET unidade_temp = unidade 
WHERE unidade IS NOT NULL AND unidade_temp IS NULL;

-- Remover Foreign Key constraint
ALTER TABLE tools 
DROP FOREIGN KEY fk_tools_unidade;

-- Remover índices antigos
DROP INDEX idx_tools_unidade ON tools;

-- Dropar coluna unidade_id
ALTER TABLE tools 
DROP COLUMN unidade_id;

-- Se coluna unidade não existe, renomear temp, senão descartar temp
ALTER TABLE tools 
CHANGE COLUMN unidade_temp unidade VARCHAR(150) NULL;

-- Criar novo índice em unidade
ALTER TABLE tools 
ADD INDEX idx_tools_unidade (unidade);

-- ===== RAMAIS =====
-- Se ramais tem unidade_id, remover (é redundante com unidade)
ALTER TABLE ramais 
DROP FOREIGN KEY fk_ramais_unidade;

DROP INDEX idx_ramais_unidade_id ON ramais;

ALTER TABLE ramais 
DROP COLUMN unidade_id;

-- Garantir que existe índice em unidade
ALTER TABLE ramais 
ADD INDEX idx_ramais_unidade (unidade);
