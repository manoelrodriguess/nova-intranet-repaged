-- Allow NULL values for title and start in events table
ALTER TABLE events MODIFY COLUMN title VARCHAR(190) NULL;
ALTER TABLE events MODIFY COLUMN start DATE NULL;
