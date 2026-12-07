import { DocumentTypeBadge } from '../DocumentTypeBadge';
import { getIcon } from '../../lib/iconMapper';
import { getSidebarItems } from '../../lib/sidebarItems';
import { DashboardProcedureCard } from './DashboardProcedureCard';
import { DocumentModal } from '../DocumentModal';
import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Search,
  FileText,
  BookOpen,
  User,
  Settings,
  LogOut,
  LayoutGrid,
  Globe,
  Scale,
  ShieldCheck,
  Users,
  Building2,
  GraduationCap,
  Briefcase,
  Languages,
  MoreHorizontal,
  ClipboardCheck,
  Bell,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Phone,
  Lightbulb,
  DollarSign,
  Star,
  Clock,
  AlertCircle,
  Zap,
  Plus,
  Pencil
} from 'lucide-react';
import CorporateCalendar from '../../pages/CorporateCalendar';
import { ChangePasswordForm } from '../../pages/ChangePassword';
import { AddDocumentForm } from '../../pages/AddDocument';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
  import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../ui/accordion';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '../ui/dropdown-menu';
import { api, getUser } from '../../lib/api';
import { AuthenticatedHeaderContext } from '../AuthenticatedHeaderContext';
import { resolveToolUrl } from '../../lib/toolLinks';
import { includesSearchText, normalizeSearchText } from '../../lib/search';
import {
  DASHBOARD_CUSTOMIZATION_EVENT,
  loadDashboardCustomization,
  type DashboardCustomization,
} from '../../lib/dashboardCustomization';
import { jsPDF } from 'jspdf';
import logo from 'figma:asset/de9f178bba049917b4f39f2c73ef8985eeacb3f5.png';

type NotificationItem = {
  id: string;
  title: string;
  body?: string | null;
  type?: string | null;
  icon?: string | null;
  created_at?: string;
};

type DashboardDocument = {
  id: string;
  title: string;
  description?: string;
  size: string;
  date: string;
  url?: string;
  docType?: string;
};

