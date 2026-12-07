import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '../lib/api';

interface Session {
  id: string;
  created_at?: string;
  expires_at?: string;
  revoked_at?: string;
}

interface User {
  id?: string;
  name: string;
  chapa?: string;
  email?: string;
}

interface SessionsPageProps {
}

function formatDate(value?: string) {
  if (!value) return 'Nao informado';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR');
}

export default function Sessions({}: SessionsPageProps) {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const userResp = await api.me();
        const currentUser = userResp?.data || userResp?.user || userResp;
        if (currentUser) {
          setUser({
            id: currentUser.id || currentUser.chapa,
            name: currentUser.name || 'Usuario',
            chapa: currentUser.chapa || currentUser.id,
            email: currentUser.email,
          });
        }

        const resp = await api.meSessions();
        const rows = Array.isArray(resp?.data) ? resp.data : Array.isArray(resp) ? resp : [];
        setSessions(rows);
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleRevoke = async (sessionId: string) => {
    try {
      await api.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      console.error('Erro ao revogar sessao:', err);
      alert('Erro ao revogar sessao');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 pt-4">
        <button type="button" className="rounded-lg border bg-card px-3 py-2 text-sm" onClick={() => navigate('/dashboard')}>Voltar</button>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-2">Sessões Ativas</h1>
          {user && (
            <p className="text-muted-foreground">
              Usuario: <span className="font-semibold">{user.name}</span> {user.chapa || ''}
            </p>
          )}
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-95 transition-colors font-medium"
          >
            {showHistory ? (
              <>
                <EyeOff className="w-5 h-5" />
                <span>Ocultar Historico</span>
              </>
            ) : (
              <>
                <Eye className="w-5 h-5" />
                <span>Mostrar Historico</span>
              </>
            )}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Carregando sessoes...</p>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Nenhuma sessao encontrada.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session, idx) => {
              const isCurrent = idx === 0 && !session.revoked_at;
              const shouldDisplay = showHistory || isCurrent;

              if (!shouldDisplay) return null;

              return (
                <div key={session.id} className={`p-5 rounded-lg border ${isCurrent ? 'bg-accent/20 border-accent' : 'bg-card'}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <p className="font-semibold text-base">ID: {session.id}</p>
                        {isCurrent && <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded">ATUAL</span>}
                      </div>
                      <div className="text-sm space-y-2 text-muted-foreground">
                        <p>
                          <span className="font-medium">Criada em:</span> {formatDate(session.created_at)}
                        </p>
                        <p>
                          <span className="font-medium">Expira em:</span> {formatDate(session.expires_at)}
                        </p>
                        {session.revoked_at && !isCurrent && (
                          <p className="text-red-600 font-medium">
                            <span>Revogada em:</span> {formatDate(session.revoked_at)}
                          </p>
                        )}
                        {isCurrent && (
                          <p className="text-sm text-green-600 font-medium">Este e o dispositivo atual</p>
                        )}
                      </div>
                    </div>

                    <div>
                      {!isCurrent && !session.revoked_at ? (
                        <button
                          onClick={() => {
                            if (confirm('Deseja revogar esta sessao? Isso fara logout naquele dispositivo.')) {
                              handleRevoke(session.id);
                            }
                          }}
                          className="ml-4 px-5 py-2 bg-destructive text-destructive-foreground rounded-lg hover:opacity-95 transition-colors text-sm font-medium whitespace-nowrap"
                        >
                          Revogar
                        </button>
                      ) : (
                        <button className="ml-4 px-4 py-2 bg-muted text-muted-foreground rounded-lg text-sm font-medium cursor-not-allowed" disabled>
                          {isCurrent ? 'Atual' : 'Revogada'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
