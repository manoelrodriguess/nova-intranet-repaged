import { ChangeEvent, useEffect, useRef, useState } from 'react';
import DashboardBackNavigation from '../components/DashboardBackNavigation';
import { api } from '../lib/api';
import { User, Mail, Briefcase, Calendar, Building2, IdCard, Pencil, Check, X, Lock } from 'lucide-react';

interface UserData { id?: string; name: string; email?: string; chapa?: string; role?: string; is_active?: boolean; cargo?: string; sector_name?: string; }
type EditableField = 'name' | 'email' | 'cargo' | 'sector_name';

const MAX_AVATAR_FILE_SIZE = 10 * 1024 * 1024;
const MAX_AVATAR_DIMENSION = 1024;

const prepareAvatar = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const image = new Image();
  const objectUrl = URL.createObjectURL(file);

  image.onload = () => {
    const scale = Math.min(1, MAX_AVATAR_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

    const context = canvas.getContext('2d');
    if (!context) {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível processar a imagem.'));
      return;
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(objectUrl);
    resolve(canvas.toDataURL('image/webp', 0.85));
  };

  image.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    reject(new Error('Não foi possível ler a imagem.'));
  };

  image.src = objectUrl;
});

export default function FullProfile() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EditableField | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [avatar, setAvatar] = useState('');
  const photoInput = useRef<HTMLInputElement>(null);

  useEffect(() => { document.title = 'Perfil - Intranet SENAC PE'; loadUserData(); }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const resp = await api.me();
      const u = resp && (resp.user || resp.data || resp);
      if (!u || !(u.id || u.chapa)) throw new Error('Resposta inválida do servidor');
      const loadedUser = { id: u.id || u.chapa, name: u.name || 'Usuário', email: u.email || '', chapa: u.chapa || u.id, role: u.role || (u.is_admin ? 'admin' : 'user'), is_active: typeof u.is_active === 'boolean' ? u.is_active : true, cargo: u.cargo || '', sector_name: u.sector_name || '' };
      setUser(loadedUser);
      setAvatar(localStorage.getItem(`profile-avatar:${loadedUser.chapa}`) || '');
    } catch (err) { console.error('Erro ao carregar dados do usuário:', err); }
    finally { setLoading(false); }
  };

  const initials = user?.name ? user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() : 'US';

  const startEditing = (field: EditableField, value?: string) => {
    setMessage('');
    setEditing(field);
    setDraftValue(value || '');
  };

  const saveField = async () => {
    if (!user || !editing) return;
    try {
      setSaving(true);
      const response = await api.updateMe({ [editing]: draftValue });
      const updated = response?.data || response?.user || response;
      setUser((current) => current ? { ...current, ...updated } : current);
      setEditing(null);
      setMessage('Alteração salva com sucesso.');
    } catch (error: any) {
      let errorMessage = 'Não foi possível salvar a alteração.';
      try { errorMessage = JSON.parse(error?.message || '{}')?.message || errorMessage; } catch { /* resposta não JSON */ }
      setMessage(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const changeAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user?.chapa) return;
    if (!file.type.startsWith('image/')) { setMessage('Escolha um arquivo de imagem.'); return; }
    if (file.size > MAX_AVATAR_FILE_SIZE) { setMessage('A imagem deve ter no máximo 10 MB.'); return; }
    event.target.value = '';

    try {
      const result = await prepareAvatar(file);
      localStorage.setItem(`profile-avatar:${user.chapa}`, result);
      setAvatar(result);
      setMessage('Foto de perfil atualizada.');
    } catch (error) {
      console.error('Erro ao processar a foto de perfil:', error);
      setMessage('Não foi possível salvar a imagem. Tente usar outro arquivo.');
    }
  };

  return (
    <div className="profile-page flex min-h-screen flex-col">
      <div className="mx-auto w-full max-w-7xl px-4 py-8">
        <DashboardBackNavigation label="Meu Perfil" />
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-6 md:py-8">
        <div className="w-full">
        {loading ? <div className="profile-card p-10 text-center text-slate-500">Carregando perfil...</div> : !user ? <div className="profile-card p-10 text-center text-red-600">Não foi possível carregar as informações do perfil.</div> : (
          <section className="profile-card overflow-hidden">
            <div className="profile-card__hero profile-avatar-area flex items-center justify-center px-5 py-8">
              <div className="profile-avatar-wrap relative">
                <div className="profile-avatar-circle flex items-center justify-center overflow-hidden text-3xl font-bold text-white">{avatar ? <img src={avatar} alt={`Foto de ${user.name}`} className="h-full w-full object-cover" /> : initials}</div>
                <input ref={photoInput} type="file" accept="image/*" onChange={changeAvatar} className="hidden" aria-label="Escolher foto de perfil" />
                <button type="button" onClick={() => photoInput.current?.click()} className="profile-avatar-edit absolute flex items-center justify-center text-white" aria-label="Alterar foto de perfil" title="Alterar foto de perfil"><Pencil className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="p-4 sm:p-5 md:p-6">
              {message && <p className={`mb-3 rounded-lg px-3 py-2 text-center text-sm ${message.includes('sucesso') || message.includes('atualizada') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{message}</p>}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ProfileField icon={User} label="Nome completo" value={user.name} field="name" editing={editing} draftValue={draftValue} saving={saving} onEdit={startEditing} onDraftChange={setDraftValue} onSave={saveField} onCancel={() => setEditing(null)} />
                <ProfileField icon={IdCard} label="Chapa" value={user.chapa} locked />
                <ProfileField icon={Mail} label="E-mail" value={user.email} field="email" inputType="email" editing={editing} draftValue={draftValue} saving={saving} onEdit={startEditing} onDraftChange={setDraftValue} onSave={saveField} onCancel={() => setEditing(null)} />
                <ProfileField icon={Briefcase} label="Cargo" value={user.cargo || user.role} field="cargo" editing={editing} draftValue={draftValue} saving={saving} onEdit={startEditing} onDraftChange={setDraftValue} onSave={saveField} onCancel={() => setEditing(null)} />
                <ProfileField icon={Building2} label="Setor" value={user.sector_name} field="sector_name" editing={editing} draftValue={draftValue} saving={saving} onEdit={startEditing} onDraftChange={setDraftValue} onSave={saveField} onCancel={() => setEditing(null)} />
                <ProfileField icon={Calendar} label="Tipo de acesso" value={user.role} locked />
              </div>
            </div>
          </section>
        )}
        </div>
      </main>
    </div>
  );
}

type ProfileFieldProps = {
  icon: typeof User; label: string; value?: string; field?: EditableField; locked?: boolean;
  editing?: EditableField | null; draftValue?: string; saving?: boolean; inputType?: string;
  onEdit?: (field: EditableField, value?: string) => void; onDraftChange?: (value: string) => void;
  onSave?: () => void; onCancel?: () => void;
};

function ProfileField({ icon: Icon, label, value, field, locked, editing, draftValue, saving, inputType = 'text', onEdit, onDraftChange, onSave, onCancel }: ProfileFieldProps) {
  const isEditing = Boolean(field && editing === field);
  return <div className="flex min-h-20 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/45 px-4 py-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#07518f]"><Icon className="h-5 w-5" /></div>
    <div className="min-w-0 flex-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
      {isEditing ? <input autoFocus type={inputType} value={draftValue} onChange={(event) => onDraftChange?.(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') onSave?.(); if (event.key === 'Escape') onCancel?.(); }} className="mt-1 w-full rounded-md border border-blue-200 bg-white px-2 py-1 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-200" /> : <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || '-'}</p>}
    </div>
    {isEditing ? <div className="flex shrink-0 gap-1"><button type="button" onClick={onSave} disabled={saving} className="flex h-8 w-8 items-center justify-center rounded-full text-emerald-600 hover:bg-emerald-50 disabled:opacity-50" aria-label={`Salvar ${label}`} title="Salvar"><Check className="h-4 w-4" /></button><button type="button" onClick={onCancel} disabled={saving} className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 disabled:opacity-50" aria-label={`Cancelar edição de ${label}`} title="Cancelar"><X className="h-4 w-4" /></button></div> : field ? <button type="button" onClick={() => onEdit?.(field, value)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#07518f] hover:bg-blue-50" aria-label={`Editar ${label}`} title={`Editar ${label}`}><Pencil className="h-4 w-4" /></button> : locked ? <span title="Gerenciado pelo administrador" aria-label={`${label} gerenciado pelo administrador`}><Lock className="h-3.5 w-3.5 text-slate-300" /></span> : null}
  </div>;
}
