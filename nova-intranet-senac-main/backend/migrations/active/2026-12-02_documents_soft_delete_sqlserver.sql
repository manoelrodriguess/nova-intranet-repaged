SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF COL_LENGTH('documents', 'hidden_by') IS NULL
  ALTER TABLE documents ADD hidden_by NVARCHAR(190) NULL;

IF COL_LENGTH('documents', 'hidden_at') IS NULL
  ALTER TABLE documents ADD hidden_at DATETIME2(3) NULL;

COMMIT TRANSACTION;
