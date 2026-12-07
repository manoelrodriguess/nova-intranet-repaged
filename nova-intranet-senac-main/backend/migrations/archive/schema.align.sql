-- schema.align.sql
-- Alinha o banco atual ao schema esperado pelo backend e ao diagrama.
-- Execute no banco correto, por exemplo:
--   USE intranet;
--   SOURCE c:/Users/manoelrodrigues/Downloads/Intranet_Layout_ajustado_source_only/backend/schema.align.sql;

SET FOREIGN_KEY_CHECKS = 0;

-- Cria tabelas faltantes com o esquema desejado.
CREATE TABLE IF NOT EXISTS unidades (
  id CHAR(26) PRIMARY KEY,
  unidade VARCHAR(150),
  sigla VARCHAR(30),
  email VARCHAR(190),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id CHAR(26) PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  icon VARCHAR(80) NULL,
  color VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS colaboradores (
  id CHAR(26) PRIMARY KEY,
  chapa VARCHAR(50) UNIQUE NULL,
  unidade_id CHAR(26) NULL,
  cpf VARCHAR(14) NULL,
  nome VARCHAR(190) NULL,
  cargo VARCHAR(255) NULL,
  sexo VARCHAR(20) NULL,
  senha VARCHAR(255) NULL,
  dataNascimento DATE NULL,
  email VARCHAR(190) UNIQUE NULL,
  escolaridade VARCHAR(120) NULL,
  fone VARCHAR(30) NULL,
  situacao VARCHAR(40) NULL,
  role ENUM('ADMIN','EDITOR','USER') NOT NULL DEFAULT 'USER',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tools (
  id CHAR(26) PRIMARY KEY,
  title VARCHAR(190) NOT NULL,
  description TEXT NULL,
  type ENUM('LINK','DOCUMENT','PHONE') NOT NULL,
  doc_type ENUM('PDF','DOC','XLS','LINK') NULL,
  icon_emoji VARCHAR(32) NULL,
  color VARCHAR(80) NULL,
  tags_json JSON NULL,
  unidade_id CHAR(26) NULL,
  unidade_temp VARCHAR(150) NULL,
  unidade VARCHAR(150) NULL,
  category_id CHAR(26) NULL,
  url TEXT NULL,
  sort_order INT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS documents (
  id CHAR(26) PRIMARY KEY,
  tool_id CHAR(26) NOT NULL,
  title VARCHAR(190) NOT NULL,
  description TEXT NULL,
  doc_type ENUM('PDF','DOC','XLS','LINK') NULL,
  file_url TEXT NULL,
  file_name VARCHAR(255) NULL,
  mime_type VARCHAR(120) NULL,
  size_bytes INT NULL,
  sort_order INT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ramais (
  id CHAR(26) PRIMARY KEY,
  unidade_id CHAR(26) NULL,
  setor VARCHAR(150) NULL,
  colaborador VARCHAR(190) NULL,
  ramalInterno VARCHAR(30) NULL,
  ramalExterno VARCHAR(30) NULL,
  tool_id CHAR(26) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS favorites (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NOT NULL,
  tool_id CHAR(26) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS access_logs (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NULL,
  tool_id CHAR(26) NOT NULL,
  action VARCHAR(30) NOT NULL DEFAULT 'click',
  ip VARCHAR(45) NULL,
  user_agent TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(26) PRIMARY KEY,
  title VARCHAR(190) NOT NULL,
  body TEXT NULL,
  type VARCHAR(40) NULL,
  icon VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS events (
  id CHAR(26) PRIMARY KEY,
  title VARCHAR(190) NULL,
  description TEXT NULL,
  start DATE NULL,
  end DATE NULL,
  all_day TINYINT(1) NOT NULL DEFAULT 1,
  category VARCHAR(120) NULL,
  situacao ENUM('agendado', 'concluído', 'cancelado') NOT NULL DEFAULT 'agendado',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(26) PRIMARY KEY,
  user_id VARCHAR(26) NULL,
  action VARCHAR(50) NOT NULL,
  entity VARCHAR(50) NOT NULL,
  entity_id VARCHAR(26) NULL,
  meta JSON NULL,
  module VARCHAR(100) NULL,
  action_type ENUM('CREATE','READ','UPDATE','DELETE') NOT NULL DEFAULT 'READ',
  target_field VARCHAR(100) NULL,
  before_value TEXT NULL,
  after_value TEXT NULL,
  ip VARCHAR(45) NULL,
  origin VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Limpa colunas antigas e migra dados.
-- Rename ou drop de colunas antigas em colaboradores
SET @sql = '';
SELECT CONCAT('ALTER TABLE colaboradores DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'colaboradores' AND COLUMN_NAME = 'name' LIMIT 1;
IF @sql != '' THEN SET @sql = CONCAT('ALTER TABLE colaboradores DROP COLUMN name;'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

SELECT CONCAT('ALTER TABLE colaboradores DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'colaboradores' AND COLUMN_NAME = 'password_hash' LIMIT 1;
IF @sql != '' THEN SET @sql = 'ALTER TABLE colaboradores DROP COLUMN password_hash;'; PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

SELECT CONCAT('ALTER TABLE colaboradores DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'colaboradores' AND COLUMN_NAME = 'sector_id' LIMIT 1;
IF @sql != '' THEN SET @sql = 'ALTER TABLE colaboradores DROP COLUMN sector_id;'; PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

-- Adiciona colunas faltantes em colaboradores
ALTER TABLE colaboradores
  ADD COLUMN IF NOT EXISTS unidade_id CHAR(26) NULL AFTER chapa,
  ADD COLUMN IF NOT EXISTS cpf VARCHAR(14) NULL AFTER unidade_id,
  ADD COLUMN IF NOT EXISTS nome VARCHAR(190) NULL AFTER cpf,
  ADD COLUMN IF NOT EXISTS cargo VARCHAR(255) NULL AFTER nome,
  ADD COLUMN IF NOT EXISTS sexo VARCHAR(20) NULL AFTER cargo,
  ADD COLUMN IF NOT EXISTS senha VARCHAR(255) NULL AFTER sexo,
  ADD COLUMN IF NOT EXISTS dataNascimento DATE NULL AFTER senha,
  ADD COLUMN IF NOT EXISTS escolaridade VARCHAR(120) NULL AFTER email,
  ADD COLUMN IF NOT EXISTS fone VARCHAR(30) NULL AFTER escolaridade,
  ADD COLUMN IF NOT EXISTS situacao VARCHAR(40) NULL AFTER fone;

-- Adiciona coluna em unidades
ALTER TABLE unidades
  ADD COLUMN IF NOT EXISTS unidade VARCHAR(150) NULL AFTER id,
  ADD COLUMN IF NOT EXISTS sigla VARCHAR(30) NULL AFTER unidade,
  ADD COLUMN IF NOT EXISTS email VARCHAR(190) NULL AFTER sigla;

-- Limpa colunas antigas em tools
SET @sql = '';
SELECT CONCAT('ALTER TABLE tools DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tools' AND COLUMN_NAME = 'sector_id' LIMIT 1;
IF @sql != '' THEN SET @sql = 'ALTER TABLE tools DROP COLUMN sector_id;'; PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

-- Adiciona coluna unidade_id em tools se necessário
ALTER TABLE tools
  ADD COLUMN IF NOT EXISTS unidade_id CHAR(26) NULL,
  ADD COLUMN IF NOT EXISTS unidade_temp VARCHAR(150) NULL,
  ADD COLUMN IF NOT EXISTS unidade VARCHAR(150) NULL,
  ADD COLUMN IF NOT EXISTS sort_order INT NULL;

-- Limpa colunas antigas em ramais
SET @sql = '';
SELECT CONCAT('ALTER TABLE ramais DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ramais' AND COLUMN_NAME = 'person' LIMIT 1;
IF @sql != '' THEN SET @sql = 'ALTER TABLE ramais DROP COLUMN person;'; PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

SELECT CONCAT('ALTER TABLE ramais DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ramais' AND COLUMN_NAME = 'department' LIMIT 1;
IF @sql != '' THEN SET @sql = 'ALTER TABLE ramais DROP COLUMN department;'; PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

SELECT CONCAT('ALTER TABLE ramais DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ramais' AND COLUMN_NAME = 'extension' LIMIT 1;
IF @sql != '' THEN SET @sql = 'ALTER TABLE ramais DROP COLUMN extension;'; PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

SELECT CONCAT('ALTER TABLE ramais DROP COLUMN ', COLUMN_NAME, ';') INTO @sql
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ramais' AND COLUMN_NAME = 'phone' LIMIT 1;
IF @sql != '' THEN SET @sql = 'ALTER TABLE ramais DROP COLUMN phone;'; PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt; END IF;

-- Adiciona colunas necessárias em ramais
ALTER TABLE ramais
  ADD COLUMN IF NOT EXISTS unidade_id CHAR(26) NULL AFTER id,
  ADD COLUMN IF NOT EXISTS setor VARCHAR(150) NULL AFTER unidade_id,
  ADD COLUMN IF NOT EXISTS colaborador VARCHAR(190) NULL AFTER setor,
  ADD COLUMN IF NOT EXISTS ramalInterno VARCHAR(30) NULL AFTER colaborador,
  ADD COLUMN IF NOT EXISTS ramalExterno VARCHAR(30) NULL AFTER ramalInterno;

ALTER TABLE favorites
  ADD COLUMN IF NOT EXISTS created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE access_logs
  ADD COLUMN IF NOT EXISTS user_agent TEXT NULL;

ALTER TABLE refresh_tokens
  ADD COLUMN IF NOT EXISTS revoked_at DATETIME NULL;

ALTER TABLE audit_logs
  ADD COLUMN IF NOT EXISTS meta JSON NULL;

-- Documents agora guarda os dados do documento e aponta para o card/ferramenta pai em tools.
ALTER TABLE documents
  ADD COLUMN IF NOT EXISTS title VARCHAR(190) NULL AFTER tool_id,
  ADD COLUMN IF NOT EXISTS description TEXT NULL AFTER title,
  ADD COLUMN IF NOT EXISTS doc_type ENUM('PDF','DOC','XLS','LINK') NULL AFTER description,
  ADD COLUMN IF NOT EXISTS sort_order INT NULL AFTER size_bytes,
  ADD COLUMN IF NOT EXISTS is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER sort_order;

UPDATE documents d
JOIN tools t ON t.id = d.tool_id
   SET d.title = COALESCE(NULLIF(d.title, ''), NULLIF(d.file_name, ''), t.title),
       d.description = COALESCE(d.description, t.description),
       d.doc_type = COALESCE(d.doc_type, t.doc_type),
       d.file_url = COALESCE(d.file_url, t.url),
       d.is_active = COALESCE(d.is_active, t.is_active);

ALTER TABLE documents
  MODIFY COLUMN title VARCHAR(190) NOT NULL;

SET @sql = 'SELECT 1';
SELECT CONCAT('ALTER TABLE documents DROP INDEX `', INDEX_NAME, '`') INTO @sql
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'documents'
    AND COLUMN_NAME = 'tool_id'
    AND NON_UNIQUE = 0
    AND INDEX_NAME <> 'PRIMARY'
  LIMIT 1;
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Cria índices para fulltext search e performance
CREATE FULLTEXT INDEX IF NOT EXISTS ft_colaboradores_nome ON colaboradores(nome);
CREATE FULLTEXT INDEX IF NOT EXISTS ft_colaboradores_email ON colaboradores(email);
CREATE FULLTEXT INDEX IF NOT EXISTS ft_tools_title ON tools(title);
CREATE FULLTEXT INDEX IF NOT EXISTS ft_tools_description ON tools(description);
CREATE FULLTEXT INDEX IF NOT EXISTS ft_documents_title ON documents(title);
CREATE FULLTEXT INDEX IF NOT EXISTS ft_documents_description ON documents(description);
CREATE FULLTEXT INDEX IF NOT EXISTS ft_ramais_colaborador ON ramais(colaborador);

-- Cria índices simples
CREATE INDEX IF NOT EXISTS idx_colaboradores_unidade_id ON colaboradores(unidade_id);
CREATE INDEX IF NOT EXISTS idx_colaboradores_email ON colaboradores(email);
CREATE INDEX IF NOT EXISTS idx_tools_unidade_id ON tools(unidade_id);
CREATE INDEX IF NOT EXISTS idx_tools_category_id ON tools(category_id);
CREATE INDEX IF NOT EXISTS idx_documents_tool_id ON documents(tool_id);
CREATE INDEX IF NOT EXISTS idx_ramais_unidade_id ON ramais(unidade_id);
CREATE INDEX IF NOT EXISTS idx_ramais_tool_id ON ramais(tool_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_tool_id ON favorites(tool_id);
CREATE INDEX IF NOT EXISTS idx_access_logs_user_id ON access_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_access_logs_tool_id ON access_logs(tool_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);

-- Cria chaves estrangeiras quando possível.
SET @sql = NULL;
SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'colaboradores' AND CONSTRAINT_NAME = 'fk_colaboradores_unidade' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE colaboradores ADD CONSTRAINT fk_colaboradores_unidade FOREIGN KEY (unidade_id) REFERENCES unidades(id) ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'tools' AND CONSTRAINT_NAME = 'fk_tools_unidade' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE tools ADD CONSTRAINT fk_tools_unidade FOREIGN KEY (unidade_id) REFERENCES unidades(id) ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'ramais' AND CONSTRAINT_NAME = 'fk_ramais_tool' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE ramais ADD CONSTRAINT fk_ramais_tool FOREIGN KEY (tool_id) REFERENCES tools(id) ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'ramais' AND CONSTRAINT_NAME = 'fk_ramais_unidade' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE ramais ADD CONSTRAINT fk_ramais_unidade FOREIGN KEY (unidade_id) REFERENCES unidades(id) ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'favorites' AND CONSTRAINT_NAME = 'fk_fav_user' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE favorites ADD CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES colaboradores(id) ON DELETE CASCADE ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'favorites' AND CONSTRAINT_NAME = 'fk_fav_tool' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE favorites ADD CONSTRAINT fk_fav_tool FOREIGN KEY (tool_id) REFERENCES tools(id) ON DELETE CASCADE ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'access_logs' AND CONSTRAINT_NAME = 'fk_access_user' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE access_logs ADD CONSTRAINT fk_access_user FOREIGN KEY (user_id) REFERENCES colaboradores(id) ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'access_logs' AND CONSTRAINT_NAME = 'fk_access_tool' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE access_logs ADD CONSTRAINT fk_access_tool FOREIGN KEY (tool_id) REFERENCES tools(id) ON DELETE CASCADE ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'refresh_tokens' AND CONSTRAINT_NAME = 'fk_rt_user' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE refresh_tokens ADD CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES colaboradores(id) ON DELETE CASCADE ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'documents' AND CONSTRAINT_NAME = 'fk_documents_tool' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE documents ADD CONSTRAINT fk_documents_tool FOREIGN KEY (tool_id) REFERENCES tools(id) ON DELETE CASCADE ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SELECT COUNT(*) INTO @cnt FROM information_schema.TABLE_CONSTRAINTS
 WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'audit_logs' AND CONSTRAINT_NAME = 'fk_audit_user' AND CONSTRAINT_TYPE = 'FOREIGN KEY';
SET @sql = IF(@cnt = 0,
  'ALTER TABLE audit_logs ADD CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES colaboradores(id) ON DELETE SET NULL ON UPDATE CASCADE',
  'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Garante que a unidade GTI exista e cria admin se necessário.
INSERT INTO unidades (id, unidade)
SELECT '00000000000000000000000001', 'GTI'
WHERE NOT EXISTS (SELECT 1 FROM unidades WHERE unidade = 'GTI');

INSERT INTO colaboradores (id, chapa, email, nome, senha, role, unidade_id, is_active)
SELECT '00000000000000000000000002', 'admin', 'admin@local', 'Admin', '$2a$10$QwWzDmATSkg12ujum5p06.FV1G43Jdi4HcafsHiMmQ5Mktg3zFjoK', 'ADMIN', u.id, 1
FROM unidades u
WHERE u.unidade = 'GTI'
  AND NOT EXISTS (
    SELECT 1 FROM colaboradores WHERE chapa = 'admin' OR email = 'admin@local'
  );

SET FOREIGN_KEY_CHECKS = 1;

