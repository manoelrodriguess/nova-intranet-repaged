import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { Plus, ArrowLeft } from 'lucide-react';
import { availableIconNames, getIcon } from '../lib/iconMapper';
const KEY = 'senac-custom-icons-v1';
function loadCustomIcons(): string[] {
  try { const saved = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : []; } catch { return []; }
}
export default function IconPicker({ value, onChange }: { value: string; onChange: (icon: string) => void }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(loadCustomIcons);
  const [adding, setAdding] = useState(false);
  const [newIcon, setNewIcon] = useState('');
  const [error, setError] = useState('');
  const options = [...new Set([value, ...custom, ...['Folder','FileText','Files','BookOpen','Monitor','Lock','ShieldCheck','Users','Building2','GraduationCap','DollarSign','Settings','Calendar','Globe','Scale','Wrench','ChartColumn','Phone','Mail','Briefcase','ClipboardList','Award','Target','Headphones']].filter(Boolean))];
  const addIcon = () => {
    const icon = newIcon.trim();
    if (!icon || (!availableIconNames.includes(icon) && !/\p{Extended_Pictographic}/u.test(icon))) { setError('Informe um emoji ou o nome de um ícone da biblioteca.'); return; }
    try { const next = [...new Set([...custom, icon])]; localStorage.setItem(KEY, JSON.stringify(next)); setCustom(next); onChange(icon); setAdding(false); setNewIcon(''); setError(''); }
    catch { setError('Não foi possível salvar o ícone neste navegador.'); }
  };
  return <fieldset className="icon-picker">
    <legend>Ícone</legend>
    <div className="icon-picker-selection">{getIcon(value || 'Folder', 'h-5 w-5')}<button type="button" className="icon-picker-add" aria-expanded={open} onClick={() => setOpen(!open)}>Editar ícone</button></div>
    <Dialog.Root open={open} onOpenChange={(next) => { setOpen(next); if (!next) setAdding(false); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="icon-editor-overlay" />
        <Dialog.Content className="icon-editor-dialog icon-picker-card" aria-describedby={undefined}>
          <div className="manual-group-toolbar">
            <button type="button" className="icon-picker-add" onClick={() => { if (adding) setAdding(false); else setOpen(false); }}><ArrowLeft size={16} />Voltar</button>
            {!adding && <button type="button" className="icon-picker-add" onClick={() => setAdding(!adding)} aria-expanded={adding}><Plus size={16} />Adicionar ícone</button>}
            <Dialog.Title style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', border: 0 }}>{adding ? 'Adicionar ícone' : 'Editar ícone'}</Dialog.Title>
          </div>
    {adding && <div className="icon-picker-new"><label>Novo ícone<input value={newIcon} onChange={(event) => setNewIcon(event.target.value)} placeholder="Cole um emoji ou digite um nome, como Star" /></label><button type="button" className="icon-picker-add" onClick={addIcon}>Adicionar</button>{error && <p role="alert">{error}</p>}</div>}
    {!adding && <><div className="icon-picker-selection">Selecionado: {value ? <>{getIcon(value, 'h-5 w-5')}<span>{value}</span></> : 'Padrão'}</div>
    <div className="icon-picker-grid"><button type="button" onClick={() => { onChange(''); setOpen(false); }} aria-pressed={!value} title="Usar ícone padrão">Padrão</button>{options.map((icon) => <button key={icon} type="button" title={icon} aria-label={icon} aria-pressed={value === icon} onClick={() => { onChange(icon); setOpen(false); }}>{getIcon(icon, 'h-5 w-5')}</button>)}</div>
    {!options.length && <p>Nenhum ícone encontrado.</p>}
    <p className="icon-picker-hint">Ícones principais do site. Selecione uma opção ou adicione outro ícone.</p>
    </>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </fieldset>;
}
