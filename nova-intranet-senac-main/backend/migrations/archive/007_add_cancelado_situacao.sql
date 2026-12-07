-- Add 'cancelado' option to events.situacao ENUM
ALTER TABLE events MODIFY COLUMN situacao ENUM('agendado', 'concluído', 'cancelado') NOT NULL DEFAULT 'agendado';
