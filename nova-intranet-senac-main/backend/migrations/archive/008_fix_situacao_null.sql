-- Ensure all existing events have a situacao value
UPDATE events SET situacao = 'agendado' WHERE situacao IS NULL OR situacao = '';
