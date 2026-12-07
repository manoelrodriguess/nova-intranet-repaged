import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { api } from '../lib/api';

export default function AdminTools() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const resp = await api.adminListTools();
        setTools(resp.data || []);
      } catch (err) {
        setError('Erro ao carregar tools');
      } finally { setLoading(false); }
    })();
  }, []);

  const isValidUrl = (v: string) => {
    if (!v) return true; // optional
    return v.startsWith('#') || v.startsWith('http://') || v.startsWith('https://');
  };

  const createTool = async () => {
          setError(null); setSuccess(null); setSubmitting(true);
          if (form.title.trim().length < 2) {
            setError('Título obrigatório (mínimo 2 caracteres)'); setSubmitting(false); return;
          }
          if (form.url && !isValidUrl(form.url)) {
            setError('URL inválida'); setSubmitting(false); return;
          }
          try {
            await api.adminCreateTool(form);
            setForm({ title: '', url: '', description: '', icon: '', color: '', is_active: true });
            setSuccess('Tool criada com sucesso!');
            const resp = await api.adminListTools();
            setTools(resp.data || []);
          } catch (err: any) {
            setError('Erro ao criar tool: ' + (err?.message || ''));
          } finally { setSubmitting(false); }
        };

        const deleteTool = async (id: string) => {
          setError(null); setSuccess(null);
          try {
            await api.adminDeleteTool(id);
            setTools(prev => prev.filter(t => t.id !== id));
            setSuccess('Tool removida!');
          } catch (err) {
            setError('Erro ao remover tool');
          }
        };

        return (
          <div className="max-w-4xl mx-auto p-4">
            <Card>
              <CardHeader>
                <CardTitle>Administração de Tools</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4">
                  {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
                  {success && <div className="text-green-600 text-sm mb-2">{success}</div>}
                  <div className="grid grid-cols-3 gap-2">
                    <Input placeholder="Título" value={form.title} onChange={(e:any) => { setForm({...form, title: e.target.value}); setError(null); setSuccess(null); }} />
                    <Input placeholder="URL ou #" value={form.url} onChange={(e:any) => { setForm({...form, url: e.target.value}); setError(null); setSuccess(null); }} />
                    <Input placeholder="Ícone (emoji)" value={form.icon} onChange={(e:any) => { setForm({...form, icon: e.target.value}); setError(null); setSuccess(null); }} />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Input placeholder="Descrição" value={form.description} onChange={(e:any) => { setForm({...form, description: e.target.value}); setError(null); setSuccess(null); }} />
                    <Input placeholder="Cor" value={form.color} onChange={(e:any) => { setForm({...form, color: e.target.value}); setError(null); setSuccess(null); }} />
                    <div className="flex items-center gap-2">
                      <label className="text-sm">Ativo</label>
                      <input type="checkbox" checked={form.is_active} onChange={(e:any) => { setForm({...form, is_active: e.target.checked}); setError(null); setSuccess(null); }} />
                      <Button onClick={createTool} disabled={submitting || form.title.trim().length < 2 || !isValidUrl(form.url)}>{submitting ? 'Enviando...' : 'Criar tool'}</Button>
                    </div>
                    {form.title.trim().length > 0 && form.title.trim().length < 2 && <p className="text-xs text-red-600">Título muito curto</p>}
                    {form.url && !isValidUrl(form.url) && <p className="text-xs text-red-600">URL inválida</p>}
                  </div>

                  <div>
                    {loading ? <p>Carregando...</p> : (
                      <div className="space-y-2">
                        {tools.map(t => (
                          <div key={t.id} className="flex items-center justify-between p-2 border rounded bg-card">
                            <div>
                              <p className="font-medium">{t.title} <span className="text-xs text-muted-foreground">{t.url}</span></p>
                              <p className="text-xs text-muted-foreground">{t.description}</p>
                            </div>
                            <div>
                              <Button variant="destructive" onClick={() => deleteTool(t.id)}>Remover</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      }
