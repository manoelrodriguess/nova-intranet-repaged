-- Migration 013: Rename ramais.setor to ramais.unidade

-- Renomear coluna de setor para unidade
ALTER TABLE ramais CHANGE COLUMN setor unidade VARCHAR(150) NULL;

-- Verificar que a coluna foi renomeada
-- DESC ramais;
