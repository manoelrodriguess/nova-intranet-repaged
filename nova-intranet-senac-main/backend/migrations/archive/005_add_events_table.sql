-- Drop existing table if it exists (to avoid conflicts)
DROP TABLE IF EXISTS events;

-- Create events table with nullable title and start
CREATE TABLE events (
  id CHAR(26) PRIMARY KEY,
  title VARCHAR(190) NULL,
  description TEXT NULL,
  start DATE NULL,
  end DATE NULL,
  all_day TINYINT(1) NOT NULL DEFAULT 1,
  category VARCHAR(120) NULL,
  situacao ENUM('agendado', 'concluído') NOT NULL DEFAULT 'agendado',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_events_start (start),
  INDEX idx_events_category (category)
) ENGINE=InnoDB;
