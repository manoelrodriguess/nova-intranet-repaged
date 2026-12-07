import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, getUser } from '../../lib/api';
import { useSectorDocuments } from '../useSectorDocuments';

vi.mock('../../lib/api', () => ({
  getUser: vi.fn(),
  api: {
    listDocumentsBySector: vi.fn(),
    listPublicDocumentsBySector: vi.fn(),
    adminUpdateDocument: vi.fn(),
    adminDeleteDocument: vi.fn(),
  },
}));

const document = { id: 'db-1', title: 'Manual', url: '/uploads/manual.pdf', doc_type: 'PDF' };

describe('useSectorDocuments', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getUser).mockReturnValue(null);
    vi.mocked(api.listPublicDocumentsBySector).mockResolvedValue([document]);
    vi.mocked(api.listDocumentsBySector).mockResolvedValue({ data: [document] });
    vi.mocked(api.adminUpdateDocument).mockResolvedValue({});
    vi.mocked(api.adminDeleteDocument).mockResolvedValue({});
  });

  it('uses the public catalog after loading and filters by type and search', async () => {
    const staticDocs = [
      { id: 'static-1', title: 'MANUAL', url: '/old', type: 'PDF' },
      { id: 'static-2', title: 'Portal', url: 'https://example.com', type: 'LINK' },
    ];
    const { result } = renderHook(() => useSectorDocuments('DEP', staticDocs));
    await waitFor(() => expect(result.current.backendDocs).toHaveLength(1));
    expect(api.listPublicDocumentsBySector).toHaveBeenCalledWith('DEP');
    expect(api.listDocumentsBySector).not.toHaveBeenCalled();
    expect(result.current.allDocs).toEqual([document]);
    act(() => { result.current.setQ('manual'); result.current.setType('PDF'); });
    expect(result.current.allDocs).toEqual([document]);
    act(() => result.current.setType('LINK'));
    expect(result.current.allDocs).toEqual([]);
  });

  it('keeps a renamed document editable across reloads and does not restore its static copy', async () => {
    vi.mocked(getUser).mockReturnValue({ id: 'admin', name: 'Admin', role: 'ADMIN' });
    const staticDocs = [{ ...document, id: 'static-1' }];
    const { result, unmount } = renderHook(() => useSectorDocuments('GCF', staticDocs));
    await waitFor(() => expect(result.current.backendDocs).toHaveLength(1));
    expect(api.listDocumentsBySector).toHaveBeenCalledWith('GCF');
    expect(result.current.allDocs[0].__isEditable).toBe(true);
    act(() => result.current.handleEdit(result.current.allDocs[0]));
    act(() => result.current.setEditForm(previous => ({ ...previous, title: 'Updated' })));
    await act(async () => result.current.handleSaveEdit());
    expect(api.adminUpdateDocument).toHaveBeenCalledWith('db-1', {
      title: 'Updated', url: '/uploads/manual.pdf', docType: 'PDF', type: 'DOCUMENT',
    });
    const renamed = { ...document, title: 'Updated', type: 'DOCUMENT' };
    expect(result.current.allDocs).toEqual([{ ...renamed, __isEditable: true }]);

    unmount();
    vi.mocked(api.listDocumentsBySector).mockResolvedValue({ data: [renamed] });
    const reloaded = renderHook(() => useSectorDocuments('GCF', staticDocs));
    await waitFor(() => expect(reloaded.result.current.allDocs).toEqual([{ ...renamed, __isEditable: true }]));
    await act(async () => reloaded.result.current.handleDelete(reloaded.result.current.allDocs[0]));
    expect(api.adminDeleteDocument).toHaveBeenCalledWith('db-1');
    expect(reloaded.result.current.allDocs).toEqual([]);
  });

  it('sends file replacements without reassigning the document to another sector', async () => {
    vi.mocked(getUser).mockReturnValue({ id: 'admin', name: 'Admin', role: 'admin' });
    vi.mocked(api.adminUpdateDocument).mockResolvedValue({ data: { url: '/uploads/new.pdf' } });
    const { result } = renderHook(() => useSectorDocuments('DEP', []));
    await waitFor(() => expect(result.current.backendDocs).toHaveLength(1));
    act(() => result.current.handleEdit(result.current.allDocs[0]));
    act(() => result.current.setEditFile(new File(['pdf'], 'new.pdf', { type: 'application/pdf' })));
    await act(async () => result.current.handleSaveEdit());
    const payload = vi.mocked(api.adminUpdateDocument).mock.calls[0][1] as FormData;
    expect(payload.has('sector_name')).toBe(false);
    expect((payload.get('file') as File).name).toBe('new.pdf');
    expect(result.current.allDocs[0].url).toBe('/uploads/new.pdf');
  });
});
