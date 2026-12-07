import { useContext, useEffect, useMemo, useState } from 'react';
import { api, getUser } from '../lib/api';
import { includesSearchText, normalizeSearchText } from '../lib/search';
import type { SectorDocument } from '../types/documents';
import { AuthenticatedHeaderContext } from '../components/AuthenticatedHeaderContext';
import { normalizeDocumentType } from '../lib/iconMapper';

// Shared loading, filtering and editing; the page owns layout and navigation.
export function useSectorDocuments(sectorName: string | undefined, staticDocs: SectorDocument[]) {
  const inAuthenticatedLayout = useContext(AuthenticatedHeaderContext);
  const [q, setQ] = useState('');
  const [type, setType] = useState('ALL');
  const user = getUser();
  const isAdmin = user?.role?.toLowerCase() === 'admin';
  const [backendDocs, setBackendDocs] = useState<SectorDocument[] | null>(null);
  const [editingDoc, setEditingDoc] = useState<SectorDocument | null>(null);
  const [editForm, setEditForm] = useState({ title: '', url: '', docType: '' });
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<SectorDocument | null>(null);
  const [modalDeleteConfirmOpen, setModalDeleteConfirmOpen] = useState(false);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setBackendDocs(null);
    if (sectorName) {
      // Use public API for non-admin users, admin API for admins
      const apiCall = isAdmin ? api.listDocumentsBySector(sectorName) : api.listPublicDocumentsBySector(sectorName);
      apiCall
        .then(resp => {
          if (!active) return;
          // Handle different response formats
          const docs = isAdmin
            ? (resp?.data || []).map((doc) => ({ ...doc, __isEditable: true }))
            : (Array.isArray(resp) ? resp : []);
          setBackendDocs(docs);
        })
        .catch(e => {
          console.error('[useSectorDocuments] Erro ao buscar docs:', e);
        });
    }
    return () => { active = false; };
  }, [sectorName, isAdmin]);

  // The API catalog includes the seeded documents and their current titles.
  const combined = backendDocs ?? (inAuthenticatedLayout ? [] : staticDocs);
  const allDocs = useMemo(() => {
    const qn = normalizeSearchText(q);
    return combined.filter(d => {
      const matchQ = qn.length === 0 || includesSearchText(d.title, qn);
      const normalizedType = normalizeDocumentType(d.doc_type || d.type);
      const matchT = type === 'ALL' ? true : normalizedType === type;
      return matchQ && matchT;
    });
  }, [combined, q, type]);

  const handleEdit = (doc: SectorDocument) => {
    setEditingDoc(doc);
    setEditError(null);
    setEditFile(null);
    setModalDeleteConfirmOpen(false);
    setEditForm({
      title: doc.title,
      url: doc.url,
      docType: normalizeDocumentType(doc.doc_type || doc.type) || '',
    });
  };

  const handleSaveEdit = async () => {
    if (!editingDoc) return;
    setEditError(null);
    setEditSubmitting(true);
    
    try {
      let finalUrl = editForm.url;
      const title = editForm.title.trim();
      const docType = editForm.docType || null;
      
      // Se um novo arquivo foi selecionado, fazer upload
      if (editFile) {
        const formData = new FormData();
        formData.append('file', editFile);
        formData.append('title', title);
        formData.append('docType', docType || '');
        formData.append('type', editingDoc.type || 'DOCUMENT');
        
        const uploadResponse = await api.adminUpdateDocument(editingDoc.id, formData);
        // A resposta deve conter a URL do arquivo uploadado
        finalUrl = uploadResponse?.data?.url || editForm.url;
      } else {
        // Sem novo arquivo, apenas atualizar metadados
        const payload = {
          title,
          url: finalUrl,
          docType,
          type: editingDoc.type || 'DOCUMENT',
        };
        await api.adminUpdateDocument(editingDoc.id, payload);
      }
      
      // Atualizar estado local
      setBackendDocs(prev => prev?.map(d => d.id === editingDoc.id ? {
        ...d,
        title,
        url: finalUrl,
        doc_type: docType,
        type: editingDoc.type || 'DOCUMENT',
      } : d) ?? null);
      
      setEditingDoc(null);
      setEditFile(null);
    } catch (e: any) {
      console.error(e);
      setEditError(e?.message || 'Erro ao salvar documento');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async (doc = deleteConfirm) => {
    if (!doc?.id) return;
    try {
      setDeleteSubmitting(true);
      await api.adminDeleteDocument(doc.id);
      setBackendDocs(prev => prev?.filter(d => d.id !== doc.id) ?? null);
      if (editingDoc?.id === doc.id) {
        setEditingDoc(null);
        setEditFile(null);
        setModalDeleteConfirmOpen(false);
      }
      setDeleteConfirm(null);
    } catch (e) {
      console.error(e);
      setEditError((e as any)?.message || 'Erro ao excluir documento');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return {
    q,
    setQ,
    type,
    setType,
    isAdmin,
    backendDocs,
    setBackendDocs,
    editingDoc,
    setEditingDoc,
    editForm,
    setEditForm,
    editFile,
    setEditFile,
    editError,
    editSubmitting,
    deleteSubmitting,
    deleteConfirm,
    setDeleteConfirm,
    modalDeleteConfirmOpen,
    setModalDeleteConfirmOpen,
    addDocumentOpen,
    setAddDocumentOpen,
    allDocs,
    totalDocs: combined.length,
    handleEdit,
    handleSaveEdit,
    handleDelete,
  };
}