export function PostLoginDashboard({ onLogout, children }: { onLogout: () => void; children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [docsSearchQuery, setDocsSearchQuery] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname.replace(/\/+$/, '').toLowerCase();
  const isDashboard = path === '/dashboard';
  const isAgenda = path === '/agenda';
  const pathname = location.pathname;

  useLayoutEffect(() => {
    const scrollContainer = document.scrollingElement;
    if (scrollContainer) scrollContainer.scrollTop = 0;
  }, [pathname]);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentManualIds, setRecentManualIds] = useState<string[]>([]);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [clearedNotificationIds, setClearedNotificationIds] = useState<Set<string>>(new Set());
  const [showNotificationHistory, setShowNotificationHistory] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<any[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);
  const [editingDashboardDoc, setEditingDashboardDoc] = useState<DashboardDocument | null>(null);
  const [editDocumentForm, setEditDocumentForm] = useState({ title: '', url: '', docType: 'PDF' });
  const [dashboardDocuments, setDashboardDocuments] = useState<DashboardDocument[]>([
    { id: 'demo-relatorio-2025', title: 'Relatório de Atividades 2025.pdf', size: '2.4 MB', date: '12/01/2026', docType: 'PDF' },
    { id: 'demo-pdti-2025', title: 'Documentação PDTI 2025.pdf', size: '1.8 MB', date: '10/01/2026', docType: 'PDF' },
  ]);
  const [dashboardCustomization, setDashboardCustomization] = useState<DashboardCustomization>(() => loadDashboardCustomization());

  useEffect(() => {
    const reload = () => setDashboardCustomization(loadDashboardCustomization());
    window.addEventListener('storage', reload);
    window.addEventListener(DASHBOARD_CUSTOMIZATION_EVENT, reload);
    return () => {
      window.removeEventListener('storage', reload);
      window.removeEventListener(DASHBOARD_CUSTOMIZATION_EVENT, reload);
    };
  }, []);

  // Controle de grupos internos (ex: DEP) - chave: "Categoria::index"
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const toggleGroup = (key: string) => setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    setIsSidebarOpen(false);
    setShowNotifications(false);
    setInternalSearchQuery('');
  }, [location.key]);

  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  // current logged user
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; role?: string } | null>(null);
  const [profileAvatar, setProfileAvatar] = useState('');

  useEffect(() => {
    let cancelled = false;
    let avatarKey: string | undefined;
    const reloadAvatar = () => {
      if (!cancelled && avatarKey) {
        setProfileAvatar(localStorage.getItem(avatarKey) || '');
      }
    };
    const loadAvatar = async () => {
      try {
        const response = await api.me();
        const user = response && (response.user || response.data || response);
        const identifier = user?.chapa || user?.id;
        if (identifier) {
          avatarKey = `profile-avatar:${identifier}`;
          reloadAvatar();
        }
      } catch (error) {
        console.error('Erro ao carregar a foto de perfil:', error);
      }
    };
    loadAvatar();
    window.addEventListener('storage', reloadAvatar);
    return () => {
      cancelled = true;
      window.removeEventListener('storage', reloadAvatar);
    };
  }, []);

  useEffect(() => {
    const u = getUser();
    setCurrentUser(u);
  }, []);

  const clearedNotificationsKey = `cleared-notifications:${currentUser?.id || 'anonymous'}`;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(clearedNotificationsKey);
      const ids = stored ? JSON.parse(stored) : [];
      setClearedNotificationIds(new Set(Array.isArray(ids) ? ids : []));
    } catch {
      setClearedNotificationIds(new Set());
    }
  }, [clearedNotificationsKey]);

  const effectiveSearchQuery = internalSearchQuery;

  const getInitials = (name?: string) => {
    if (!name?.trim()) return 'U';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const firstName = currentUser?.name?.split(' ')[0] || 'Usuário';
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';
  const dashboardSector = (currentUser as any)?.sector_name || 'Documentos Gerais';

  const openAddDocumentModal = () => {
    setIsDocsOpen(false);
    window.setTimeout(() => setAddDocumentOpen(true), 80);
  };

  const openDocumentEditor = (doc: DashboardDocument) => {
    setIsDocsOpen(false);
    window.setTimeout(() => {
      setEditDocumentForm({
        title: doc.title,
        url: doc.url || '',
        docType: doc.docType || 'PDF',
      });
      setEditingDashboardDoc(doc);
    }, 80);
  };

  const saveDashboardDocument = async () => {
    if (!editingDashboardDoc || !editDocumentForm.title.trim()) return;
    if (!editingDashboardDoc.id.startsWith('demo-')) {
      await api.adminUpdateDocument(editingDashboardDoc.id, {
        title: editDocumentForm.title.trim(),
        url: editDocumentForm.url || null,
        docType: editDocumentForm.docType,
        type: 'DOCUMENT',
      });
    }
    setDashboardDocuments((docs) => docs.map((doc) => doc.id === editingDashboardDoc.id
      ? { ...doc, ...editDocumentForm, title: editDocumentForm.title.trim() }
      : doc));
    setEditingDashboardDoc(null);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Carregar favoritos do backend
  useEffect(() => {
    async function loadFavorites() {
      try {
        setIsLoadingFavorites(true);
        const favoritesData = await api.listFavorites();
        console.log('Loaded favorites from backend:', favoritesData);
        const favoritesIds = favoritesData?.data?.map((fav: any) => fav.id) || [];
        console.log('Extracted favorite IDs:', favoritesIds);
        setFavorites(favoritesIds);
      } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
        setFavorites([]);
      } finally {
        setIsLoadingFavorites(false);
      }
    }
    loadFavorites();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      try {
        const response = await api.listNotifications();
        if (!active) return;
        setNotifications(Array.isArray(response?.data) ? response.data : []);
      } catch (error) {
        console.error('Erro ao carregar notificações:', error);
        if (active) setNotifications([]);
      }
    }

    loadNotifications();
    const interval = window.setInterval(loadNotifications, 30_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [showNotifications]);

  // Efeito para salvar favoritos
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Simulação de sugestões de busca
  useEffect(() => {
    if (internalSearchQuery.trim()) {
      const query = normalizeSearchText(internalSearchQuery);
      const allItems = [
        ...manualProcedures.map(p => ({ ...p, type: 'manual' })),
        { title: 'Relatório de Atividades 2025.pdf', category: 'Documentos', type: 'document', icon: FileText },
        { title: 'Documentação PDTI 2025.pdf', category: 'Documentos', type: 'document', icon: FileText },
      ];
      
      const filtered = allItems.filter(item =>
        includesSearchText(item.title, query) ||
        includesSearchText(item.category, query)
      ).slice(0, 5);
      
      setSearchSuggestions(filtered);
      setShowSearchDropdown(true);
    } else {
      setSearchSuggestions([]);
      setShowSearchDropdown(false);
    }
  }, [internalSearchQuery]);

  const baseCategories = [
    { label: 'SENAC MAIS.', icon: Globe, color: 'text-yellow-600' },
    { label: 'ASSESSORIA JURÍDICA', icon: Scale, color: 'text-yellow-600' },
    { label: 'CIPA', icon: ShieldCheck, color: 'text-yellow-600' },
    { label: 'DOCUMENTOS', icon: FileText, color: 'text-orange-600' },
    { label: 'GPC', icon: Users, color: 'text-purple-600' },
    { label: 'GDI', icon: LayoutGrid, color: 'text-indigo-600' },
    { label: 'DEP', icon: Building2, color: 'text-cyan-600' },
    { label: 'SISTEMA DE DIÁRIAS', icon: Clock, color: 'text-cyan-600' },
    { label: 'GTI', icon: Settings, color: 'text-yellow-600' },
    { label: 'FACULDADE', icon: GraduationCap, color: 'text-blue-800' },
    { label: 'GSI', icon: ShieldCheck, color: 'text-yellow-600' },
    { label: 'GCF', icon: FileText, color: 'text-emerald-600' },
    { label: 'GLC', icon: Briefcase, color: 'text-amber-600' },
    { label: 'DAF', icon: Building2, color: 'text-yellow-600' },
    { label: 'IDIOMAS', icon: Languages, color: 'text-pink-600' },
    { label: 'OUTROS', icon: MoreHorizontal, color: 'text-yellow-600' },
    { label: 'PSG', icon: Lightbulb, color: 'text-yellow-600' },
    { label: 'DESEMPENHO', icon: ClipboardCheck, color: 'text-teal-600' },
  ];

  const categories = dashboardCustomization.sidebar.filter((item) => item.visible !== false).map((item) => {
    const original = baseCategories.find((category) => category.label === (item.sourceLabel || item.label));
    return { ...item, icon: item.icon ? ((props: { className?: string }) => getIcon(item.icon, props.className)) : original?.icon || LayoutGrid, color: original?.color || 'text-blue-600' };
  });


  const baseManualProcedures = [
    // IMPORTANT: these IDs must match the `tools.id` values in the database (CHAR(26)).
    // If they don't match, the favorites FK (favorites.tool_id -> tools.id) will fail.
    // IDs são do seed data no backend/src/seed.js, mas slugs são dos dados originais
    { id: '01KP3RAP1TTVFX0SX8172QF6CW', title: 'Diretoria de Adm e Finanças', slug: 'adm-financas', category: 'Administrativo', icon: Building2 },
    { id: '01KP3RAP208TJZNAW2XZ6VN7C5', title: 'Diretoria de Educação Profissional', slug: 'educacao-profissional', category: 'Educação', icon: GraduationCap },
    { id: '01KP3RAP26MHBG3CQWBBZQKH3Z', title: 'Gerência de Tecnologia da Informação', slug: 'tecnologia-informacao', category: 'TI', icon: Settings },
    { id: '01KP3RAP2BVED9FE186B3VNX99', title: 'Documentação PDTI/CODETI', slug: 'pdti-codeti', category: 'Documentos', icon: FileText },
    { id: '01KP3RAP2JGJ598FEZHD4KMN7P', title: 'Gerência de Licitação e Compras', slug: 'licitacao-compras', category: 'Suprimentos', icon: Briefcase },
    { id: '01KP3RAP2QJ1H285319QXGEH0D', title: 'Gerência de Contabilidade e Finanças', slug: 'contabilidade-financas', category: 'Financeiro', icon: DollarSign },
    { id: '01KP3RAP2W5AYRS1601NQ115AM', title: 'Gerência de Pessoas e Cultura', slug: 'pessoas-cultura', category: 'RH', icon: Users },
    { id: '01KP3RAP3117DPYNPJQ50ACEGY', title: 'Gerência de Serviços e Infraestrutura', slug: 'servicos-infraestrutura', category: 'Infra', icon: Settings },
    { id: '01KP3RAP38V8PMXXD55ACRFJGS', title: 'Conselho Regional', slug: 'institucional', category: 'Institucional', icon: ShieldCheck },
    { id: '01KP3RAP3EQ1HDEJ6HZR1DQJNG', title: 'Gerência de Planejamento e Gestão', slug: 'planejamento-gestao', category: 'Gestão', icon: LayoutGrid },
    { id: '01KP3RAP3MWY5MNMG07BKETYNZ', title: 'Unidades Operacionais', slug: 'unidades-operacionais', category: 'Operacional', icon: Building2 },
    { id: '01KP3RAP3S91JC2HQ2JV3814P7', title: 'Central de Atendimento Senac', slug: 'central-atendimento-cas', category: 'Atendimento', icon: Users },
    { id: '01KP3RAP3Z9YXJ5H4E6B53F6DR', title: 'Central de Oportunidades do Egresso', slug: 'central-oportunidades-egresso', category: 'Egresso', icon: FileText },
    { id: '01KP3RAP4ERJGTENTF73FESQ2S', title: 'Escritório de Inovação', slug: 'escritorio-inovacao', category: 'Inovação', icon: Lightbulb },
  ];

  const manualProcedures = dashboardCustomization.cards.filter((item) => item.visible !== false).map((item) => {
    const original = baseManualProcedures.find((card) => card.id === item.id);
    return { ...item, icon: original?.icon || LayoutGrid };
  });

  const toggleFavorite = async (toolId: string) => {
    console.log('Toggling favorite (toggle endpoint):', { toolId, currentFavorites: favorites });

    try {
      const result = await api.toggleFavorite(toolId);
      console.log('Toggle result:', result);

      if (result?.action === 'added') {
        setFavorites(prev => (prev.includes(toolId) ? prev : [...prev, toolId]));
      } else if (result?.action === 'removed') {
        setFavorites(prev => prev.filter(id => id !== toolId));
      }
    } catch (error) {
      console.error('Erro ao alternar favorito:', error);
    }
  };

  const isFavorite = (toolId: string) => favorites.includes(toolId);

  const favoritesProcedures = manualProcedures.filter(p => isFavorite(p.id));

  const notificationIconMap: Record<string, typeof Bell> = {
    FileText,
    Zap,
    Phone,
    AlertCircle,
    Bell,
  };

  const getNotificationIcon = (notification: NotificationItem) => {
    if (notification.icon && notificationIconMap[notification.icon]) {
      return notificationIconMap[notification.icon];
    }
    if (notification.type === 'document') return FileText;
    if (notification.type === 'update') return Zap;
    if (notification.type === 'ramal') return Phone;
    return AlertCircle;
  };

  const formatNotificationTime = (createdAt?: string) => {
    if (!createdAt) return 'Agora';
    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return 'Agora';
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Fortaleza',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date).replace(',', ' às');
  };

  const recentItemsStatic = [
    { title: 'Gerência de Tecnologia da Informação', category: 'TI' },
    { title: 'Documentação PDTI/CODETI', category: 'Documentos' },
    { title: 'Gerência de Pessoas e Cultura', category: 'RH' },
  ];

  void recentItemsStatic;

  const recentStorageKey = `recent-manual-access:${currentUser?.id || 'anonymous'}`;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(recentStorageKey);
      const parsed = stored ? JSON.parse(stored) : [];
      setRecentManualIds(Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []);
    } catch {
      setRecentManualIds([]);
    }
  }, [recentStorageKey]);

  const recordRecentManualAccess = (toolId: string) => {
    setRecentManualIds((prev) => {
      const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 6);
      localStorage.setItem(recentStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const openManualProcedure = (item: typeof manualProcedures[number]) => {
    recordRecentManualAccess(item.id);
    if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    } else if (item.slug) {
      navigate(`/manual/${item.slug}`);
    }
  };

  const recentItems = recentManualIds
    .map((id) => manualProcedures.find((item) => item.id === id))
    .filter(Boolean)
    .slice(0, 3) as typeof manualProcedures;

  const visibleNotifications = notifications.filter((notif) => !clearedNotificationIds.has(notif.id));
  const displayedNotifications = showNotificationHistory ? notifications : visibleNotifications;

  const clearNotifications = () => {
    setClearedNotificationIds((prev) => {
      const next = new Set(prev);
      notifications.forEach((notif) => next.add(notif.id));
      localStorage.setItem(clearedNotificationsKey, JSON.stringify(Array.from(next)));
      return next;
    });
    setShowNotificationHistory(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-30 md:hidden motion-fade-in"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Layout Container */}
      <div className={`app-authenticated-layout flex min-h-screen w-full ${isSidebarOpen ? 'dashboard-sidebar-expanded' : 'dashboard-sidebar-collapsed'}`}>
        {/* Sidebar - Mobile Drawer / Desktop Static */}
        {isSidebarOpen && createPortal(<aside
          className={`${
            isSidebarOpen
              ? 'fixed inset-y-0 left-0 z-[60] flex w-56 translate-x-0 md:w-64 shadow-2xl'
              : 'hidden md:flex md:w-20'
          } md:translate-x-0 border-r transition-[width,transform] duration-300 ease-out flex-col min-h-0 app-user-sidebar dashboard-sidebar ${isSidebarOpen ? 'dashboard-sidebar--expanded' : 'dashboard-sidebar--collapsed'}`}>
        <div className="app-user-sidebar__brand p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img src={logo} alt="Senac Pernambuco" className="h-10 w-auto object-contain" />
            {isSidebarOpen && (
              <div className="min-w-0">
                <span className="block font-bold text-slate-800 text-lg tracking-tight">INTRANET</span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Senac Pernambuco</span>
              </div>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`text-slate-500 shrink-0`}
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        <ScrollArea className="flex-1 min-h-0 w-full" data-slot="sidebar-content">
          <div className="space-y-1 py-2 px-2">
            <button type="button" onClick={() => navigate('/dashboard')} className="motion-pressable flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-card/50">
              <LayoutGrid className="h-5 w-5 shrink-0 text-blue-600" /> Dashboard
            </button>
            {categories.map((cat, i) => {
              // Special handling for DEP and GCF - navigate instead of expand
              if ((cat.sourceLabel || cat.label) === 'DEP' && cat.items === undefined && cat.lines.length === 0 && !cat.url) {
                return (
                  <button
                    key={i}
                    onClick={() => navigate('/dep')}
                    className="motion-pressable w-full px-3 py-2.5 rounded-lg transition-all group flex items-center gap-3 text-muted-foreground hover:bg-card/50 border-b last:border-b-0 border-none hover:underline"
                  >
                    <cat.icon className={`w-5 h-5 shrink-0 ${cat.color} group-hover:scale-110 transition-transform`} />
                    {isSidebarOpen && <span className="text-sm font-medium line-clamp-3 whitespace-normal text-foreground">{cat.label}</span>}
                  </button>
                );
              }

              if ((cat.sourceLabel || cat.label) === 'GCF' && cat.items === undefined && cat.lines.length === 0 && !cat.url) {
                return (
                  <button
                    key={i}
                    onClick={() => navigate('/gcf')}
                    className="motion-pressable w-full px-3 py-2.5 rounded-lg transition-all group flex items-center gap-3 text-muted-foreground hover:bg-card/50 border-b last:border-b-0 border-none hover:underline"
                  >
                    <cat.icon className={`w-5 h-5 shrink-0 ${cat.color} group-hover:scale-110 transition-transform`} />
                    {isSidebarOpen && <span className="text-sm font-medium line-clamp-3 whitespace-normal text-foreground">{cat.label}</span>}
                  </button>
                );
              }

              // Regular accordion for other categories
              return (
              <Accordion type="single" collapsible key={i}>
                <AccordionItem value={`cat-${i}`} className="border-none">
                  <AccordionTrigger showChevron={false} className={`motion-pressable w-full px-3 py-2.5 rounded-lg transition-all group flex items-center justify-between text-muted-foreground hover:bg-card/50`}>
                    <div className="flex items-center gap-3">
                      <cat.icon className={`w-5 h-5 shrink-0 ${cat.color} group-hover:scale-110 transition-transform`} />
                      {isSidebarOpen && <span className="text-sm font-medium line-clamp-3 whitespace-normal text-foreground">{cat.label}</span>}
                    </div>
                  </AccordionTrigger>

                  <AccordionContent className="bg-transparent px-3 pb-2">
                    <div className="flex flex-col pl-7">
                      {getSidebarItems(cat).map((it: any, j) => {
                        // grouped structure: { title, items: [] }
                        if (typeof it === 'object' && Array.isArray(it.items)) {
                          const key = `${cat.id}::${j}`;
                          const open = !!openGroups[key];
                              return (
                            <div key={j} className="py-1 w-full">
                              <button
                                onClick={() => toggleGroup(key)}
                                className={`motion-pressable w-full text-left text-[11px] py-1 rounded flex items-center ${open ? 'font-medium text-blue-700' : 'text-muted-foreground hover:text-blue-600'}`}
                              >
                                <span className="inline-block w-3 text-[12px]">{open ? '▾' : '▸'}</span>
                                <span className="truncate">{it.title}</span>
                              </button>
                              {open && (
                                <div className="pl-4 mt-1 flex flex-col motion-pop-in">
                                  <button
                                    onClick={() => navigate(`/add-document?sectorName=${encodeURIComponent(it.title)}`)}
                                    className="text-left text-[10px] py-1 text-blue-600 hover:text-blue-800 hover:underline font-medium mb-1"
                                  >
                                    + Adicionar Documento
                                  </button>
                                  {it.items.map((sub: string, k: number) => {
                                    let href = resolveToolUrl(sub);
                                    // Custom link for Catálogo Uniformes Senac/PE
                                    if (sub === 'Catálogo Uniformes Senac/PE') {
                                      href = resolveToolUrl('Coordenação de Contratos');
                                    }
                                    return href && href !== '#' ? (
                                      <a key={k} href={href} target="_blank" rel="noopener noreferrer" className="text-left text-[11px] py-1 text-slate-600 hover:text-blue-600 hover:underline">• {sub}</a>
                                    ) : (
                                      <button key={k} className="text-left text-[11px] py-1 text-slate-600 hover:text-blue-600 hover:underline">• {sub}</button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        }

                        if ((cat.sourceLabel || cat.label) === 'SISTEMA DE DIÁRIAS') {
                          return (
                            <button key={j} className="text-left text-[11px] py-1 text-muted-foreground hover:text-blue-600 hover:underline">• {it}</button>
                          );
                        }

                        const href = cat.url || resolveToolUrl(it);
                                      return href && href !== '#' ? (
                          <a key={j} href={href} target="_blank" rel="noopener noreferrer" className="text-left text-[11px] py-1 text-muted-foreground hover:text-blue-600 hover:underline">• {it}</a>
                        ) : (
                          <button key={j} className="text-left text-[11px] py-1 text-muted-foreground hover:text-blue-600 hover:underline">• {it}</button>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              );
            })}
            <div className="my-2 py-1 border-t border" />
            <button 
              onClick={() => setChangePasswordOpen(true)}
              className={`motion-pressable w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-teal-600 hover:bg-black/10 transition-all`}
            >
              <Settings className="w-5 h-5 shrink-0 text-teal-600" />
              {isSidebarOpen && <span className="text-sm font-medium truncate">Alterar senha</span>}
            </button>


            <button 
              onClick={onLogout}
              className={`motion-pressable w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:shadow-md hover:bg-red-50 transition-all`}
            >
              <LogOut className="w-5 h-5 shrink-0 text-red-600" />
              {isSidebarOpen && <span className="text-sm font-semibold text-red-600">Sair do Sistema</span>}
            </button>
          </div>
        </ScrollArea>
      </aside>, document.body)}

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 ${isSidebarOpen ? 'md:pointer-events-auto pointer-events-none' : ''}`}>
        {/* Header */}
        <header className={`post-login-header h-20 border-b flex items-center justify-between px-4 md:px-8 sticky top-0 z-50 shrink-0`}>
          {/* Botão para reabrir a sidebar em qualquer tamanho de tela. */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`post-login-menu-toggle motion-pressable p-2 rounded-lg text-muted-foreground transition-all`}
            style={{ background: 'transparent' }}
            aria-label="Abrir menu lateral"
            aria-expanded={isSidebarOpen}
          >
            <Menu className="w-7 h-7" />
          </button>

          {isDashboard && <div className="dashboard-header-search mx-3 flex w-full max-w-md flex-1 items-center justify-center">
            <div className="relative w-full z-40" ref={searchRef}>
              <Search
                className="pointer-events-none absolute top-1/2 z-10 -translate-y-1/2"
                style={{ left: '14px', width: '16px', height: '16px', color: '#F7941D' }}
              />
              <Input 
                placeholder="Buscar..." 
                value={internalSearchQuery}
                onChange={(e) => setInternalSearchQuery(e.target.value)}
                className={`h-10 pr-4 text-sm bg-card text-foreground placeholder:text-muted-foreground focus-visible:ring-1 w-full`}
                style={{
                  paddingLeft: '2.75rem',
                  borderWidth: '2px',
                  borderColor: '#F7941D',
                  backgroundColor: '#ffffff',
                  color: '#172033',
                  WebkitTextFillColor: '#172033',
                  caretColor: '#172033',
                }}
              />
              
              {/* Search Suggestions Dropdown */}
              {showSearchDropdown && searchSuggestions.length > 0 && (
                <div className="post-login-popover absolute top-full left-0 mt-2 w-96 border rounded-lg shadow-xl max-h-96 overflow-y-auto z-[100] motion-pop-in">
                  <div className="p-2 space-y-1">
                    {searchSuggestions.map((item, i) => (
                      <button
                        key={i}
                        onClick={() => setInternalSearchQuery(item.title)}
                        className={`motion-pressable w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm transition-colors hover:bg-card/50`}
                      >
                        <item.icon className="w-4 h-4 text-blue-600" />
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium truncate text-foreground`}>{item.title}</p>
                          <p className={`text-xs text-muted-foreground`}>{item.category}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>}

          <div className="flex items-center gap-2 md:gap-4 ml-auto">
            {/* Notifications Bell */}
            <div className="relative z-40" ref={notifRef}>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative h-11 w-11 text-muted-foreground`}
              >
                <Bell className="w-6 h-6" />
                {visibleNotifications.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                )}
              </Button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div
                  className="post-login-popover absolute top-full mt-3 origin-top-right border rounded-lg shadow-lg max-h-[calc(100vh-5rem)] overflow-y-auto z-[100] motion-pop-in"
                  style={{ right: '100%', width: 'min(34rem, calc(100vw - 2rem))' }}
                >
                  <div className={`p-4 border-b border rounded-lg flex items-center justify-between gap-3 text-foreground`}>
                    <span className="font-semibold">{showNotificationHistory ? 'Histórico' : 'Notificações'}</span>
                    <div className="flex items-center gap-2">
                      {notifications.length > 0 && (
                        <button type="button" onClick={() => setShowNotificationHistory((value) => !value)} className="rounded-md border border-blue-200 px-2 py-1 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800">
                          {showNotificationHistory ? 'Ver recentes' : 'Ver histórico'}
                        </button>
                      )}
                      {visibleNotifications.length > 0 && !showNotificationHistory && (
                        <button type="button" onClick={clearNotifications} className="rounded-md px-2 py-1 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800">
                          Limpar
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="p-2 space-y-1">
                    {displayedNotifications.length === 0 ? (
                      <div className="p-4 text-sm text-muted-foreground text-center">
                        {showNotificationHistory ? 'Nenhuma notificação no histórico' : 'Nenhuma notificação nova'}
                      </div>
                    ) : (
                      displayedNotifications.map((notif) => {
                        const NotificationIcon = getNotificationIcon(notif);
                        return (
                          <div
                            key={notif.id}
                            className={`motion-pressable flex items-start gap-3 p-3 rounded-lg transition-colors hover:bg-card/50 ${showNotificationHistory && clearedNotificationIds.has(notif.id) ? 'opacity-65' : ''}`}
                          >
                            <NotificationIcon className={`w-4 h-4 mt-1 flex-shrink-0 ${
                              notif.type === 'document' ? 'text-yellow-600' :
                              notif.type === 'update' ? 'text-yellow-600' :
                              notif.type === 'ramal' ? 'text-yellow-600' :
                              'text-purple-600'
                            }`} />
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium text-foreground leading-snug`}>{notif.title}</p>
                              {notif.body && (
                                <p className={`text-xs text-muted-foreground leading-snug break-words`}>{notif.body}</p>
                              )}
                              <p className={`text-xs text-muted-foreground`}>{formatNotificationTime(notif.created_at)}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={`motion-pressable user-account-trigger flex h-12 items-center gap-2 md:gap-3 pl-3 pr-2 rounded-full hover:bg-card/50 transition-colors outline-none`}>
                  <div className="text-right hidden sm:block">
                    <p className={`text-sm font-medium leading-none text-foreground`}>{currentUser?.name || 'Usuário'}</p>
                    <p className={`text-[10px] mt-1 uppercase font-medium text-muted-foreground`}>GTI-Sistemas</p>
                  </div>
                  <Avatar className="post-login-avatar h-12 w-12 border-[3px] border-white">
                    <AvatarImage src={profileAvatar} alt={`Foto de ${currentUser?.name || 'perfil'}`} className="object-cover" />
                    <AvatarFallback className="bg-white text-base font-black text-[#07518f]">{getInitials(currentUser?.name)}</AvatarFallback>
                  </Avatar>
                  <ChevronDown className={`w-4 h-4 hidden md:inline text-muted-foreground`} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="user-account-menu w-60 bg-card border p-3">
                <DropdownMenuLabel className="px-2.5 py-2">Minha Conta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/perfil')} className="cursor-pointer px-2.5 py-2">
                  <User className="mr-2 h-4 w-4" /> Perfil Completo
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/configuracoes')} className="cursor-pointer px-2.5 py-2">
                  <Settings className="mr-2 h-4 w-4" /> Configurações
                </DropdownMenuItem>
                {currentUser?.role?.toLowerCase() === 'admin' && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel className="px-2 py-1 text-xs text-muted-foreground">Administração</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => navigate('/admin/users')} className="cursor-pointer px-2.5 py-2">
                      <Users className="mr-2 h-4 w-4" /> Gerenciar Usuários
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/ramais')} className="cursor-pointer px-2.5 py-2">
                      <Phone className="mr-2 h-4 w-4" /> Gerenciar Ramais
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} className="text-red-600 cursor-pointer px-2.5 py-2">
                  <LogOut className="mr-2 h-4 w-4" /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div key={pathname} className="authenticated-page-content">
          <AuthenticatedHeaderContext.Provider value>
            {children}
          </AuthenticatedHeaderContext.Provider>

        {/* Corporate Calendar page */}
        {isAgenda ? (
          <main className={`relative z-0 flex-1 p-4 md:p-5 space-y-5 overflow-y-auto flex justify-center`}>
            <div className={`dashboard-main-panel w-full border-2 rounded-lg bg-card border p-4 md:p-5`}>
              <CorporateCalendar />
            </div>
          </main>
        ) : null}

        {/* Default dashboard (only when not on /agenda) */}
        {isDashboard ? (
          <main className={`relative z-0 flex-1 p-4 md:p-5 space-y-5 overflow-y-auto flex justify-center`}>
            <div className={`dashboard-main-panel w-full border-2 rounded-lg bg-card border p-4 md:p-5`}>
          {/* Welcome Section - Centralizado */}
          <div className="flex flex-col items-center justify-center text-center gap-4">
            <div>
              <h1 className={`text-2xl font-bold text-slate-900`}>Olá, {firstName}! 👋</h1>
              <p className={'text-slate-500'}>Bem-vindo de volta à intranet do SENAC PE.</p>
            </div>
          </div>

          {/* Documentos Cadastrados Button */}
          <div
            className="flex flex-col items-center justify-center gap-2 mt-4"
            style={{ marginBottom: '2rem' }}
          >
            <div className="flex gap-2 items-center relative z-40">
              <DropdownMenu open={isDocsOpen} onOpenChange={setIsDocsOpen}>
                <DropdownMenuTrigger asChild>
                  <button className="motion-pressable inline-flex h-8 items-center justify-center gap-2 rounded-md border bg-background px-3 text-sm font-medium text-foreground transition-all hover:bg-accent hover:text-accent-foreground outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]">
                    <FileText className="w-4 h-4" /> Documentos cadastrados
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="center" sideOffset={12} className="documents-menu w-[min(32rem,calc(100vw-2rem))] bg-popover text-popover-foreground border rounded-xl shadow-xl p-4 z-[100]">
                  <div className="documents-menu-header flex items-center justify-between gap-4 px-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-orange-600" />
                      <span className="text-xs font-semibold uppercase text-foreground">Documentos Cadastrados</span>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onPointerDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          openAddDocumentModal();
                        }}
                        className="documents-add-button flex shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                        Adicionar documento
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Filtrar documentos..."
                    value={docsSearchQuery}
                    onChange={(e) => setDocsSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="documents-list mt-4 overflow-hidden rounded-lg border border-border">
                  {dashboardDocuments
                    .filter((doc) => !docsSearchQuery || includesSearchText(doc.title, docsSearchQuery))
                    .map((document) => (
                      <div key={document.id} className="document-entry flex items-center gap-4 px-4 py-4 transition-colors group">
                        <DocumentTypeBadge type={document.docType} title={document.title} url={document.url} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground">{document.title}</p>
                          <p className="text-xs text-slate-500">{document.size} • {document.date}</p>
                        </div>
                        <div className="ml-3 flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (document.url && document.url !== '#') {
                                window.open(document.url, '_blank', 'noopener,noreferrer');
                                return;
                              }
                              const pdf = new jsPDF();
                              pdf.setFontSize(16);
                              pdf.text(document.title.replace(/\.pdf$/i, ''), 14, 22);
                              pdf.setFontSize(12);
                              pdf.text(document.description || 'Documento gerado para demonstração.', 14, 32);
                              pdf.save(document.title);
                            }}
                            className="motion-pressable inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold text-[#07518f] hover:bg-accent"
                          >
                            Baixar <ChevronRight className="w-4 h-4" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onPointerDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                openDocumentEditor(document);
                              }}
                              className="motion-pressable inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover:bg-accent"
                            >
                              <Pencil className="h-4 w-4" /> Editar
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          {/* Cards Container with Border */}
          <div className={`border rounded-lg p-3 md:p-4 mt-5 bg-card border isolate`}>
          
          {/* Acessados Recentemente Section */}
          <section className="dashboard-recent-section">
            <div className="flex items-center justify-between">
              <h2 className={`dashboard-section-heading text-lg font-bold flex items-center gap-2 text-slate-800`}>
                <Clock className="w-5 h-5" />
                Acessados Recentemente
              </h2>
            </div>
            
            <div className="dashboard-card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full">
                {recentItems.length === 0 && (
                  <div className={`sm:col-span-2 lg:col-span-3 xl:col-span-4 rounded-lg border border-dashed p-5 text-center text-sm border-slate-300 text-slate-500`}>
                    Nenhum acesso recente ainda.
                  </div>
                )}
              {recentItems.map(item => (
                <DashboardProcedureCard key={item.id} item={item} variant="recent" favorite={isFavorite(item.id)} onOpen={openManualProcedure} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          </section>

          {/* Meus Favoritos Section */}
          {favoritesProcedures.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className={`dashboard-section-heading mt-2 mb-0.2 text-lg font-bold flex items-center gap-2 text-slate-800`}>
                  <Star className="text-yellow-500 fill-yellow-500" />
                  Meus Favoritos
                </h2>
              </div>
              
              <div className="flex justify-center">
                <div className="dashboard-card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full">
                {favoritesProcedures.map((item, i) => (
                  <DashboardProcedureCard key={i} item={item} variant="favorite" favorite={isFavorite(item.id)} onOpen={openManualProcedure} onToggleFavorite={toggleFavorite} />
                ))}
              </div>
            </div>
            </section>
          )}

          {/* Manual de Procedimentos - Cards Modernos */}
          <section className="mt-6 space-y-3">
            <div className="flex items-center justify-between mt-6">
              <h2 className={`dashboard-section-heading mt-2 mb-2 text-lg font-bold flex items-center gap-2 text-slate-800`}>
                <BookOpen className="w-5 h-5" />
                Manual de Procedimentos
              </h2>
            </div>
            
            <div className="flex justify-center">
              <div className="dashboard-card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full">
                {manualProcedures.filter(item => 
                includesSearchText(item.title, effectiveSearchQuery) ||
                includesSearchText(item.category, effectiveSearchQuery)
              ).map((item, i) => (
                <DashboardProcedureCard key={i} item={item} variant="manual" favorite={isFavorite(item.id)} onOpen={openManualProcedure} onToggleFavorite={toggleFavorite} />
              ))}
              </div>
            </div>
          </section>

          </div>
          {/* End Cards Container */}

          </div>
        </main>
        ) : null}
        </div>
      </div>

      <DocumentModal title="Alterar senha" open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
            <ChangePasswordForm
             
              onLogout={onLogout}
              onClose={() => setChangePasswordOpen(false)}
            />
      </DocumentModal>

      <DocumentModal title="Adicionar novo documento" open={Boolean(addDocumentOpen)} onOpenChange={(open) => { if (!open) setAddDocumentOpen(false); }}>
            <AddDocumentForm
              sectorName={dashboardSector}
              embedded
              onCreated={async () => {
                setAddDocumentOpen(false);
                try {
                  const response = await api.listDocumentsBySector(dashboardSector);
                  const received = (response?.data || []).map((doc: any) => ({
                    id: String(doc.id),
                    title: doc.title,
                    description: doc.description || '',
                    size: doc.file_size || doc.size || 'Documento',
                    date: doc.created_at ? new Date(doc.created_at).toLocaleDateString('pt-BR') : 'Agora',
                    url: doc.url,
                    docType: doc.doc_type || doc.docType || 'PDF',
                  }));
                  setDashboardDocuments((current) => {
                    const demos = current.filter((doc) => doc.id.startsWith('demo-'));
                    return [...demos, ...received];
                  });
                } catch (error) {
                  console.error('Erro ao atualizar documentos do painel:', error);
                }
              }}
            />
            </DocumentModal>

      <DocumentModal title="Editar documento" open={Boolean(editingDashboardDoc)} onOpenChange={(open) => { if (!open) setEditingDashboardDoc(null); }}>
            <div className="document-form-field">
              <label className="mb-2 block text-sm font-medium">Título</label>
              <Input value={editDocumentForm.title} onChange={(event) => setEditDocumentForm((form) => ({ ...form, title: event.target.value }))} />
            </div>
            <div className="document-form-field">
              <label className="mb-2 block text-sm font-medium">Tipo de documento</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-foreground" value={editDocumentForm.docType} onChange={(event) => setEditDocumentForm((form) => ({ ...form, docType: event.target.value }))}>
                <option value="PDF">PDF</option>
                <option value="DOC">Word (DOC)</option>
                <option value="XLS">Excel (XLS)</option>
                <option value="LINK">Link</option>
              </select>
            </div>
            <div className="document-form-field">
              <label className="mb-2 block text-sm font-medium">URL</label>
              <Input value={editDocumentForm.url} onChange={(event) => setEditDocumentForm((form) => ({ ...form, url: event.target.value }))} placeholder="https://..." />
            </div>
            <div className="document-form-actions document-edit-actions">
              <Button variant="outline" onClick={() => setEditingDashboardDoc(null)}>Cancelar</Button>
              <Button onClick={saveDashboardDocument} disabled={!editDocumentForm.title.trim()}>Salvar</Button>
            </div>
            </DocumentModal>
      </div>
    </>
  );
}
