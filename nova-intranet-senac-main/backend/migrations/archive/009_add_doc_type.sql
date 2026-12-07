-- Add doc_type column to tools table to store specific document types (PDF, DOC, XLS)
ALTER TABLE tools ADD COLUMN doc_type VARCHAR(20) NULL DEFAULT NULL;

-- Add index for faster filtering by doc_type
CREATE INDEX idx_tools_doc_type ON tools(doc_type);
