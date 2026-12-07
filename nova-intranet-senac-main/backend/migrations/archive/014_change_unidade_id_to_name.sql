-- Migration 014: Trocar unidade_id por unidade (nome) - VERSÃO SEGURA
-- Esta migração troca colunas unidade_id por unidade em colaboradores e tools
-- Armazenando o NOME da unidade em vez do ID

-- ===== FASE 1: COLABORADORES =====
-- Criar coluna nova
ALTER TABLE colaboradores ADD COLUMN unidade_new VARCHAR(150) NULL;

-- Popular com dados da tabela unidades
UPDATE colaboradores c
INNER JOIN unidades u ON c.unidade_id = u.id
SET c.unidade_new = u.unidade;

-- Remover constraint de FK
ALTER TABLE colaboradores DROP FOREIGN KEY fk_colaboradores_unidade;

-- Dropar coluna antiga
ALTER TABLE colaboradores DROP COLUMN unidade_id;

-- Renomear coluna nova
ALTER TABLE colaboradores CHANGE COLUMN unidade_new unidade VARCHAR(150) NULL;


-- ===== FASE 2: TOOLS =====
-- Criar coluna nova
ALTER TABLE tools ADD COLUMN unidade_new VARCHAR(150) NULL;

-- Popular com dados da tabela unidades
UPDATE tools t
INNER JOIN unidades u ON t.unidade_id = u.id
SET t.unidade_new = u.unidade;

-- Remover constraint de FK
ALTER TABLE tools DROP FOREIGN KEY fk_tools_unidade;

-- Remover índice antigo
DROP INDEX idx_tools_unidade ON tools;

-- Dropar coluna antiga
ALTER TABLE tools DROP COLUMN unidade_id;

-- Renomear coluna nova
ALTER TABLE tools CHANGE COLUMN unidade_new unidade VARCHAR(150) NULL;

-- Criar novo índice
ALTER TABLE tools ADD INDEX idx_tools_unidade (unidade);
