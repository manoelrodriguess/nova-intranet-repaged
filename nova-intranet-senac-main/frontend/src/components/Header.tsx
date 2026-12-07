import { Users, Mail, Phone, MessageSquare, FileText, Search, User, LogOut, Home } from 'lucide-react';
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthenticatedHeaderContext } from './AuthenticatedHeaderContext';
import { getUser } from '../lib/api';
import logo from 'figma:asset/de9f178bba049917b4f39f2c73ef8985eeacb3f5.png';

const QUICK_LINKS = [
  { label: 'Portal RH', icon: Users, url: 'https://www3.pe.senac.br/RM/web/app/RH/PortalMeuRH/#/login' },
  { label: 'WebMail', icon: Mail, url: 'https://outlook.office.com/mail/' },
  { label: 'Ramais', icon: Phone, url: '' },
  { label: 'SEI', icon: FileText, url: 'https://seisenac.df.senac.br/sip/login.php?sigla_orgao_sistema=Senac-DF&sigla_sistema=SEI&infra_url=L3NlaS8=' },
  { label: 'Senac Mais', icon: MessageSquare, url: 'https://intranet.pe.senac.br/dr/intranet.net/documentos/gercom/senac_mais_faq.pdf' },
] as const;

interface HeaderProps {
  isLoggedIn: boolean;
  onLogout: () => void;
  onLoginClick?: () => void;
  onBackClick?: () => void;
  showBackButton?: boolean;
  logoOnly?: boolean;
  mode?: 'auto' | 'public' | 'authenticated';
  showIntranetBrand?: boolean;
  textScale?: number;
  onTextScaleChange?: (scale: number) => void;
}

export function Header({
  isLoggedIn,
  onLogout,
  onLoginClick,
  onBackClick,
  showBackButton = false,
  logoOnly = false,
  mode = 'auto',
  showIntranetBrand = false,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const hasAuthenticatedHeader = useContext(AuthenticatedHeaderContext);
  const currentUser = getUser();
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';
  const showAuthenticatedHeader = mode === 'authenticated' || (mode === 'auto' && isLoggedIn);

  if (hasAuthenticatedHeader) return null;

  if (logoOnly) {
    return (
      <header className="site-public-header mb-8 bg-white shadow-sm border-b border-slate-200/50 sticky top-0 z-50">
        <div className="w-full pl-10 pr-16 lg:pl-14 lg:pr-20 xl:pl-16 xl:pr-24 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-shrink-0 pl-4 lg:pl-8 xl:pl-12">
              <img src={logo} alt="SENAC PE" className="h-12 w-auto" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="site-public-header mb-8 bg-white shadow-sm border-b border-slate-200/50 sticky top-0 z-50">

      {/* Container com espaçamento maior e sem max-width */}
      <div className="w-full pl-10 pr-16 lg:pl-14 lg:pr-20 xl:pl-16 xl:pr-24 py-3">
        <div className="flex items-center justify-between gap-6">

          {/* LOGO */}        
          <div className="site-public-header__brand flex items-center flex-shrink-0 pl-4 lg:pl-8 xl:pl-12">
            <img src={logo} alt="SENAC PE" className="h-12 w-auto" />
            {showIntranetBrand && (
              <div className="site-public-header__signature" aria-label="Intranet Senac Pernambuco">
                <span className="site-public-header__divider" aria-hidden="true" />
                <span className="site-public-header__signature-text">
                  <strong>Intranet</strong>
                  <small>SENAC PERNAMBUCO</small>
                </span>
              </div>
            )}
          </div>  

          {/* SEARCH BAR (somente logado) */}
          {showAuthenticatedHeader && (
            <div className="flex-1 max-w-xl mx-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar sistemas..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-orange-500 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          )}

          {/* GRUPO DE ÍCONES / LOGIN */}
          <div className="flex items-center gap-4 ml-auto">

            {showAuthenticatedHeader ? (
              <>
                <div className="h-6 w-px bg-slate-300 mx-1" />

                {isAdmin && (
                  <button
                    onClick={() => navigate('/admin/users')}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-700 font-medium"
                    title="Cadastro de usuários"
                  >
                    <Users className="w-5 h-5" />
                    <span className="hidden lg:inline">Usuários</span>
                  </button>
                )}

                <button
                  onClick={onLogout}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-red-600 font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden lg:inline">Sair</span>
                </button>
              </>
            ) : showBackButton ? (
              <button
                onClick={onBackClick}
                className="flex flex-col items-center gap-1 px-8 py-2 rounded-lg hover:bg-slate-100 transition-all group"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-full group-hover:scale-110 transition-transform shadow-md bg-gradient-to-br from-slate-600 to-slate-700">
                  <Home className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900">Voltar</span>
              </button>
            ) : (
              <div className="menu-top flex items-center justify-end gap-6 pr-6 lg:pr-12">
                {/* Acessar Intranet */}
                <button
                  onClick={onLoginClick}
                  className="intranet-access-button flex items-center gap-2 rounded-xl px-5 py-3 transition-colors group"
                >
                  <div className="flex items-center justify-center">
                    <User className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900">
                    Acessar
                  </span>
                </button>

                {/* OUTROS LINKS */}
                {QUICK_LINKS.map((item) => {
                  const Icon = item.icon;
                  if (item.url) {
                    return (
                      <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 hover:bg-slate-100 transition-colors"
                        title={item.label}
                      >
                        <Icon className="w-7 h-7 text-teal-600 group-hover:text-teal-700" />
                        <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900 whitespace-nowrap">
                          {item.label}
                        </span>
                      </a>
                    );
                  } else {
                    return (
                      <button
                        key={item.label}
                        onClick={() => window.location.href = '/ramais'}
                        className="group flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 hover:bg-slate-100 transition-colors"
                        title={item.label}
                      >
                        <Icon className="w-7 h-7 text-teal-600 group-hover:text-teal-700" />
                        <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900 whitespace-nowrap">
                          {item.label}
                        </span>
                      </button>
                    );
                  }
                })}
              </div>
            )}

          </div>
        </div>
      </div>
    </header>
  );
}

function NavItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="flex items-center gap-2 px-4 py-3 rounded-t-lg hover:bg-white transition-colors text-slate-700 hover:text-blue-600 whitespace-nowrap">
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
