import { useEffect, useState } from 'react';
import { User, Lock, LogIn, Laptop, Server, Mail, ArrowLeft } from 'lucide-react';
import { DocumentModal } from './DocumentModal';
import logo from 'figma:asset/de9f178bba049917b4f39f2c73ef8985eeacb3f5.png';
import { api } from '../lib/api';

interface LoginSectionProps {
  onLogin: () => void;
}

export function LoginSection({ onLogin }: LoginSectionProps) {
  const [chapa, setChapa] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotMessage, setForgotMessage] = useState('');
  const [isRecoveringPassword, setIsRecoveringPassword] = useState(false);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('resetToken');
    if (token) {
      setResetToken(token);
      setShowForgotPassword(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const resetForgotState = () => {
    setShowForgotPassword(false);
    setEmail('');
    setEmailSent(false);
    setResetToken('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotError(null);
    setForgotMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await api.login({ chapa, password: senha });
      onLogin();
    } catch (err: any) {
      setError('Login inválido. Verifique chapa e senha.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotMessage('');
    setIsRecoveringPassword(true);

    try {
      const response = await api.forgotPassword(email);
      setForgotMessage(response.message);
      setEmailSent(true);

      if (response.resetToken) {
        setResetToken(response.resetToken);
      }
    } catch (err: any) {
      setForgotError(err?.message || 'Não foi possível iniciar a recuperação de senha.');
    } finally {
      setIsRecoveringPassword(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotMessage('');

    if (newPassword.length < 6) {
      setForgotError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotError('A nova senha e a confirmação não conferem.');
      return;
    }

    setIsRecoveringPassword(true);

    try {
      const response = await api.resetPassword(resetToken, newPassword);
      setForgotMessage(response.message || 'Senha redefinida com sucesso.');
      setEmailSent(false);
      setResetToken('');
      setEmail('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setShowForgotPassword(false);
        setForgotMessage('');
      }, 1800);
    } catch (err: any) {
      setForgotError(err?.message || 'Não foi possível redefinir a senha.');
    } finally {
      setIsRecoveringPassword(false);
    }
  };

  if (false && showForgotPassword) {
    return (
      <>
        <div className="flex items-center justify-center px-4 py-12 min-h-[70vh]">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6 min-h-[420px]" style={{ minHeight: '420px' }}>
              <div className="text-center">
                <div className="inline-flex items-center justify-center mb-4">
                  <img src={logo} alt="SENAC PE" className="h-20 w-auto" />
                </div>
                <h1 className="text-2xl font-bold text-slate-800">Bem-vindo</h1>
                <p className="text-slate-600 mt-1">Faça login para continuar</p>
              </div>
              <button
                onClick={resetForgotState}
                className="motion-pressable text-blue-600 hover:underline text-sm font-medium"
              >
                ← Voltar ao login
              </button>
            </div>
          </div>
        </div>
        
        <DocumentModal title={resetToken ? 'Redefinir Senha' : 'Esqueci a Senha'} open={showForgotPassword} onOpenChange={(open) => { if (!open) resetForgotState(); }}>
  <p className="text-sm text-muted-foreground" style={{ marginBottom: '24px' }}>
    {resetToken ? 'Digite e confirme sua nova senha' : 'Digite seu e-mail ou chapa cadastrada'}
  </p>
  <div className="space-y-4">
                {forgotError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700 break-words leading-relaxed">
                    {forgotError}
                  </div>
                )}

                {forgotMessage && !resetToken && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-green-600 font-medium mb-1">Solicitação recebida</div>
                    <p className="text-sm text-green-700">{forgotMessage}</p>
                  </div>
                )}

                {forgotMessage && resetToken && emailSent && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center text-sm text-blue-700">
                    Token validado. Agora cadastre uma nova senha.
                  </div>
                )}

                {forgotMessage && !resetToken ? null : resetToken ? (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Nova senha
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          minLength={6}
                          className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="Digite a nova senha"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Confirmar nova senha
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          minLength={6}
                          className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="Confirme a nova senha"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isRecoveringPassword}
                      className="motion-pressable w-full password-recovery-submit text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-60"
                    >
                      {isRecoveringPassword ? 'Redefinindo...' : 'Redefinir senha'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        E-mail ou chapa
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                          type="text"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="seu.email@senacpe.com.br ou sua chapa"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isRecoveringPassword}
                      className="motion-pressable w-full password-recovery-submit text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-60"
                    >
                      {isRecoveringPassword ? 'Enviando...' : 'Enviar instruções'}
                    </button>
                  </form>
                )}
              </div></DocumentModal>
      </>
    );
  }

  return (
    <>
    <section className="login-hero">
      <div className="login-decoration login-decoration--top" aria-hidden="true" />
      <div className="login-decoration login-decoration--bottom" aria-hidden="true" />
      <div className="login-line login-line--left" aria-hidden="true" />
      <div className="login-line login-line--right" aria-hidden="true" />
      <div className="login-shell">
        <div className="login-brand" aria-label="Senac Intranet">
          <img src={logo} alt="Senac Pernambuco" className="login-brand__logo" />
          <div className="login-brand__divider" aria-hidden="true" />
          <div className="login-brand__name">
            <strong>Intranet</strong>
            <span>Senac Pernambuco</span>
          </div>
        </div>
        <div className="login-card">
          <div className="text-center">
            <h1 className="login-card__title">Bem-vindo</h1>
            <p className="text-slate-600 mt-1">Faça login para continuar</p>
          </div>

          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            <span aria-current="page"
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-medium bg-white text-blue-600 shadow-sm"
            >
              <Laptop className="w-4 h-4" />
              <span>Intranet Nova</span>
            </span>
            <a
              href="https://intranet.pe.senac.br/dr/intranet.net/"
              className="motion-pressable flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-medium text-slate-600 hover:text-slate-800"
            >
              <Server className="w-4 h-4" />
              <span>Intranet Antiga</span>
            </a>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Chapa
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={chapa}
                  onChange={(e) => setChapa(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Digite sua chapa"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Digite sua senha"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-1 text-sm text-red-700 break-words leading-relaxed">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="motion-pressable w-full login-submit text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 group"
            >
              <span>Entrar</span>
              <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="text-center">
            <button
              onClick={() => setShowForgotPassword(true)}
              className="motion-pressable text-sm text-blue-600 hover:underline"
            >
              Esqueceu sua senha?
            </button>
          </div>
        </div>
        <p className="login-footer">© 2026 Senac Pernambuco — Todos os direitos reservados</p>
      </div>
    </section>

    <DocumentModal title={resetToken ? 'Redefinir Senha' : 'Esqueci a Senha'} open={showForgotPassword} onOpenChange={(open) => { if (!open) resetForgotState(); }}>
  <p className="text-sm text-muted-foreground" style={{ marginBottom: '24px' }}>
    {resetToken ? 'Digite e confirme sua nova senha' : 'Digite seu e-mail ou chapa cadastrada'}
  </p>
  <div className="space-y-4">
                {forgotError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700 break-words leading-relaxed">
                    {forgotError}
                  </div>
                )}

                {forgotMessage && !resetToken && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-green-600 font-medium mb-1">Solicitação recebida</div>
                    <p className="text-sm text-green-700">{forgotMessage}</p>
                  </div>
                )}

                {forgotMessage && resetToken && emailSent && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center text-sm text-blue-700">
                    Token validado. Agora cadastre uma nova senha.
                  </div>
                )}

                {forgotMessage && !resetToken ? null : resetToken ? (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Nova senha
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          minLength={6}
                          className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="Digite a nova senha"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        Confirmar nova senha
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          minLength={6}
                          className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="Confirme a nova senha"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isRecoveringPassword}
                      className="motion-pressable w-full password-recovery-submit text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-60"
                    >
                      {isRecoveringPassword ? 'Redefinindo...' : 'Redefinir senha'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">
                        E-mail ou chapa
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                          type="text"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="seu.email@senacpe.com.br ou sua chapa"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isRecoveringPassword}
                      className="motion-pressable w-full password-recovery-submit text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-60"
                    >
                      {isRecoveringPassword ? 'Enviando...' : 'Enviar instruções'}
                    </button>
                  </form>
                )}
              </div></DocumentModal>
    </>
  );
}
