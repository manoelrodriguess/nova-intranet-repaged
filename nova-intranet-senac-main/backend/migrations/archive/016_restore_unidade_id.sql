-- Rollback: Restaurar unidade_id nas tabelas

-- ===== COLABORADORES =====
ALTER TABLE colaboradores 
ADD COLUMN unidade_id CHAR(26) NULL AFTER id;

-- Popular unidade_id a partir da tabela unidades usando o nome armazenado em unidade
UPDATE colaboradores c
SET c.unidade_id = (
  SELECT u.id FROM unidades u 
  WHERE u.unidade = c.unidade LIMIT 1
)
WHERE c.unidade IS NOT NULL AND c.unidade_id IS NULL;

-- ===== RAMAIS =====
-- Verificar se precisa de unidade_id também
ALTER TABLE ramais 
ADD COLUMN unidade_id CHAR(26) NULL AFTER id;

-- Popular unidade_id a partir da tabela unidades usando o nome armazenado em unidade
UPDATE ramais r
SET r.unidade_id = (
  SELECT u.id FROM unidades u 
  WHERE u.unidade = r.unidade LIMIT 1
)
WHERE r.unidade IS NOT NULL AND r.unidade_id IS NULL;

-- Adicionar Foreign Key constraint se não existir
ALTER TABLE ramais 
ADD CONSTRAINT fk_ramais_unidade FOREIGN KEY (unidade_id) REFERENCES unidades(id)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Adicionar índice
ALTER TABLE ramais 
ADD INDEX idx_ramais_unidade_id (unidade_id);
