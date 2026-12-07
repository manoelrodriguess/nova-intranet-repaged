import { getDocumentTypeLabel } from '../iconMapper';

describe('getDocumentTypeLabel', () => {
  it('normalizes common document type variants', () => {
    expect(getDocumentTypeLabel('pdf')).toBe('PDF');
    expect(getDocumentTypeLabel('application/pdf')).toBe('PDF');
    expect(getDocumentTypeLabel('docx')).toBe('Word (DOC)');
    expect(getDocumentTypeLabel('xlsx')).toBe('Excel (XLS)');
    expect(getDocumentTypeLabel('link')).toBe('Link');
  });
});
