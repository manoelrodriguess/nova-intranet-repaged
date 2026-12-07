-- Run before deploying the updated admin user controller.
-- These settings record access assignments; external services must enforce their own access.
IF COL_LENGTH('Colaborador', 'access_permissions_json') IS NULL
BEGIN
  ALTER TABLE Colaborador ADD access_permissions_json NVARCHAR(MAX) NULL;
END;
