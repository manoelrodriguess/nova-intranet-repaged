-- Add FULLTEXT indexes for server-side search
ALTER TABLE tools ADD FULLTEXT idx_tools_fulltext (title, description);
ALTER TABLE documents ADD FULLTEXT idx_documents_file_name (file_name);
