IF COL_LENGTH('dbo.notifications', 'admin_only') IS NULL
  ALTER TABLE dbo.notifications ADD admin_only BIT NOT NULL
    CONSTRAINT DF_notifications_admin_only DEFAULT (1) WITH VALUES;
