ALTER TABLE audit_logs
  ADD COLUMN module VARCHAR(100) NULL,
  ADD COLUMN action_type ENUM('CREATE','READ','UPDATE','DELETE','ACCESS_DENIED','OTHER') NOT NULL DEFAULT 'OTHER',
  ADD COLUMN target_field VARCHAR(100) NULL,
  ADD COLUMN before_value TEXT NULL,
  ADD COLUMN after_value TEXT NULL,
  ADD COLUMN ip VARCHAR(45) NULL,
  ADD COLUMN origin VARCHAR(255) NULL;

CREATE INDEX idx_audit_module ON audit_logs(module);
CREATE INDEX idx_audit_action_type ON audit_logs(action_type);