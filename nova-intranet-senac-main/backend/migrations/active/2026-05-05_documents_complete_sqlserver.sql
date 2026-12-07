/*
  Migração completa SQL Server: organização final de tools/documents.

  Estado final:
  - tools guarda somente cards/ferramentas pai.
  - documents guarda os documentos reais.
  - documents.tool_id aponta para o card/ferramenta pai em tools.
  - documents NÃO possui color nem icon_emoji.
  - vários documentos podem apontar para a mesma tool/card pai.

  Rode no banco SENAC_Intranet após backup.
*/

BEGIN TRY
  BEGIN TRANSACTION;

  IF OBJECT_ID('documents', 'U') IS NULL
    THROW 51000, 'Tabela documents nao encontrada.', 1;

  IF OBJECT_ID('tools', 'U') IS NULL
    THROW 51000, 'Tabela tools nao encontrada.', 1;

  /* 1. Garante as colunas necessárias em documents. */
  IF COL_LENGTH('documents', 'title') IS NULL
    ALTER TABLE documents ADD title NVARCHAR(190) NULL;

  IF COL_LENGTH('documents', 'description') IS NULL
    ALTER TABLE documents ADD description NVARCHAR(MAX) NULL;

  IF COL_LENGTH('documents', 'doc_type') IS NULL
    ALTER TABLE documents ADD doc_type NVARCHAR(20) NULL;

  IF COL_LENGTH('documents', 'sort_order') IS NULL
    ALTER TABLE documents ADD sort_order INT NULL;

  IF COL_LENGTH('documents', 'is_active') IS NULL
    ALTER TABLE documents ADD is_active BIT NOT NULL CONSTRAINT DF_documents_is_active DEFAULT 1;

  /* 2. Remove colunas visuais de documents, inclusive constraints default se existirem. */
  DECLARE @dropSql NVARCHAR(MAX) = N'';

  SELECT @dropSql = @dropSql + N'ALTER TABLE documents DROP CONSTRAINT ' + QUOTENAME(dc.name) + N';' + CHAR(13)
    FROM sys.default_constraints dc
    JOIN sys.columns c
      ON c.object_id = dc.parent_object_id
     AND c.column_id = dc.parent_column_id
   WHERE dc.parent_object_id = OBJECT_ID('documents')
     AND c.name IN ('icon_emoji', 'color');

  IF @dropSql <> N'' EXEC sp_executesql @dropSql;

  IF COL_LENGTH('documents', 'icon_emoji') IS NOT NULL
    ALTER TABLE documents DROP COLUMN icon_emoji;

  IF COL_LENGTH('documents', 'color') IS NOT NULL
    ALTER TABLE documents DROP COLUMN color;

  /* 3. Preenche dados novos dos documentos usando a antiga tool do tipo DOCUMENT, quando existir.
     SQL dinamico evita erro de compilacao quando as colunas acabaram de ser criadas neste batch. */
  EXEC sp_executesql N'
    UPDATE d
       SET d.title = COALESCE(NULLIF(RTRIM(d.title), ''''), NULLIF(RTRIM(d.file_name), ''''), t.title),
           d.description = COALESCE(d.description, t.description),
           d.doc_type = COALESCE(d.doc_type, t.doc_type),
           d.file_url = COALESCE(d.file_url, t.url),
           d.sort_order = COALESCE(d.sort_order, t.sort_order),
           d.is_active = COALESCE(d.is_active, t.is_active)
      FROM documents d
      JOIN tools t
        ON t.id = d.tool_id;

    UPDATE documents
       SET title = COALESCE(NULLIF(RTRIM(title), ''''), NULLIF(RTRIM(file_name), ''''), id)
     WHERE title IS NULL OR RTRIM(title) = '''';
  ';

  IF EXISTS (
    SELECT 1
      FROM sys.columns
     WHERE object_id = OBJECT_ID('documents')
       AND name = 'title'
       AND is_nullable = 1
  )
    EXEC sp_executesql N'ALTER TABLE documents ALTER COLUMN title NVARCHAR(190) NOT NULL;';

  /* 4. Remove unicidade antiga de documents.tool_id, mantendo FK se houver. */
  DECLARE @sql NVARCHAR(MAX) = N'';

  SELECT @sql = @sql + N'ALTER TABLE documents DROP CONSTRAINT ' + QUOTENAME(kc.name) + N';' + CHAR(13)
    FROM sys.key_constraints kc
    JOIN sys.index_columns ic
      ON ic.object_id = kc.parent_object_id
     AND ic.index_id = kc.unique_index_id
    JOIN sys.columns c
      ON c.object_id = ic.object_id
     AND c.column_id = ic.column_id
   WHERE kc.parent_object_id = OBJECT_ID('documents')
     AND kc.[type] = 'UQ'
     AND c.name = 'tool_id'
     AND NOT EXISTS (
       SELECT 1
         FROM sys.index_columns ic2
         JOIN sys.columns c2
           ON c2.object_id = ic2.object_id
          AND c2.column_id = ic2.column_id
        WHERE ic2.object_id = kc.parent_object_id
          AND ic2.index_id = kc.unique_index_id
          AND c2.name <> 'tool_id'
     );

  IF @sql <> N'' EXEC sp_executesql @sql;

  SET @sql = N'';

  SELECT @sql = @sql + N'DROP INDEX ' + QUOTENAME(i.name) + N' ON documents;' + CHAR(13)
    FROM sys.indexes i
    JOIN sys.index_columns ic
      ON ic.object_id = i.object_id
     AND ic.index_id = i.index_id
    JOIN sys.columns c
      ON c.object_id = ic.object_id
     AND c.column_id = ic.column_id
   WHERE i.object_id = OBJECT_ID('documents')
     AND i.is_unique = 1
     AND i.is_primary_key = 0
     AND i.is_unique_constraint = 0
     AND c.name = 'tool_id'
     AND NOT EXISTS (
       SELECT 1
         FROM sys.index_columns ic2
         JOIN sys.columns c2
           ON c2.object_id = ic2.object_id
          AND c2.column_id = ic2.column_id
        WHERE ic2.object_id = i.object_id
          AND ic2.index_id = i.index_id
          AND c2.name <> 'tool_id'
     );

  IF @sql <> N'' EXEC sp_executesql @sql;

  /* 5. Mapeia tools antigas do tipo DOCUMENT para uma tool/card pai por setor/grupo. */
  IF OBJECT_ID('tempdb..#doc_tools') IS NOT NULL DROP TABLE #doc_tools;

  SELECT t.id AS old_tool_id,
         t.title AS old_title,
         COALESCE(NULLIF(RTRIM(t.unidade_temp), ''), NULLIF(RTRIM(t.unidade), ''), NULLIF(RTRIM(t.unidade_id), ''), 'Documentos') AS parent_title,
         t.icon_emoji,
         t.color,
         t.sort_order
    INTO #doc_tools
    FROM tools t
   WHERE t.type = 'DOCUMENT';

  INSERT INTO tools (
    id, title, description, type, doc_type, icon_emoji, color, url,
    unidade_id, unidade_temp, unidade, sort_order, is_active, created_at, updated_at
  )
  SELECT LEFT(REPLACE(CONVERT(VARCHAR(36), NEWID()), '-', '') + '00000000000000000000000000', 26),
         dt.parent_title,
         'Card de documentos: ' + dt.parent_title,
         'LINK',
         'LINK',
         MAX(dt.icon_emoji),
         MAX(dt.color),
         '#',
         NULL,
         dt.parent_title,
         dt.parent_title,
         MIN(dt.sort_order),
         1,
         SYSUTCDATETIME(),
         SYSUTCDATETIME()
    FROM #doc_tools dt
   WHERE NOT EXISTS (
     SELECT 1
       FROM tools existing
      WHERE existing.title = dt.parent_title
        AND existing.type <> 'DOCUMENT'
   )
   GROUP BY dt.parent_title;

  /* 6. Atualiza documents.tool_id para apontar para o card pai. */
  UPDATE d
     SET d.tool_id = parent.id
    FROM documents d
    JOIN #doc_tools old_tool
      ON old_tool.old_tool_id = d.tool_id
    JOIN tools parent
      ON parent.title = old_tool.parent_title
     AND parent.type <> 'DOCUMENT';

  /* 7. Limpa vínculos que poderiam bloquear a remoção das antigas tools/documentos. */
  IF OBJECT_ID('favorites', 'U') IS NOT NULL
    DELETE f
      FROM favorites f
      JOIN #doc_tools old_tool
        ON old_tool.old_tool_id = f.tool_id;

  IF OBJECT_ID('access_logs', 'U') IS NOT NULL
    DELETE a
      FROM access_logs a
      JOIN #doc_tools old_tool
        ON old_tool.old_tool_id = a.tool_id;

  IF OBJECT_ID('ramais', 'U') IS NOT NULL AND COL_LENGTH('ramais', 'tool_id') IS NOT NULL
    UPDATE r
       SET r.tool_id = NULL
      FROM ramais r
      JOIN #doc_tools old_tool
        ON old_tool.old_tool_id = r.tool_id;

  /* 8. Remove antigas tools que eram documentos. */
  DELETE t
    FROM tools t
    JOIN #doc_tools old_tool
      ON old_tool.old_tool_id = t.id
   WHERE NOT EXISTS (
     SELECT 1
       FROM documents d
      WHERE d.tool_id = t.id
   );

  /* 9. Índices úteis para documents. */
  IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
     WHERE object_id = OBJECT_ID('documents')
       AND name = 'IX_documents_tool_id'
  )
    EXEC sp_executesql N'CREATE INDEX IX_documents_tool_id ON documents(tool_id);';

  IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
     WHERE object_id = OBJECT_ID('documents')
       AND name = 'IX_documents_title'
  )
    EXEC sp_executesql N'CREATE INDEX IX_documents_title ON documents(title);';

  IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
     WHERE object_id = OBJECT_ID('documents')
       AND name = 'IX_documents_is_active'
  )
    EXEC sp_executesql N'CREATE INDEX IX_documents_is_active ON documents(is_active);';

  COMMIT TRANSACTION;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;
