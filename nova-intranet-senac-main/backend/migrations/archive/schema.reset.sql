-- schema.reset.sql
-- Use no banco de dados correto antes de executar:
--   USE intranet;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS access_logs;
DROP TABLE IF EXISTS refresh_tokens;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS ramais;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS tools;
DROP TABLE IF EXISTS colaboradores;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS unidades;
DROP TABLE IF EXISTS user_notifications;
DROP TABLE IF EXISTS notices;
DROP TABLE IF EXISTS phone_entries;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE unidades (
  id CHAR(26) PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  icon VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
  id CHAR(26) PRIMARY KEY,
  label VARCHAR(120) NOT NULL UNIQUE,
  icon VARCHAR(80) NULL,
  color VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE colaboradores (
  id CHAR(26) PRIMARY KEY,
  chapa VARCHAR(50) UNIQUE NULL,
  email VARCHAR(190) UNIQUE NULL,
  name VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN','EDITOR','USER') NOT NULL DEFAULT 'USER',
  sector_id CHAR(26) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_colaboradores_unidade FOREIGN KEY (sector_id) REFERENCES unidades(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tools (
  id CHAR(26) PRIMARY KEY,
  title VARCHAR(190) NOT NULL,
  description TEXT NULL,
  type ENUM('LINK','DOCUMENT','PHONE') NOT NULL,
  doc_type ENUM('PDF','DOC','XLS','LINK') NULL,
  icon_emoji VARCHAR(32) NULL,
  color VARCHAR(80) NULL,
  tags_json JSON NULL,
  sector_id CHAR(26) NULL,
  category_id CHAR(26) NULL,
  url TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tools_type (type),
  INDEX idx_tools_sector (sector_id),
  INDEX idx_tools_category (category_id),
  INDEX idx_tools_title (title),
  CONSTRAINT fk_tools_unidade FOREIGN KEY (sector_id) REFERENCES unidades(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_tools_category FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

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
  INDEX idx_documents_tool (tool_id),
  INDEX idx_documents_title (title),
  CONSTRAINT fk_documents_tool FOREIGN KEY (tool_id) REFERENCES tools(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE ramais (
  id CHAR(26) PRIMARY KEY,
  tool_id CHAR(26) NULL UNIQUE,
  person VARCHAR(190) NOT NULL,
  department VARCHAR(190) NULL,
  extension VARCHAR(30) NOT NULL,
  phone VARCHAR(30) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_ramais_person (person),
  INDEX idx_ramais_extension (extension),
  INDEX idx_ramais_department (department),
  CONSTRAINT fk_ramais_tool FOREIGN KEY (tool_id) REFERENCES tools(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE favorites (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NOT NULL,
  tool_id CHAR(26) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_fav_user_tool (user_id, tool_id),
  INDEX idx_fav_user (user_id),
  INDEX idx_fav_tool (tool_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES colaboradores(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_fav_tool FOREIGN KEY (tool_id) REFERENCES tools(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE access_logs (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NULL,
  tool_id CHAR(26) NOT NULL,
  action VARCHAR(30) NOT NULL DEFAULT 'click',
  ip VARCHAR(45) NULL,
  user_agent TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_access_tool_created (tool_id, created_at),
  CONSTRAINT fk_access_user FOREIGN KEY (user_id) REFERENCES colaboradores(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_access_tool FOREIGN KEY (tool_id) REFERENCES tools(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id CHAR(26) PRIMARY KEY,
  title VARCHAR(190) NOT NULL,
  body TEXT NULL,
  type VARCHAR(40) NULL,
  icon VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE refresh_tokens (
  id CHAR(26) PRIMARY KEY,
  user_id CHAR(26) NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_rt_user (user_id),
  INDEX idx_rt_expires (expires_at),
  CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES colaboradores(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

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
  INDEX idx_events_start (start),
  INDEX idx_events_category (category)
) ENGINE=InnoDB;

CREATE TABLE audit_logs (
  id VARCHAR(26) PRIMARY KEY,
  user_id VARCHAR(26),
  action VARCHAR(50) NOT NULL,
  entity VARCHAR(50) NOT NULL,
  entity_id VARCHAR(26),
  meta JSON,
  module VARCHAR(100),
  action_type ENUM('CREATE', 'READ', 'UPDATE', 'DELETE') DEFAULT 'READ',
  target_field VARCHAR(100),
  before_value TEXT,
  after_value TEXT,
  ip VARCHAR(45),
  origin VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_user_id (user_id),
  INDEX idx_audit_entity (entity),
  INDEX idx_audit_module (module),
  INDEX idx_audit_action_type (action_type),
  INDEX idx_audit_created_at (created_at),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES colaboradores(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE FULLTEXT INDEX idx_tools_title_desc ON tools(title, description);
CREATE FULLTEXT INDEX idx_documents_title_desc ON documents(title, description);
CREATE FULLTEXT INDEX idx_documents_file_name ON documents(file_name);

-- Seed básico para permitir login imediado
INSERT INTO unidades (id, name, icon) VALUES
  ('00000000000000000000000001', 'GTI', NULL);

INSERT INTO colaboradores (id, chapa, email, name, password_hash, role, sector_id, is_active) VALUES
  ('00000000000000000000000002', 'admin', 'admin@local', 'Admin', '$2a$10$QwWzDmATSkg12ujum5p06.FV1G43Jdi4HcafsHiMmQ5Mktg3zFjoK', 'ADMIN', '00000000000000000000000001', 1);
