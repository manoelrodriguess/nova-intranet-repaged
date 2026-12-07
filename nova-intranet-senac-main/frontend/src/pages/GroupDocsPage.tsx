import { useId } from 'react';
import type { ManualGroup } from '../data/manual';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { DocumentTypeBadge } from '../components/DocumentTypeBadge';
import { useSectorDocuments } from '../hooks/useSectorDocuments';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { getGroupBySlug } from '../lib/manualSelectors';
import { Header } from '../components/Header';
import { Search, ArrowLeft, ExternalLink, Plus, Edit } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { DocumentModal } from '../components/DocumentModal';
import { getIcon } from '../lib/iconMapper';
import { api } from '../lib/api';
import { AddDocumentForm } from './AddDocument';
type ManualPageProps = {
  isLoggedIn: boolean;
  onLogout: () => void;
  onLoginClick: () => void;
  textScale: number;
  onTextScaleChange: (scale: number) => void;
  isDarkMode?: boolean;
};

export default function GroupDocsPage({ isLoggedIn, onLogout, onLoginClick, textScale, onTextScaleChange }: ManualPageProps) {
  const { directorateSlug, groupSlug } = useParams();
  const navigate = useNavigate();
  const { dir, group } = getGroupBySlug(directorateSlug ?? '', groupSlug ?? '');
  if (!dir || !group) {
    return (
      <div className="min-h-screen bg-background">
        <Header
        isLoggedIn={isLoggedIn}
        onLogout={onLogout}
        onLoginClick={onLoginClick}
        logoOnly
        onBackClick={() => navigate('/dashboard')}
        textScale={textScale}
        onTextScaleChange={onTextScaleChange}
      />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Breadcrumbs items={[{ label: 'Categoria' }]} />
          <div className="bg-white p-12 rounded-2xl shadow-sm border text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Categoria não encontrada</h1>
            <p className="text-muted-foreground mb-8">Verifique o link ou volte para o manual.</p>
            <Link to="/manual" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-95 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Voltar para o Manual
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        isLoggedIn={isLoggedIn}
        onLogout={onLogout}
        onLoginClick={onLoginClick}
        logoOnly
        onBackClick={() => navigate('/dashboard')}
        textScale={textScale}
        onTextScaleChange={onTextScaleChange}
      />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Breadcrumbs items={[
          { label: dir.name, to: `/manual/${dir.slug}` },
          { label: group.name },
        ]} />

        <div className="mb-4">
          <Link to={`/manual/${dir.slug}`} className="inline-flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Voltar para {dir.name}
          </Link>
        </div>

        <GroupDocuments group={group} key={`${dir.slug}/${group.slug}`} />
      </main>
    </div>
  );
}

export function DocumentCategoryGrid({ groups }: { groups: ManualGroup[] }) {
  const columns: ManualGroup[][] = [[], []];
  groups.forEach((group, index) => columns[index % columns.length].push(group));

  return (
    <div className="document-category-grid grid grid-cols-1 gap-3 lg:grid-cols-2">
      {columns.map((column, index) => column.length > 0 && (
        <div key={index} className="flex min-w-0 flex-col gap-3">
          {column.map((group) => <GroupDocuments key={group.slug} group={group} expandable />)}
        </div>
      ))}
    </div>
  );
}

function GroupDocuments({ group, expandable = false }: { group: ManualGroup; expandable?: boolean }) {
  const editTypeId = useId();
  const {
    q,
    setQ,
    type,
    setType,
    isAdmin,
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
    totalDocs,
    handleEdit,
    handleSaveEdit,
    handleDelete,
  } = useSectorDocuments(group.documentSector || group.name, group.docs);


  const addDocumentButton = isAdmin && (
    <Button
      size={expandable ? 'sm' : 'default'}
      onClick={() => setAddDocumentOpen(true)}
      className={expandable ? 'document-category-add' : 'inline-flex items-center gap-2 whitespace-nowrap shrink-0 bg-white hover:bg-blue-700 shadow-md border border-blue-600'}
      style={expandable ? undefined : { color: '#004A8D' }}
      variant={expandable ? 'outline' : 'default'}
    >
      <Plus className="w-4 h-4" />
      Adicionar Documento
    </Button>
  );

  const documents = (
    <>
        <Card className={expandable ? 'document-category-filters' : 'mb-8 border-none shadow-sm !bg-white !text-foreground'}>
          <CardContent className={expandable ? 'document-category-filter-content' : 'p-4'}>
            <div className={expandable ? 'document-category-toolbar' : 'flex flex-col md:flex-row gap-4 items-start md:items-center'}>
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  aria-label="Buscar documento"
                  className={`w-full pl-10 border focus:border-primary transition-colors ${expandable ? '' : '!bg-white'}`}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={expandable ? 'Buscar documento...' : 'Buscar documento... (ex: IN, F001, modelo, resolução)'}
                />
              </div>
              <div className={expandable ? 'document-category-types' : 'flex gap-2 items-center w-full md:w-auto overflow-x-auto no-scrollbar'}>
                <Button
                  variant={type === 'ALL' ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={() => setType('ALL')}
                  className={`whitespace-nowrap ${type === 'ALL' ? 'border-2 border-primary font-semibold' : ''} flex-shrink-0`}
                >
                  Todos os tipos
                </Button>
                <Button
                  variant={type === 'PDF' ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={() => setType('PDF')}
                  className={`whitespace-nowrap ${type === 'PDF' ? 'border-2 border-primary font-semibold' : ''} flex-shrink-0`}
                >
                  PDF
                </Button>
                <Button
                  variant={type === 'DOC' ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={() => setType('DOC')}
                  className={`whitespace-nowrap ${type === 'DOC' ? 'border-2 border-primary font-semibold' : ''} flex-shrink-0`}
                >
                  Word (DOC)
                </Button>
                <Button
                  variant={type === 'XLS' ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={() => setType('XLS')}
                  className={`whitespace-nowrap ${type === 'XLS' ? 'border-2 border-primary font-semibold' : ''} flex-shrink-0`}
                >
                  Excel (XLS)
                </Button>
                <Button
                  variant={type === 'LINK' ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={() => setType('LINK')}
                  className={`whitespace-nowrap ${type === 'LINK' ? 'border-2 border-primary font-semibold' : ''} flex-shrink-0`}
                >
                  Links
                </Button>
              </div>
              {expandable && addDocumentButton}
            </div>
          </CardContent>
        </Card>
        <div className={expandable ? 'document-category-documents' : 'bg-white rounded-2xl shadow-sm border overflow-hidden'}>
          <div className={expandable && allDocs.length > 0 ? 'document-category-document-grid' : 'divide-y'}>
            {allDocs.length === 0 ? (
              <div className={expandable ? 'p-4 text-center' : 'p-12 text-center'}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Nenhum documento encontrado</h3>
                <p className="text-muted-foreground">Tente outro termo de busca ou mude o tipo de filtro.</p>
              </div>
            ) : (
              allDocs.map((d) => (
                <div key={d.id} className={`flex items-center justify-between gap-2 transition-colors group ${expandable ? 'home-system-card document-category-document border shadow-sm' : 'p-4 hover:bg-background'}`}>
                  <div className={`flex min-w-0 items-center ${expandable ? 'gap-2' : 'gap-4'}`}>
                    <DocumentTypeBadge type={d.doc_type || d.type} title={d.title} url={d.url} />
                    <div className="min-w-0">
                      <h4 className="group-document-title font-bold text-foreground group-hover:text-primary transition-colors">{d.title}</h4>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {(() => {
                      const base = import.meta.env.DEV ? (import.meta.env.VITE_API_BASE || 'http://localhost:4000') : '';
                      const href = d.url && d.url.startsWith('/uploads') ? `${base}${d.url}` : d.url;
                      return (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={expandable ? `Abrir ${d.title}` : undefined}
                          title={expandable ? 'Abrir documento' : undefined}
                          className={expandable ? 'document-category-action' : 'inline-flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-lg font-bold text-sm hover:bg-accent hover:text-accent-foreground transition-all'}
                        >
                          {!expandable && 'Abrir'}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      );
                    })()}
                    {isAdmin && d.__isEditable && (
                      <>
                        <Button size="sm" variant={expandable ? 'ghost' : 'outline'} className={expandable ? 'document-category-action' : undefined} aria-label={`Editar ${d.title}`} title={expandable ? 'Editar documento' : undefined} onClick={() => handleEdit(d)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <DocumentModal title="Editar documento" open={Boolean(editingDoc)} onOpenChange={(open) => {
          if (!open) {
            setEditingDoc(null);
            setEditFile(null);
            setModalDeleteConfirmOpen(false);
          }
        }}>
          
            {editingDoc && (
            <div className="document-edit-dialog__content">
            <div>
              
              <div className="space-y-4">
                {editError && <div className="text-sm text-red-600 mb-2">{editError}</div>}
                <Input
                  placeholder="Título"
                  value={editForm.title}
                  onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                />
                <div>
                  <label htmlFor={editTypeId} className="block text-sm font-medium mb-1">Tipo</label>
                  <select
                    id={editTypeId}
                    value={editForm.docType}
                    onChange={(e) => setEditForm(prev => ({ ...prev, docType: e.target.value }))}
                    className="w-full p-2 border rounded"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOC">DOC</option>
                    <option value="XLS">XLS</option>
                    <option value="LINK">LINK</option>
                  </select>
                </div>
                {editForm.docType === 'LINK' ? (
                  <Input
                    placeholder="URL do link"
                    value={editForm.url}
                    onChange={(e) => setEditForm(prev => ({ ...prev, url: e.target.value }))}
                  />
                ) : (
                  <div>
                    <label className="block text-sm font-medium mb-2">Arquivo</label>
                    <input
                      type="file"
                      onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                      className="w-full border rounded px-3 py-2"
                      title="Selecione um novo arquivo para substituir"
                    />
                    {editFile && <p className="text-xs text-green-600 mt-1">✓ Novo arquivo selecionado: {editFile.name}</p>}
                    {!editFile && <p className="text-xs text-muted-foreground mt-1">Deixe em branco para manter o arquivo atual</p>}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setModalDeleteConfirmOpen(true)}
                  className="w-full px-4 py-2 text-foreground disabled:opacity-60"
                  style={{ fontWeight: 700 }}
                  disabled={editSubmitting || deleteSubmitting}
                >
                  {deleteSubmitting ? 'Deletando...' : 'Deletar Documento'}
                </button>
                {modalDeleteConfirmOpen && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <p className="font-medium">Tem certeza que deseja deletar esse documento?</p>
                    <p className="mt-1">Essa ação é sensível e não pode ser desfeita.</p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => handleDelete(editingDoc)}
                        disabled={deleteSubmitting}
                      >
                        {deleteSubmitting ? 'Deletando...' : 'Confirmar exclusão'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setModalDeleteConfirmOpen(false)}
                        disabled={deleteSubmitting}
                      >
                        Voltar
                      </Button>
                    </div>
                  </div>
                )}
                <div className="document-edit-actions">
                <Button variant="outline" className="flex-1" onClick={() => {
                  setEditingDoc(null);
                  setEditFile(null);
                  setModalDeleteConfirmOpen(false);
                }} disabled={editSubmitting || deleteSubmitting}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveEdit} disabled={editSubmitting || deleteSubmitting} className="flex-1">
                  {editSubmitting ? 'Salvando...' : 'Salvar'}
                </Button>
                </div>
              </div>
            </div>
            </div>
            )}
          
        </DocumentModal>

        <DocumentModal title="Adicionar documento" open={addDocumentOpen} onOpenChange={setAddDocumentOpen}>
              <AddDocumentForm
                embedded
                sectorName={group.documentSector || group.name}
                onCreated={() => {
                  setAddDocumentOpen(false);
                  const apiCall = api.listDocumentsBySector(group.documentSector || group.name);
                  apiCall.then(resp => setBackendDocs((resp?.data || []).map((doc) => ({ ...doc, __isEditable: true }))));
                }}
              />
        </DocumentModal>
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
              <h2 className="text-xl font-bold mb-4">Confirmar Exclusão</h2>
              <p>Tem certeza que deseja excluir "{deleteConfirm.title}"?</p>
              <div className="flex gap-2 mt-4">
                <Button variant="destructive" onClick={() => handleDelete(deleteConfirm)} disabled={deleteSubmitting}>
                  {deleteSubmitting ? 'Excluindo...' : 'Excluir'}
                </Button>
                <Button variant="outline" onClick={() => setDeleteConfirm(null)} disabled={deleteSubmitting}>Cancelar</Button>
              </div>
            </div>
          </div>
        )}
    </>
  );

  if (!expandable) {
    return (
      <>
        <div className="flex items-start justify-between gap-4 mb-8">
          <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg bg-white text-blue-600 dark:hidden">
                {getIcon(group.icon, 'w-6 h-6')}
              </div>
            <div className="min-w-0">
              <h1 className="text-3xl font-bold text-foreground truncate">{group.name}</h1>
              <p className="text-muted-foreground">{group.description ?? 'Documentos disponíveis nesta categoria.'}</p>
            </div>
          </div>
          {addDocumentButton && <div className="mt-2">{addDocumentButton}</div>}
        </div>
        {documents}
      </>
    );
  }

  return (
    <Accordion type="single" collapsible className="document-category min-w-0">
      <AccordionItem value={group.slug} className="border-none">
        <AccordionTrigger className="home-system-card home-system-card--compact document-category-trigger w-full border shadow-sm">
          <span className="home-card-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
            {getIcon(group.icon, 'h-5 w-5')}
          </span>
          <span className="min-w-0">
            <span className="document-category-title">
              <span className="font-semibold">{group.name}</span>
              <span className="text-xs font-normal text-muted-foreground">{totalDocs} docs</span>
            </span>
            {group.description && <span className="document-category-description text-xs font-normal text-muted-foreground">{group.description}</span>}
          </span>
        </AccordionTrigger>
        <AccordionContent className="document-category-panel">
          {documents}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
