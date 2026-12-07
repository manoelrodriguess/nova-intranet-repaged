import { useRef, useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import { Users, Search, ArrowLeft, Eye, EyeOff, Edit2, Trash2, Plus } from 'lucide-react';
import { api, getUser, clearUser } from '../lib/api';
import { includesSearchText } from '../lib/search';
import { DocumentModal } from '../components/DocumentModal';

function getLocalDateInputValue(date = new Date()) {
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatAuditDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('pt-BR', { timeZone: 'America/Fortaleza' });
}

type AccessPermissions = { level: 'completa' | 'parcial' | 'nenhuma'; sql: boolean; psg: boolean; sites_senac: boolean };
const emptyAccessPermissions: AccessPermissions = { level: 'nenhuma', sql: false, psg: false, sites_senac: false };

type UserData = {
  access_permissions?: AccessPermissions;
  chapa: string;
  name: string;
  email?: string;
  role: string;
  cargo?: string;
  sector_name?: string;
};

// Transforma dados da API (com is_admin) para o formato esperado pelo frontend (com role)
const transformUserFromAPI = (apiUser: any): UserData => ({
  access_permissions: apiUser.access_permissions || { ...emptyAccessPermissions },
  chapa: apiUser.chapa,
  name: apiUser.name,
  email: apiUser.email,
  role: apiUser.is_admin ? 'ADMIN' : 'USER',
  cargo: apiUser.cargo || '',
  sector_name: apiUser.sector_name,
});

type AuditRecord = {
  id: string;
  user: string;
  modifiedUser: string;
  modifiedUserChapa: string;
  what: string;
  when: string;
  action_type: string;
  before_value?: string;
  after_value?: string;
  changedFields?: Array<{
    field: string;
    label: string;
    before: string;
    after: string;
  }>;
};

interface PageProps {
  isLoggedIn: boolean;
  onLogout: () => void;
  onLoginClick: () => void;
  textScale: number;
  onTextScaleChange: (scale: number) => void;
  isDarkMode?: boolean;
}

export default function AdminUsers({
  isLoggedIn,
  onLogout,
  onLoginClick,
  textScale,
  onTextScaleChange,
  isDarkMode = false,
}: PageProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSetor, setFilterSetor] = useState('');
  const [users, setUsers] = useState<UserData[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [usersLoadError, setUsersLoadError] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showUserInfo, setShowUserInfo] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAuditDate, setSelectedAuditDate] = useState(getLocalDateInputValue());
  
  // Estados para modal de criar/editar
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const emptyFormData = { name: '', sector_name: '', chapa: '', role: 'USER', cargo: 'Funcionário', customCargo: '', password: '' };
  const [formData, setFormData] = useState(emptyFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [accessPermissions, setAccessPermissions] = useState<AccessPermissions>({ ...emptyAccessPermissions });
  const [permissionsOpen, setPermissionsOpen] = useState(false);

  const itemsPerPage = 10;
  const PRESET_CARGOS = ['Funcionário', 'Estagiário', 'Administrador', 'Gerente'];
  const DEFAULT_SETORES = [
    'CIPA',
    'GERCOM',
    'GPC',
    'GDI',
    'DEP',
    'GTI',
    'GSI',
    'GCF',
    'GLC',
    'DAF',
    'PSG',
  ];

  const searchInputRef = useRef<HTMLInputElement | null>(null);


  const fetchAllUsers = async () => {
    const pageSize = 250;
    let offset = 0;
    let hasMore = true;
    let loadedUsers: UserData[] = [];

    while (hasMore) {
      const resp = await api.adminListUsers(pageSize, offset);
      const batch = (resp.data || []).map(transformUserFromAPI);
      loadedUsers = [...loadedUsers, ...batch];
      hasMore = Boolean(resp.hasMore) && batch.length > 0;
      offset += pageSize;
    }

    return loadedUsers;
  };

  // Carregar usuários
  useEffect(() => {
    let active = true;

    const loadUsers = async () => {
      setLoading(true);
      setUsersLoadError('');
      try {
        const loadedUsers = await fetchAllUsers();
        if (active) {
          setUsers(loadedUsers);
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.error('Erro ao carregar usuários:', err);
        }
        if (active) {
          setUsersLoadError('Não foi possível carregar os usuários. Atualize a página para tentar novamente.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadUsers();

    return () => {
      active = false;
    };
  }, []);

  // Carregar auditoria
  useEffect(() => {
    if (!showHistory) return;
    
    const loadAuditLogs = async () => {
      setAuditLoading(true);
      try {
        const resp = await api.adminListUserAuditLogs(200, 0, selectedAuditDate);
        setAuditLogs(resp.data || []);
      } catch (err) {
        console.error('Erro ao carregar auditoria:', err);
        setAuditLogs([]);
      } finally {
        setAuditLoading(false);
      }
    };
    
    loadAuditLogs();
  }, [showHistory, selectedAuditDate]);

  // Filtrar usuários
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchSearch =
        includesSearchText(user.name, searchQuery) ||
        includesSearchText(user.email, searchQuery) ||
        includesSearchText(user.chapa, searchQuery) ||
        includesSearchText(user.cargo, searchQuery) ||
        includesSearchText(user.sector_name, searchQuery);

      const matchSetor = !filterSetor || user.sector_name === filterSetor;

      return matchSearch && matchSetor;
    }).sort((a, b) => a.name.localeCompare(b.name, 'pt', { sensitivity: 'base' }));
  }, [searchQuery, filterSetor, users]);

  const availableSectors = useMemo(() => {
    return Array.from(
      new Set(
        [...DEFAULT_SETORES, ...users.map((user) => user.sector_name || '')]
          .map((sector) => sector.trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b, 'pt', { sensitivity: 'base' }));
  }, [users]);

  const getResolvedCargo = () => (
    formData.cargo === 'OTHER' ? formData.customCargo.trim() : formData.cargo.trim()
  );

  // Calcular total de páginas
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  }, [filteredUsers.length, itemsPerPage]);

  // Resetar página quando filtro ou busca muda
  useEffect(() => {
    setCurrentPage(prev => Math.min(Math.max(prev, 1), totalPages));
  }, [totalPages]);

  // Calcular intervalo de páginas para exibição
  const paginationRange = useMemo(() => {
    const maxButtons = 7;

    if (totalPages <= maxButtons) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const siblingCount = 1;
    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

    const shouldShowLeftEllipsis = leftSiblingIndex > 2;
    const shouldShowRightEllipsis = rightSiblingIndex < totalPages - 1;

    const range: Array<number | 'ellipsis'> = [];

    if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
      const leftItemCount = 3 + 2 * siblingCount;
      for (let i = 1; i <= leftItemCount; i++) {
        range.push(i);
      }
      range.push('ellipsis');
      range.push(totalPages);
      return range;
    }

    if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
      range.push(1);
      range.push('ellipsis');
      const rightItemCount = 3 + 2 * siblingCount;
      for (let i = totalPages - rightItemCount + 1; i <= totalPages; i++) {
        range.push(i);
      }
      return range;
    }

    if (shouldShowLeftEllipsis && shouldShowRightEllipsis) {
      range.push(1);
      range.push('ellipsis');
      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        range.push(i);
      }
      range.push('ellipsis');
      range.push(totalPages);
      return range;
    }

    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages, currentPage]);

  // Obter usuários da página atual
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredUsers.slice(startIndex, endIndex);
  }, [filteredUsers, currentPage, itemsPerPage]);

  // Funções para gerenciar usuários
  const openCreateModal = () => {
    setEditingUser(null);
    setFormData(emptyFormData);
    setErrorMessage('');
    setAccessPermissions({ ...emptyAccessPermissions });
    setPermissionsOpen(false);
    setShowCreateModal(true);
  };

  const openEditModal = (user: UserData) => {
    setEditingUser(user);
    const savedCargo = (user.cargo || '').trim();
    const hasPresetCargo = PRESET_CARGOS.includes(savedCargo);
    setFormData({
      name: user.name,
      sector_name: user.sector_name || '',
      chapa: user.chapa || '',
      role: user.role,
      cargo: savedCargo && hasPresetCargo ? savedCargo : 'OTHER',
      customCargo: savedCargo && !hasPresetCargo ? savedCargo : '',
      password: '',
    });
    setErrorMessage('');
    setAccessPermissions({ ...(user.access_permissions || emptyAccessPermissions) });
    setPermissionsOpen(false);
    setShowCreateModal(true);
  };

  const closeModal = () => {
    setShowCreateModal(false);
    setEditingUser(null);
    setFormData(emptyFormData);
    setErrorMessage('');
    setAccessPermissions({ ...emptyAccessPermissions });
    setPermissionsOpen(false);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (!formData.name.trim()) {
        setErrorMessage('Nome é obrigatório');
        setIsSubmitting(false);
        return;
      }

      const cargo = getResolvedCargo();
      const role = formData.cargo === 'Administrador' ? 'ADMIN' : formData.role;

      if (!cargo) {
        setErrorMessage('Cargo é obrigatório');
        setIsSubmitting(false);
        return;
      }

      if (editingUser) {
        // Atualizar usuário
        const updateData: any = {
          name: formData.name,
          sector_name: formData.sector_name || null,
          chapa: formData.chapa || undefined,
          cargo,
          access_permissions: accessPermissions,
          is_admin: role === 'ADMIN' ? 1 : 0,
        };
        if (formData.password) updateData.password = formData.password;

        console.log('Atualizando usuário com dados:', updateData);
        await api.adminUpdateUser(editingUser.chapa, updateData);
        alert('Usuário atualizado com sucesso!');
      } else {
        // Criar novo usuário
        const createData = {
          name: formData.name,
          sector_name: formData.sector_name || null,
          chapa: formData.chapa || undefined,
          role,
          cargo,
          password: formData.password || 'changeme',
        };

        console.log('Criando novo usuário com dados:', createData);
        await api.adminCreateUser(createData);
        alert('Usuário criado com sucesso!');
      }

      closeModal();
      // Recarregar lista de usuários
      setUsers(await fetchAllUsers());
    } catch (err: any) {
      setErrorMessage(err?.message || 'Erro ao salvar usuário');
      console.error('Erro ao salvar usuário:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (user: UserData) => {
    if (!window.confirm(`Tem certeza que deseja deletar o usuário "${user.name}"?`)) {
      return;
    }

    try {
      await api.adminDeleteUser(user.chapa);
      alert('Usuário deletado com sucesso!');
      // Recarregar lista de usuários
      setUsers(await fetchAllUsers());
    } catch (err: any) {
      alert(err?.message || 'Erro ao deletar usuário');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        isLoggedIn={isLoggedIn}
        onLogout={onLogout}
        onLoginClick={onLoginClick}
        logoOnly
        onBackClick={() => navigate('/dashboard')}
        textScale={textScale}
        onTextScaleChange={onTextScaleChange}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Gerenciar Usuários' }]} />

        <div className="mb-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para o Dashboard
          </button>
        </div>

        {/* Cabeçalho */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg bg-white text-blue-600 dark:hidden">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gerenciar Usuários</h1>
            <p className="text-muted-foreground">
              Gerenciador de usuários do sistema. Atualize ou adicione um novo usuário.
            </p>
          </div>
        </div>

        {/* Controles de Busca e Filtro */}
        <div className="bg-card rounded-2xl shadow-sm border p-6 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Buscador */}
            <div className="relative">
              <button
                type="button"
                onClick={() => searchInputRef.current?.focus()}
                aria-label="Buscar"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <Search className="w-full h-full" />
              </button>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Buscar por setor, usuário ou sistema..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-14 pr-10 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Limpar busca"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <span className="text-lg">×</span>
                </button>
              )}
            </div>

            {/* Filtro por Setor */}
            <select
              value={filterSetor}
              onChange={(e) => {
                setFilterSetor(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary mb-2"
              title="Filtrar por setor"
            >
              <option value="">Todos os Setores</option>
              {availableSectors.map((setor: string) => (
                <option key={setor} value={setor}>
                  {setor}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Árvore de permissões (card do meio) */}
        <div className="bg-card rounded-2xl shadow-sm border p-6 mb-8">
          {/* Botão Criar Novo Usuário */}
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-95 transition-colors font-medium w-full md:w-auto mt-6"
          >
            <Plus className="w-5 h-5" />
            <span>Adicionar Novo Usuário</span>
          </button>
        </div>

        {/* Informações dos Usuários - Seção Independente */}
        <div className="mb-6">
          <button
            onClick={() => setShowUserInfo(!showUserInfo)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-95 transition-colors font-medium"
          >
            {showUserInfo ? (
              <>
                <EyeOff className="w-5 h-5" />
                <span>Ocultar Informações dos Usuários</span>
              </>
            ) : (
              <>
                <Eye className="w-5 h-5" />
                <span>Mostrar Informações dos Usuários</span>
              </>
            )}
          </button>
        </div>

        {showUserInfo && (
          <div className="bg-card rounded-2xl shadow-sm border overflow-hidden mb-8">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold">Informações dos Usuários</h3>
              <p className="text-sm text-muted-foreground">Lista completa de usuários do sistema</p>
            </div>
            {loading ? (
              <div className="p-6 text-center text-muted-foreground">
                Carregando usuários...
              </div>
            ) : usersLoadError ? (
              <div role="alert" className="p-6 text-center text-red-600">{usersLoadError}</div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                Nenhum usuário encontrado. Tente refinar sua busca.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 border-b">
                      <tr>
                        <th className="px-6 py-4 text-left font-semibold text-foreground">Nome</th>
                        <th className="px-6 py-4 text-left font-semibold text-foreground">Setor</th>
                        <th className="px-6 py-4 text-left font-semibold text-foreground">Chapa</th>
                        <th className="px-6 py-4 text-left font-semibold text-foreground">Cargo</th>
                        <th className="px-6 py-4 text-left font-semibold text-foreground"></th>
                      </tr>
                    </thead>
                    <tbody className="striped-table-body divide-y">
                      {paginatedUsers && paginatedUsers.length > 0 ? (
                        paginatedUsers.map(user => (
                          <tr key={user.chapa} className="hover:bg-muted/30 transition-colors">
                            <td className="px-6 py-4 text-left text-foreground">{user.name}</td>
                            <td className="px-6 py-4 text-left text-foreground">{user.sector_name || '-'}</td>
                            <td className="px-6 py-4 text-left text-foreground">{user.chapa || '-'}</td>
                            <td className="px-6 py-4 text-left text-foreground">{user.cargo || user.role || '-'}</td>
                            <td className="px-6 py-4 text-left text-foreground">
                              <button
                                onClick={() => openEditModal(user)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                aria-label={`Editar usuário ${user.name}`}
                                title="Editar usuário"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-muted-foreground">
                            Nenhum usuário encontrado
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Paginação */}
                {filteredUsers.length > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 border-t bg-muted/10">
                    <div className="text-base text-muted-foreground">
                      Página <span className="font-semibold text-foreground">{currentPage}</span> de{' '}
                      <span className="font-semibold text-foreground">{totalPages}</span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-3 rounded-lg border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Anterior
                      </button>

                      {paginationRange.map((page, index) =>
                        page === 'ellipsis' ? (
                          <span key={`ellipsis-${index}`} className="px-3 text-muted-foreground">
                            …
                          </span>
                        ) : (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-10 h-10 rounded-lg transition-colors ${
                              currentPage === page
                                ? 'bg-primary text-primary-foreground font-bold'
                                : 'border hover:bg-muted'
                            }`}
                          >
                            {page}
                          </button>
                        )
                      )}

                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-3 rounded-lg border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Próximo
                      </button>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      Mostrando <span className="font-semibold text-foreground">{paginatedUsers.length}</span> de{' '}
                      <span className="font-semibold text-foreground">{filteredUsers.length}</span> usuários
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Auditoria */}
        <div className="mb-6">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:opacity-95 transition-colors font-medium"
          >
            {showHistory ? (
              <>
                <EyeOff className="w-5 h-5" />
                <span>Ocultar Auditoria</span>
              </>
            ) : (
              <>
                <Eye className="w-5 h-5" />
                <span>Mostrar Auditoria</span>
              </>
            )}
          </button>
        </div>

        {showHistory && (
          <div className="space-y-6 mb-8">
            {/* Cards de auditoria */}
            <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">Histórico de Mudanças</h3>
                    <p className="text-sm text-muted-foreground">Rastreamento de alterações realizadas nos usuários</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor="auditDate" className="text-sm font-medium text-foreground">Data:</label>
                    <input
                      id="auditDate"
                      type="date"
                      value={selectedAuditDate}
                      onChange={(e) => setSelectedAuditDate(e.target.value)}
                      className="px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      title="Filtrar por data"
                    />
                  </div>
                </div>
              </div>

              {auditLoading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Carregando auditoria...</p>
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="p-6">
                  <p className="text-center text-muted-foreground">
                    Nenhum registro de auditoria encontrado na data selecionada.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 p-6">
                  {auditLogs.map((log, idx) => {
                    const isRecent = idx < 5;

                    return (
                      <div key={log.id} className={`p-5 rounded-lg border transition-all ${isRecent ? 'bg-accent/20 border-accent/50 shadow-sm' : 'bg-card hover:shadow-md'}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            {/* Header com "O que mudou" e badging */}
                            <div className="flex items-center gap-3 mb-3">
                              <div className="flex-1">
                                <p className="font-semibold text-base text-foreground">{log.what}</p>
                              </div>
                              <div className="flex gap-2">
                                {isRecent && (
                                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded whitespace-nowrap">
                                    RECENTE
                                  </span>
                                )}
                                <span className={`px-2 py-1 text-xs font-semibold rounded whitespace-nowrap ${
                                  log.action_type === 'CREATE' ? 'bg-blue-100 text-blue-700' :
                                  log.action_type === 'UPDATE' ? 'bg-yellow-100 text-yellow-700' :
                                  log.action_type === 'DELETE' ? 'bg-red-100 text-red-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {log.action_type}
                                </span>
                              </div>
                            </div>

                            {/* Informações principais */}
                            <div className="text-sm space-y-2 text-muted-foreground">
                              <div className="flex items-start gap-2">
                                <span className="font-medium text-foreground min-w-fit">Quem:</span>
                                <span className="text-foreground font-medium">{log.user}</span>
                              </div>

                              <div className="flex items-start gap-2">
                                <span className="font-medium text-foreground min-w-fit">Quando:</span>
                                <span className="text-foreground">{formatAuditDate(log.when)}</span>
                              </div>

                              <div className="flex items-start gap-2">
                                <span className="font-medium text-foreground min-w-fit">Usuário:</span>
                                <div className="text-foreground">
                                  <p className="font-medium">{log.modifiedUser}</p>
                                </div>
                              </div>

                              {/* Detalhe das mudanças - mostrando apenas os campos que mudaram */}
                              {log.changedFields && log.changedFields.length > 0 && (
                                <div className="mt-4 pt-3 border-t border-muted/50">
                                  <p className="text-xs font-semibold text-foreground mb-3">Detalhes das alterações:</p>
                                  <div className="space-y-2">
                                    {log.changedFields.map((change, idx) => (
                                      <div key={idx} className="bg-slate-50 dark:bg-slate-900/30 rounded p-3 text-sm">
                                        <p className="font-semibold text-foreground mb-2">{change.label}</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                          <div>
                                            <p className="text-xs font-medium text-muted-foreground mb-1">Anterior:</p>
                                            <p className="text-foreground">{change.before}</p>
                                          </div>
                                          <div>
                                            <p className="text-xs font-medium text-muted-foreground mb-1">Novo valor:</p>
                                            <p className="text-foreground">{change.after}</p>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modal de Criar/Editar Usuário */}
        <DocumentModal title={editingUser ? 'Editar Usuário' : 'Criar Novo Usuário'} open={showCreateModal} onOpenChange={(open) => { if (!open) closeModal(); }}>
          <form onSubmit={handleSubmitForm} className="space-y-4">
                {errorMessage && (
                  <div className="p-3 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
                    {errorMessage}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Nome *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Ex: João Silva"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Setor
                  </label>
                  <select
                    value={formData.sector_name}
                    onChange={(e) => setFormData({ ...formData, sector_name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{
                      backgroundColor: '#ffffff',
                      color: 'var(--foreground)',
                      colorScheme: 'light dark'
                    }}
                    disabled={isSubmitting}
                    title="Selecione o setor do usuário"
                  >
                    <option value="">Selecione um setor</option>
                    {availableSectors.map((setor) => (
                      <option key={setor} value={setor}>
                        {setor}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Chapa
                  </label>
                  <input
                    type="text"
                    value={formData.chapa}
                    onChange={(e) => setFormData({ ...formData, chapa: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Ex: 12345"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Cargo
                  </label>
                  <select
                    value={formData.cargo}
                    onChange={(e) => {
                      const cargo = e.target.value;
                      setFormData({
                        ...formData,
                        cargo,
                        role: cargo === 'Administrador' ? 'ADMIN' : 'USER',
                        customCargo: cargo === 'OTHER' ? formData.customCargo : '',
                      });
                    }}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{
                      backgroundColor: '#ffffff',
                      color: 'var(--foreground)',
                      colorScheme: 'light dark'
                    }}
                    disabled={isSubmitting}
                    title="Selecione o cargo do usuário"
                  >
                    {PRESET_CARGOS.map((cargo) => (
                      <option key={cargo} value={cargo}>{cargo}</option>
                    ))}
                    <option value="OTHER">Outro</option>
                  </select>
                  {formData.cargo === 'OTHER' && (
                    <input
                      type="text"
                      value={formData.customCargo}
                      onChange={(e) => setFormData({ ...formData, customCargo: e.target.value })}
                      className="mt-2 w-full px-3 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Digite o cargo"
                      disabled={isSubmitting}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Senha {editingUser && '(deixe em branco para manter)'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder={editingUser ? '' : 'Senha inicial'}
                    disabled={isSubmitting}
                  />
                </div>

                {editingUser && (
                  <div className="mt-6 pt-6 border-t">
                    <button type="button" aria-expanded={permissionsOpen} aria-controls="user-access-permissions" onClick={() => setPermissionsOpen((open) => !open)} className="flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left font-medium text-foreground">
                      Permissões do Usuário <span aria-hidden="true">{permissionsOpen ? '−' : '+'}</span>
                    </button>
                    {permissionsOpen && (
                      <div id="user-access-permissions" className="mt-3 space-y-4 rounded-lg border p-4 bg-background">
                        <label className="block text-sm font-medium text-foreground">
                          Permissões
                          <select value={accessPermissions.level} disabled={isSubmitting} onChange={(event) => {
                            const level = event.target.value as AccessPermissions['level'];
                            setAccessPermissions((current) => level === 'parcial' ? { ...current, level } : { level, sql: level === 'completa', psg: level === 'completa', sites_senac: level === 'completa' });
                          }} className="mt-2 w-full rounded-lg border bg-background px-3 py-2 text-foreground">
                            <option value="completa">Completa</option>
                            <option value="parcial">Parcial</option>
                            <option value="nenhuma">Nenhuma</option>
                          </select>
                        </label>
                        <p className="text-xs text-muted-foreground">Completa seleciona todos os acessos. Parcial permite escolher. Nenhuma remove todos os acessos.</p>
                        {([
                          ['sql', 'Acesso ao SQL'],
                          ['psg', 'Acesso aos Documentos'],
                          ['sites_senac', 'Acesso aos sites do Senac'],
                        ] as const).map(([key, label]) => (
                          <label key={key} className="flex items-center gap-3 text-sm text-foreground">
                            <input type="checkbox" checked={accessPermissions[key]} disabled={isSubmitting || accessPermissions.level !== 'parcial'} onChange={(event) => setAccessPermissions((current) => ({ ...current, [key]: event.target.checked }))} />
                            {label}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <div className="flex flex-col gap-3 pt-4">
                  {editingUser && (
                    <button
                      type="button"
                      onClick={() => {
                        if (editingUser) handleDeleteUser(editingUser);
                        closeModal();
                      }}
                      className="w-full px-4 py-2 rounded-lg !bg-red-600 !text-white hover:!bg-red-700 transition-colors font-bold disabled:opacity-50"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Deletando...' : 'Deletar Usuário'}
                    </button>
                  )}
                  <div className="flex gap-6">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 px-4 py-2 border border-muted-foreground rounded-lg text-foreground hover:bg-muted/50 transition-colors font-medium disabled:opacity-50"
                      disabled={isSubmitting}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="password-recovery-submit flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-95 transition-colors font-medium disabled:opacity-50"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Salvando...' : 'Salvar'}
                    </button>
                  </div>
                </div>
              </form>
        </DocumentModal>
      </main>
    </div>
  );
}
