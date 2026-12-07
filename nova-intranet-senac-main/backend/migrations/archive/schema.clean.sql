-- schema.clean.sql - Recria o banco inteiro do zero (DESTRUTIVO!)
-- Execute APENAS se quiser resetar o banco completamente:
--   USE intranet;
--   SOURCE c:/...backend/schema.clean.sql;

SET FOREIGN_KEY_CHECKS = 0;

-- Drop de todas as tabelas (ordem inversa das constraints)
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS access_logs;
DROP TABLE IF EXISTS refresh_tokens;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS ramais;
DROP TABLE IF EXISTS tools;
DROP TABLE IF EXISTS colaboradores;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS unidades;

-- ============= CRIAÇÃO DE TABELAS =============

CREATE TABLE unidades (
  id CHAR(26) PRIMARY KEY,
  unidade VARCHAR(150) NOT NULL,
  sigla VARCHAR(30) NULL,
  email VARCHAR(190) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_unidades_nome (unidade)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id CHAR(26) PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  icon VARCHAR(80) NULL,
  color VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE colaboradores (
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
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_unidade_id (unidade_id),
  KEY idx_email (email),
  FULLTEXT idx_ft_nome (nome),
  FULLTEXT idx_ft_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tools (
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
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_unidade_id (unidade_id),
  KEY idx_category_id (category_id),
  FULLTEXT idx_ft_title (title),
  FULLTEXT idx_ft_description (description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE documents (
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
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_documents_tool_id (tool_id),
  FULLTEXT idx_ft_documents_title (title),
  FULLTEXT idx_ft_documents_description (description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ramais (
  id CHAR(26) PRIMARY KEY,
  unidade_id CHAR(26) NULL,
  setor VARCHAR(150) NULL,
  colaborador VARCHAR(190) NULL,
  ramalInterno VARCHAR(30) NULL,
  ramalExterno VARCHAR(30) NULL,
  tool_id CHAR(26) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_unidade_id (unidade_id),
  KEY idx_tool_id (tool_id),
  FULLTEXT idx_ft_colaborador (colaborador)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE favorites (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NOT NULL,
  tool_id CHAR(26) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_user_id (user_id),
  KEY idx_tool_id (tool_id),
  UNIQUE KEY uk_fav_user_tool (user_id, tool_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE access_logs (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NULL,
  tool_id CHAR(26) NOT NULL,
  action VARCHAR(30) NOT NULL DEFAULT 'click',
  ip VARCHAR(45) NULL,
  user_agent TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_user_id (user_id),
  KEY idx_tool_id (tool_id),
  KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE notifications (
  id CHAR(26) PRIMARY KEY,
  title VARCHAR(190) NOT NULL,
  body TEXT NULL,
  type VARCHAR(40) NULL,
  icon VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE refresh_tokens (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_user_id (user_id),
  KEY idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE events (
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
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_situacao (situacao),
  KEY idx_start (start)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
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
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_user_id (user_id),
  KEY idx_entity (entity, entity_id),
  KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============= FOREIGN KEYS =============

ALTER TABLE colaboradores
  ADD CONSTRAINT fk_colaboradores_unidade FOREIGN KEY (unidade_id) 
    REFERENCES unidades(id) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE tools
  ADD CONSTRAINT fk_tools_unidade FOREIGN KEY (unidade_id) 
    REFERENCES unidades(id) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT fk_tools_category FOREIGN KEY (category_id) 
    REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE documents
  ADD CONSTRAINT fk_documents_tool FOREIGN KEY (tool_id) 
    REFERENCES tools(id) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE ramais
  ADD CONSTRAINT fk_ramais_unidade FOREIGN KEY (unidade_id) 
    REFERENCES unidades(id) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT fk_ramais_tool FOREIGN KEY (tool_id) 
    REFERENCES tools(id) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE favorites
  ADD CONSTRAINT fk_favorites_user FOREIGN KEY (user_id) 
    REFERENCES colaboradores(id) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT fk_favorites_tool FOREIGN KEY (tool_id) 
    REFERENCES tools(id) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE access_logs
  ADD CONSTRAINT fk_access_logs_user FOREIGN KEY (user_id) 
    REFERENCES colaboradores(id) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT fk_access_logs_tool FOREIGN KEY (tool_id) 
    REFERENCES tools(id) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE refresh_tokens
  ADD CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) 
    REFERENCES colaboradores(id) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE audit_logs
  ADD CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) 
    REFERENCES colaboradores(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- ============= DADOS INICIAIS =============

-- Insere unidade GTI
INSERT INTO unidades (id, unidade, sigla)
VALUES ('00000000000000000000000001', 'GTI', 'GTI');

-- Insere admin (senha: admin123)
INSERT INTO colaboradores (
  id, chapa, email, nome, senha, role, unidade_id, is_active
) VALUES (
  '00000000000000000000000002',
  'admin',
  'admin@local',
  'Admin',
  '$2a$10$QwWzDmATSkg12ujum5p06.FV1G43Jdi4HcafsHiMmQ5Mktg3zFjoK',
  'ADMIN',
  '00000000000000000000000001',
  1
);

-- ============= FINALIZA =============

SET FOREIGN_KEY_CHECKS = 1;

-- Verifica estrutura
SELECT '✓ Banco alinhado com sucesso!' AS status;
SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME;
