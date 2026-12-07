import * as Dialog from '@radix-ui/react-dialog';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import type { Directorate, ManualGroup } from '../data/manual';
import { saveManualGroups } from '../lib/manualSelectors';
import { getIcon } from '../lib/iconMapper';
import IconPicker from './IconPicker';
export default function ManualGroupManager({ dir, onChange }: { dir: Directorate; onChange: () => void }) {
  const [editing, setEditing] = useState<ManualGroup | null>(null);
  const [message, setMessage] = useState('');
  const persist = (groups: ManualGroup[]) => {
    try { saveManualGroups(dir.slug, groups); setMessage('Alterações salvas.'); onChange(); return true; }
    catch { setMessage('Não foi possível salvar. Verifique o armazenamento do navegador.'); return false; }
  };
  return <section className="manual-group-manager">
    <div className="manual-group-toolbar"><h2 className="text-xl font-bold">Gerenciar categorias</h2><button type="button" className="manual-category-add" onClick={() => { setMessage(''); setEditing({ slug: 'categoria-' + crypto.randomUUID(), name: '', description: '', icon: '📁', docs: [] }); }}><Plus className="h-4 w-4" aria-hidden="true" />Adicionar categoria</button></div>
    {message && <p role="status">{message}</p>}
    <div className="manual-group-list">{dir.groups.map(group => <div key={group.slug} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5"><div className="flex items-center gap-3">{getIcon(group.icon,'h-6 w-6')}<div><h3 className="font-semibold">{group.name}</h3><p className="text-sm text-muted-foreground">{group.description}</p></div></div><div className="flex gap-3"><button className="rounded-lg border px-4 py-2" onClick={() => { setMessage(''); setEditing({ ...group }); }}>Editar</button><button className="rounded-lg border px-4 py-2" onClick={() => { if (window.confirm('Excluir a categoria “' + group.name + '” desta área? Seus documentos não serão excluídos do servidor.')) persist(dir.groups.filter(item => item.slug !== group.slug)); }}>Excluir</button></div></div>)}</div>
    {!dir.groups.length && <p>Nenhuma categoria cadastrada. Adicione uma categoria para organizar documentos.</p>}
    {editing && <Dialog.Root open onOpenChange={(open) => { if (!open) setEditing(null); }}><Dialog.Portal><Dialog.Overlay style={{ position: 'fixed', inset: 0, zIndex: 10019, background: 'rgba(15,23,42,.55)' }} /><Dialog.Content asChild aria-describedby={undefined}><form className="manual-group-editor category-editor-dialog rounded-xl border bg-card" onSubmit={event => { event.preventDefault(); const previous = dir.groups.find(item => item.slug === editing.slug); const value = { ...editing, name: editing.name.trim(), documentSector: previous?.documentSector || previous?.name || editing.slug }; if (!value.name) return; if (persist(previous ? dir.groups.map(item => item.slug === value.slug ? value : item) : [...dir.groups,value])) setEditing(null); }}>
      <div className="manual-group-toolbar"><Dialog.Title className="font-bold">{dir.groups.some(item => item.slug === editing.slug) ? 'Editar categoria' : 'Adicionar categoria'}</Dialog.Title><Dialog.Close asChild><button type="button" aria-label="Fechar edição" className="rounded-lg p-2"><X size={20} /></button></Dialog.Close></div>
      <div className="document-form-field"><label htmlFor="category-name">Nome</label><input id="category-name" required autoFocus value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} /></div>
      <div className="document-form-field"><label htmlFor="category-description">Descrição</label><textarea id="category-description" rows={2} value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
      <IconPicker value={editing.icon || ''} onChange={icon => setEditing({ ...editing, icon })} />
      <div className="manual-group-editor-actions"><button type="button" className="rounded-lg border px-4 py-2" onClick={() => setEditing(null)}>Cancelar</button><button type="submit" className="manual-category-add">Salvar</button></div>
    </form></Dialog.Content></Dialog.Portal></Dialog.Root>}
  </section>;
}
