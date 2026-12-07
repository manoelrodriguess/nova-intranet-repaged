// Shape shared by static manual entries and API documents.
export type SectorDocument = {
  id: string;
  title: string;
  url: string;
  description?: string | null;
  type?: string;
  doc_type?: string | null;
  __isEditable?: boolean;
};
