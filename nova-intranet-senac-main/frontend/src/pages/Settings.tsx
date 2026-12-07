import IconPicker from '../components/IconPicker';
import { getIcon } from '../lib/iconMapper';
import { getUser } from '../lib/api';
import { getSidebarItems, formatSidebarItems, parseSidebarItems } from '../lib/sidebarItems';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import DashboardBackNavigation from '../components/DashboardBackNavigation';
import { Bell, Lock, Check, Plus, Pencil, X, Eye, EyeOff, ArrowUp, ArrowDown } from 'lucide-react';
import { Sheet, SheetContent } from '../components/ui/sheet';
import { ChangePasswordForm } from './ChangePassword';
import {
  loadDashboardCustomization,
  saveDashboardCustomization,
  type DashboardCustomization,
} from '../lib/dashboardCustomization';

type EditorState = { kind: 'cards' | 'sidebar'; index: number | null } | null;

export default function Settings() {
  const isAdmin = getUser()?.role?.toLowerCase() === 'admin';
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [savedMessage, setSavedMessage] = useState('');
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [customization, setCustomization] = useState<DashboardCustomization>(() => loadDashboardCustomization());
  const [editor, setEditor] = useState<EditorState>(null);
  const [form, setForm] = useState({ title: '', category: '', url: '', lines: '', icon: '' });
  const [visiblePanels, setVisiblePanels] = useState({ cards: false, sidebar: false });

  useEffect(() => {
    document.title = 'Configurações - Intranet SENAC PE';
    loadSettings();
  }, []);

  useEffect(() => {
    if (!editor) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setEditor(null);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [editor]);

  const loadSettings = () => {
    const savedNotifications = localStorage.getItem('notifications') !== 'false';
    const savedEmail = localStorage.getItem('emailAlerts') !== 'false';
    setCustomization(loadDashboardCustomization());
    setNotifications(savedNotifications);
    setEmailAlerts(savedEmail);
  };

  const persistCustomization = (next: DashboardCustomization) => {
    if (getUser()?.role?.toLowerCase() !== 'admin') return;
    setCustomization(next);
    saveDashboardCustomization(next);
    showSavedMessage();
  };

  const openEditor = (kind: 'cards' | 'sidebar', index: number | null) => {
    const item = index === null ? null : customization[kind][index];
    setForm({
      title: item ? ('title' in item ? item.title : item.label) : '',
      category: item && 'category' in item ? item.category : '',
      url: item?.url || '',
      icon: item?.icon || '',
      lines: item && 'label' in item ? formatSidebarItems(getSidebarItems(item)) : item?.lines?.join('\n') || '',
    });
    setEditor({ kind, index });
  };

  const saveEditor = () => {
    if (!editor || !form.title.trim()) return;
    const lines = form.lines.split('\n').map((line) => line.trim()).filter(Boolean);
    const next = { ...customization, [editor.kind]: [...customization[editor.kind]] } as DashboardCustomization;
    const current = editor.index === null ? null : next[editor.kind][editor.index];
    const id = current?.id || `custom-${editor.kind}-${Date.now()}`;
    const value = editor.kind === 'cards'
      ? { ...(current || {}), id, icon: form.icon || undefined, title: form.title.trim(), category: form.category.trim() || 'Atalho', url: form.url.trim() || undefined, lines }
      : { ...(current || {}), id, icon: form.icon || undefined, label: form.title.trim(), url: form.url.trim() || undefined, items: current && 'label' in current && form.lines === formatSidebarItems(getSidebarItems(current)) ? current.items : parseSidebarItems(form.lines), lines: current && 'label' in current && form.lines === formatSidebarItems(getSidebarItems(current)) ? current.lines : [] };
    if (editor.index === null) (next[editor.kind] as any[]).push(value);
    else (next[editor.kind] as any[])[editor.index] = value;
    persistCustomization(next);
    setEditor(null);
  };

  const removeItem = (kind: 'cards' | 'sidebar', index: number) => {
    const item = customization[kind][index];
    const title = 'title' in item ? item.title : item.label;
    if (!window.confirm(`Tem certeza que deseja excluir "${title}"? Esta ação não pode ser desfeita.`)) return;
    const next = { ...customization, [kind]: customization[kind].filter((_, itemIndex) => itemIndex !== index) } as DashboardCustomization;
    persistCustomization(next);
    setEditor(null);
  };

  const moveItem = (kind: 'cards' | 'sidebar', index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= customization[kind].length) return;
    const items = [...customization[kind]];
    [items[index], items[targetIndex]] = [items[targetIndex], items[index]];
    persistCustomization({ ...customization, [kind]: items } as DashboardCustomization);
  };

  const toggleItemVisibility = (kind: 'cards' | 'sidebar', index: number) => {
    const next = { ...customization, [kind]: [...customization[kind]] } as DashboardCustomization;
    const item = next[kind][index];
    (next[kind] as any[])[index] = { ...item, visible: item.visible === false };
    persistCustomization(next);
  };

  const handleNotificationsChange = (value: boolean) => {
    setNotifications(value);
    localStorage.setItem('notifications', value.toString());
    showSavedMessage();
  };

  const handleEmailAlertsChange = (value: boolean) => {
    setEmailAlerts(value);
    localStorage.setItem('emailAlerts', value.toString());
    showSavedMessage();
  };

  const showSavedMessage = () => {
    setSavedMessage('Alterações salvas com sucesso!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-7xl mx-auto px-4 py-8">
        <DashboardBackNavigation label="Configurações" />
        <h1 className="text-3xl font-bold text-foreground mb-8">Configurações</h1>

        {/* Mensagem de Sucesso */}
        {savedMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <Check className="w-5 h-5 text-green-600" />
            <span className="text-green-800 font-medium">{savedMessage}</span>
          </div>
        )}

        {/* Notificações */}
        {isAdmin && (
          <div className="rounded-lg p-6 shadow-sm border bg-card mb-6">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-bold text-foreground">Notificações</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-card">
                <div>
                  <p className="font-medium text-foreground">Notificações no Sistema</p>
                  <p className="text-sm text-muted-foreground">Receba alertas dentro da plataforma.</p>
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(e) => handleNotificationsChange(e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-medium">{notifications ? 'Ativado' : 'Desativado'}</span>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-card">
                <div>
                  <p className="font-medium text-foreground">Alertas por Email</p>
                  <p className="text-sm text-muted-foreground">Receba notificações importantes por email.</p>
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => handleEmailAlertsChange(e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-medium">{emailAlerts ? 'Ativado' : 'Desativado'}</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Segurança */}
        <div className="rounded-lg p-6 shadow-sm border bg-card mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Segurança</h2>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-card">
            <div>
              <p className="font-medium text-foreground">Alterar Senha</p>
              <p className="text-sm text-muted-foreground">Atualize sua senha quando necessário.</p>
            </div>
            <button
              onClick={() => setChangePasswordOpen(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-95 transition-colors font-medium"
            >
              Alterar
            </button>
          </div>
        </div>

        {isAdmin && ([
            { kind: 'cards' as const, title: 'Cards da tela principal', description: 'Atalhos exibidos em Manual de Procedimentos.' },
            { kind: 'sidebar' as const, title: 'Botões da sidebar', description: 'Categorias e atalhos do menu lateral.' },
          ]).map((section) => (
          <div key={section.kind} className="mb-8">
            <button
              type="button"
              onClick={() => setVisiblePanels((current) => ({ ...current, [section.kind]: !current[section.kind] }))}
              aria-expanded={visiblePanels[section.kind]}
              className="mb-6 flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground transition-colors hover:opacity-95"
            >
              {visiblePanels[section.kind] ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              <span>{visiblePanels[section.kind] ? 'Ocultar' : 'Mostrar'} {section.title}</span>
            </button>

            {visiblePanels[section.kind] && (
              <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b p-6">
                  <div>
                    <h3 className="text-lg font-semibold">{section.title}</h3>
                    <p className="text-sm text-muted-foreground">{section.description}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{section.kind === 'cards' ? 'Use as setas para alterar a sequência dos cards, da esquerda para a direita e depois para a próxima linha.' : 'Use as setas para mover os itens para cima ou para baixo.'} A ordem é salva automaticamente.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditor(section.kind, null)}
                    className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground transition-colors hover:opacity-95"
                    style={{ marginLeft: 'auto', width: 'auto', flexShrink: 0 }}
                  >
                    <Plus className="h-5 w-5" /> Adicionar
                  </button>
                </div>
                {customization[section.kind].length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">Nenhum item cadastrado.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b bg-muted/50">
                        <tr>
                          <th className="px-6 py-4 text-left font-semibold text-foreground">Nome</th>
                          <th className="px-6 py-4 text-left font-semibold text-foreground">{section.kind === 'cards' ? 'Categoria' : 'Linhas internas'}</th>
                          <th className="px-6 py-4 text-left font-semibold text-foreground">Ícone</th>
                          <th className="px-6 py-4 text-left font-semibold text-foreground">Exibição</th>
                          <th className="px-6 py-4 text-left font-semibold text-foreground"></th>
                        </tr>
                      </thead>
                      <tbody className="striped-table-body divide-y">
                        {customization[section.kind].map((item, index) => {
                          const title = 'title' in item ? item.title : item.label;
                          const visible = item.visible !== false;
                          return (
                            <tr key={item.id} className="transition-colors hover:bg-muted/30">
                              <td className="px-6 py-4 text-left text-foreground">{title}</td>
                              <td className="px-6 py-4 text-left text-foreground">{'category' in item ? item.category : (getSidebarItems(item).map((entry) => typeof entry === 'string' ? entry : entry.title).join(', ') || '-')}</td>
                              <td className="max-w-64 truncate px-6 py-4 text-left text-foreground">{item.icon ? getIcon(item.icon, 'h-5 w-5') : 'Padrão'}</td>
                              <td className="px-6 py-4 text-left text-foreground">{visible ? 'Visível' : 'Oculto'}</td>
                              <td className="px-6 py-4 text-right text-foreground">
                                <div className="inline-flex items-center gap-2">
                                  <button type="button" onClick={() => moveItem(section.kind, index, -1)} disabled={index === 0} className="inline-flex h-8 w-8 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-40" title="Mover para cima" aria-label={`Mover ${title} para cima`}><ArrowUp className="h-4 w-4" /></button>
                                  <button type="button" onClick={() => moveItem(section.kind, index, 1)} disabled={index === customization[section.kind].length - 1} className="inline-flex h-8 w-8 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-40" title="Mover para baixo" aria-label={`Mover ${title} para baixo`}><ArrowDown className="h-4 w-4" /></button>
                                  <button type="button" onClick={() => toggleItemVisibility(section.kind, index)} className="inline-flex h-8 w-8 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary" title={visible ? 'Ocultar item' : 'Mostrar item'} aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${title}`}>{visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
                                  <button type="button" onClick={() => openEditor(section.kind, index)} className="inline-flex h-8 w-8 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary" title="Editar" aria-label={`Editar ${title}`}><Pencil className="h-4 w-4" /></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </main>

      {isAdmin && editor && createPortal(
        <div
          onMouseDown={() => setEditor(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            backgroundColor: 'rgba(15, 23, 42, 0.68)',
            backdropFilter: 'blur(3px)',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customization-editor-title"
            className="dashboard-customization-modal rounded-2xl border bg-card p-6 shadow-2xl"
            style={{ width: 'min(36rem, calc(100vw - 2rem))', maxHeight: 'calc(100vh - 2rem)', overflowY: 'auto' }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="customization-editor-title" className="text-xl font-bold">{editor.index === null ? 'Adicionar' : 'Editar'} {editor.kind === 'cards' ? 'card' : 'botão'}</h2>
              <button type="button" onClick={() => setEditor(null)} className="rounded-full p-2 hover:bg-accent" aria-label="Fechar"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-medium">Título
                <input autoFocus value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1 w-full rounded-lg border bg-background px-3 py-2" placeholder="Nome do atalho" />
              </label>
              {editor.kind === 'cards' && <label className="block text-sm font-medium">Categoria
                <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-1 w-full rounded-lg border bg-background px-3 py-2" placeholder="Ex.: Administrativo" />
              </label>}
              <IconPicker value={form.icon} onChange={(icon) => setForm({ ...form, icon })} />
              <label className="block text-sm font-medium">Link (opcional)
                <input type="url" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} className="mt-1 w-full rounded-lg border bg-background px-3 py-2" placeholder="https://..." />
              </label>
              <label className="block text-sm font-medium">Linhas dentro do mesmo {editor.kind === 'cards' ? 'card' : 'botão'}
                <textarea value={form.lines} onChange={(event) => setForm({ ...form, lines: event.target.value })} className="mt-1 min-h-28 w-full rounded-lg border bg-background px-3 py-2" placeholder={'Digite uma opção por linha\nSegunda opção\nTerceira opção'} />
                <span className="mt-1 block text-xs text-muted-foreground">Use Enter para criar mais de uma linha no mesmo bloco. {editor.kind === 'sidebar' && 'Para agrupar itens, escreva o título entre colchetes, seguido das opções nas próximas linhas.'}</span>
              </label>
            </div>
            <div className="mt-6 flex flex-col gap-4">
              <div>
                {editor.index !== null && (
                  <button type="button" onClick={() => removeItem(editor.kind, editor.index!)} className="w-full px-4 py-2 text-center font-bold text-foreground hover:bg-accent rounded-lg">
                    Excluir botão
                  </button>
                )}
              </div>
              <div className="dashboard-customization-actions">
                <button type="button" onClick={() => setEditor(null)} className="rounded-lg border px-4 py-2 font-medium hover:bg-accent">Cancelar</button>
                <button type="button" onClick={saveEditor} disabled={!form.title.trim()} className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-50">Salvar</button>
              </div>
            </div>
          </div>
        </div>
      , document.body)}

      <Sheet open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <SheetContent
          side="left"
          className="w-[92vw] overflow-y-auto sm:max-w-xl"
          style={{ justifyContent: 'center', alignItems: 'center', padding: '32px 16px', minHeight: '100vh' }}
        >
          <div className="flex w-full items-center justify-center px-4 py-8" style={{ minHeight: 'calc(100vh - 64px)' }}>
            <ChangePasswordForm onClose={() => setChangePasswordOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
