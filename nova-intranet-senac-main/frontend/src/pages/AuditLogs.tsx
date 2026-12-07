import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Header } from '../components/Header';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

interface AuditLogItem {
  id: string;
  user_id: string;
  user_name?: string;
  action: string;
  action_type: string;
  module: string;
  entity: string;
  entity_id: string;
  target_field?: string;
  before_value?: string;
  after_value?: string;
  ip?: string;
  origin?: string;
  created_at: string;
}

function formatAuditDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('pt-BR', { timeZone: 'America/Fortaleza' });
}

export default function AuditLogs() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ userId: '', module: '', actionType: '', fromDate: '', toDate: '' });

  const loadLogs = async () => {
    setLoading(true);
    try {
      const resp = await api.adminListAuditLogs({
        ...filters,
        limit: 200,
      });
      setLogs(resp.data || []);
    } catch (err) {
      console.error('Erro ao buscar auditoria', err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header
        isLoggedIn
        onLogout={async () => { await api.logout(); window.location.href = '/login'; }}
        onLoginClick={() => navigate('/login')}
        logoOnly
        textScale={1}
        onTextScaleChange={() => {}}
      />

      <main className="max-w-7xl mx-auto p-6 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Auditoria do Sistema</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-5">
            <Input
              placeholder="Usuário (ID)"
              value={filters.userId}
              onChange={(e:any) => setFilters((prev) => ({ ...prev, userId: e.target.value }))}
            />
            <Input
              placeholder="Módulo"
              value={filters.module}
              onChange={(e:any) => setFilters((prev) => ({ ...prev, module: e.target.value }))}
            />
            <select
              aria-label="Filtro por tipo de ação"
              className="border rounded-lg px-2 py-2"
              value={filters.actionType}
              onChange={(e:any) => setFilters((prev) => ({ ...prev, actionType: e.target.value }))}
            >
              <option value="">Todas ações</option>
              <option value="CREATE">Criar</option>
              <option value="READ">Consultar</option>
              <option value="UPDATE">Editar</option>
              <option value="DELETE">Excluir</option>
              <option value="ACCESS_DENIED">Acesso negado</option>
            </select>
            <Input
              type="date"
              value={filters.fromDate}
              onChange={(e:any) => setFilters((prev) => ({ ...prev, fromDate: e.target.value }))}
            />
            <Input
              type="date"
              value={filters.toDate}
              onChange={(e:any) => setFilters((prev) => ({ ...prev, toDate: e.target.value }))}
            />
          </CardContent>
          <CardContent className="flex justify-end">
            <Button onClick={loadLogs} className="bg-blue-600 hover:bg-blue-700">Filtrar</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resultados ({logs.length})</CardTitle>
          </CardHeader>
          <CardContent className="overflow-auto">
            {loading ? (
              <div className="text-center py-8">Carregando...</div>
            ) : logs.length === 0 ? (
              <div className="text-center py-8">Nenhum registro encontrado</div>
            ) : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b bg-muted">
                  <tr>
                    <th className="px-2 py-2">Data/Hora</th>
                    <th className="px-2 py-2">Usuário</th>
                    <th className="px-2 py-2">Ação</th>
                    <th className="px-2 py-2">Módulo</th>
                    <th className="px-2 py-2">Campo</th>
                    <th className="px-2 py-2">Antes</th>
                    <th className="px-2 py-2">Depois</th>
                    <th className="px-2 py-2">IP</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b even:bg-slate-50">
                      <td className="px-2 py-1">{formatAuditDate(log.created_at)}</td>
                      <td className="px-2 py-1">{log.user_name ?? log.user_id ?? 'anon'}</td>
                      <td className="px-2 py-1">{log.action}</td>
                      <td className="px-2 py-1">{log.module}</td>
                      <td className="px-2 py-1">{log.target_field}</td>
                      <td className="px-2 py-1 truncate max-w-xs">{log.before_value}</td>
                      <td className="px-2 py-1 truncate max-w-xs">{log.after_value}</td>
                      <td className="px-2 py-1">{log.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </main>

      <div className="max-w-7xl mx-auto p-6 text-sm text-slate-500">
        Exemplo de log:
        <pre className="bg-slate-100 rounded p-3 mt-2 text-xs overflow-auto">
{`{
  dataHora: "26/03/2026 14:15",
  usuario: "admin.manoel",
  acao: "Editar fornecedor",
  campo: "telefone",
  antes: "(81) 3333-2222",
  depois: "(81) 99999-8888",
  modulo: "Compras"
}`}
        </pre>
      </div>
    </div>
  );
}
