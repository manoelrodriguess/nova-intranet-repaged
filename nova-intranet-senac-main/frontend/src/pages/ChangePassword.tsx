import { useState } from 'react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { CheckCircle, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/de9f178bba049917b4f39f2c73ef8985eeacb3f5.png';
import { api } from '../lib/api';

interface ChangePasswordProps {
  isDarkMode?: boolean;
  onLogout?: () => void;
  onClose?: () => void;
}

export function ChangePasswordForm({ isDarkMode = false, onLogout, onClose }: ChangePasswordProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showFakeSuccess, setShowFakeSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError('A nova senha e a confirmação não conferem.');
      return;
    }
    if (newPassword.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    try {
      setSubmitting(true);
      // Chama a API real do backend para alterar a senha
      await api.changePassword(currentPassword, newPassword);
      
      setSuccess('Senha alterada com sucesso.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowFakeSuccess(true);
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao alterar senha';
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoBack = () => {
    try {
      if (onLogout) {
        onLogout();
      }
      navigate('/login');
    } catch {
      if (onLogout) {
        onLogout();
      }
      window.location.href = '/login';
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
        <div className="w-full max-w-md mx-auto">
          <div className="rounded-2xl shadow-xl p-8 space-y-6 overflow-hidden bg-card border">
          <div>
            {showFakeSuccess ? (
              <div className="text-center py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto animate-scale" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">Senha alterada com sucesso</h3>

                <div className="mt-4">
                  <Button type="button" onClick={() => { try { if (onLogout) onLogout(); navigate('/login'); } catch { if (onLogout) onLogout(); window.location.href = '/login'; } }}>Voltar ao Login</Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Senha atual:</label>
                    <div className="relative">
                      <Input type="password" value={currentPassword} onChange={(e:any) => setCurrentPassword(e.target.value)} className="w-full" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Nova senha:</label>
                    <div className="relative">
                      <Input type="password" value={newPassword} onChange={(e:any) => setNewPassword(e.target.value)} className="w-full" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Confirma nova senha:</label>
                    <div className="relative">
                      <Input type="password" value={confirmPassword} onChange={(e:any) => setConfirmPassword(e.target.value)} className="w-full" />
                    </div>
                  </div>
                </div>

                {error && <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg px-4 py-3 text-sm text-red-700 dark:text-red-200">{error}</div>}
                {success && <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg px-4 py-3 text-sm text-green-700 dark:text-green-200">{success}</div>}

                <div className="pt-4">
                  <Button
                    type="submit"
                    disabled={submitting || currentPassword.length === 0 || newPassword.length < 6}
                    className="w-full password-recovery-submit text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {submitting ? (
                      'Enviando...'
                    ) : (
                      <span className="inline-flex items-center gap-2">Confirmar</span>
                    )}
                  </Button>
                </div>
                {onClose && (
                  <Button type="button" variant="outline" onClick={onClose} className="w-full">
                    Cancelar
                  </Button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChangePassword({ isDarkMode = false, onLogout }: ChangePasswordProps) {
  const navigate = useNavigate();

  return (
    <div className={`min-h-screen bg-background flex flex-col ${isDarkMode ? 'dark' : ''}`}>
      <header className="institutional-header backdrop-blur-md shadow-sm border-b sticky top-0 z-50">
        <div className="w-full px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 pl-2">
              <img src={logo} alt="SENAC PE" className="institutional-header__logo h-12 w-auto" />
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all group"
            >
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full text-white group-hover:scale-110 transition-transform shadow-md">
                <Home className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground">Voltar</span>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8 flex-1 flex items-center justify-center">
        <ChangePasswordForm isDarkMode={isDarkMode} onLogout={onLogout} />
      </main>
    </div>
  );
}
