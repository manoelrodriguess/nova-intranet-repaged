import { useRef, useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import { Phone, Search, ArrowLeft, Plus, Edit2 } from 'lucide-react';
import ramaisData from '../data/ramais.json';
import { api, getUser } from '../lib/api';
import { includesSearchText, normalizeSearchText } from '../lib/search';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { DocumentModal } from '../components/DocumentModal';

type RamalData = {
  id: string;
  setor?: string;
  nome?: string;
  ramal?: string;
  unidade?: string;
  colaborador?: string;
  ramalInterno?: string;
};

const RAMAIS_DATA: RamalData[] = ramaisData as RamalData[];

interface PageProps {
  isLoggedIn: boolean;
  onLogout: () => void;
  onLoginClick: () => void;
  textScale: number;
  onTextScaleChange: (scale: number) => void;
  isDarkMode?: boolean;
}

export default function RamalPage({
  isLoggedIn,
  onLogout,
  onLoginClick,
  textScale,
  onTextScaleChange,
  isDarkMode = false,
}: PageProps) {
  const navigate = useNavigate();
  const [ramais, setRamais] = useState<RamalData[]>(RAMAIS_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUnidade, setFilterUnidade] = useState('CEP - CARUARU');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRamal, setEditingRamal] = useState<RamalData | null>(null);
  const [submittingRamal, setSubmittingRamal] = useState(false);
  const [newRamal, setNewRamal] = useState({
    unidade: '',
    setor: '',
    colaborador: '',
    ramal: '',
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const currentUser = isLoggedIn ? getUser() : null;
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';
  const backRoute = isLoggedIn ? '/dashboard' : '/inicio';
  const backLabelText = isLoggedIn ? 'Dashboard' : 'Início';

  const resetRamalForm = () => {
    setNewRamal({
      unidade: '',
      setor: '',
      colaborador: '',
      ramal: '',
    });
  };

  const openAddPanel = () => {
    setEditingRamal(null);
    resetRamalForm();
    setShowAddModal(true);
  };

  const openEditPanel = (ramal: RamalData) => {
    setEditingRamal(ramal);
    setNewRamal({
      unidade: ramal.unidade || '',
      setor: ramal.setor || '',
      colaborador: ramal.colaborador || ramal.nome || '',
      ramal: ramal.ramalInterno || ramal.ramal || '',
    });
    setShowAddModal(true);
  };

  const setores = useMemo(() => {
    const selectedUnit = normalizeSearchText(newRamal.unidade);
    return [...new Set(
      ramais
        .filter(ramal => !selectedUnit || normalizeSearchText(ramal.unidade) === selectedUnit)
        .map(ramal => ramal.setor)
        .filter(Boolean)
    )].sort((a, b) => (a || '').localeCompare(b || '', 'pt', { sensitivity: 'base' }));
  }, [ramais, newRamal.unidade]);

  const closeRamalPanel = () => {
    setShowAddModal(false);
    setEditingRamal(null);
    resetRamalForm();
  };

  useEffect(() => {
    let mounted = true;
    api.listRamais()
      .then((resp) => {
        if (!mounted) return;
        const rows = Array.isArray(resp?.data) ? resp.data : [];
        if (rows.length > 0) {
          setRamais(rows as RamalData[]);
        } else {
          const normalized = RAMAIS_DATA.map((r: any) => ({
            id: r.id,
            unidade: r.setor,
            setor: r.setor,
            colaborador: r.nome,
            ramalInterno: r.ramal,
            nome: r.nome,
            ramal: r.ramal,
          }));
          setRamais(normalized as RamalData[]);
        }
      })
      .catch(() => {
        if (mounted) {
          const normalized = RAMAIS_DATA.map((r: any) => ({
            id: r.id,
            unidade: r.setor,
            setor: r.setor,
            colaborador: r.nome,
            ramalInterno: r.ramal,
            nome: r.nome,
            ramal: r.ramal,
          }));
          setRamais(normalized as RamalData[]);
        }
      });
    return () => { mounted = false; };
  }, []);

  // Filtrar ramais
  const filteredRamais = useMemo(() => {
    const result = ramais.filter(ramal => {
      const searchLower = normalizeSearchText(searchQuery);
      
      // Busca por colaborador, ramal ou unidade
      const matchSearch = !searchLower || 
        includesSearchText(ramal.colaborador, searchLower) ||
        includesSearchText(ramal.ramalInterno, searchLower) ||
        includesSearchText(ramal.unidade, searchLower) ||
        includesSearchText(ramal.setor, searchLower);

      // Filtro de unidade (comparação case-insensitive e sem espaços extras)
      const matchUnidade = !filterUnidade || 
        (normalizeSearchText(ramal.unidade) === normalizeSearchText(filterUnidade));

      return matchSearch && matchUnidade;
    });
    return result;
  }, [searchQuery, filterUnidade, ramais]);

  // Ordenar por unidade, setor, colaborador
  const sortedRamais = useMemo(() => {
    return [...filteredRamais].sort((a, b) => {
      const unidadeA = a.unidade || '';
      const unidadeB = b.unidade || '';
      const unidadeCompare = unidadeA.localeCompare(unidadeB, 'pt', { sensitivity: 'base' });
      if (unidadeCompare !== 0) return unidadeCompare;
      
      const setorA = a.setor || '';
      const setorB = b.setor || '';
      const setorCompare = setorA.localeCompare(setorB, 'pt', { sensitivity: 'base' });
      if (setorCompare !== 0) return setorCompare;
      
      const nomeA = a.colaborador || '';
      const nomeB = b.colaborador || '';
      return nomeA.localeCompare(nomeB, 'pt', { sensitivity: 'base' });
    });
  }, [filteredRamais]);

  // Agrupar por unidade
  const groupedByUnidade = useMemo(() => {
    const groups = new Map<string, RamalData[]>();
    sortedRamais.forEach(ramal => {
      const unidade = ramal.unidade || 'Sem unidade';
      const list = groups.get(unidade) ?? [];
      list.push(ramal);
      groups.set(unidade, list);
    });
    return Array.from(groups.entries());
  }, [sortedRamais]);

  const unidades = [...new Set(ramais.map(r => r.unidade).filter(Boolean))].sort((a, b) => (a || '').localeCompare(b || '', "pt", { sensitivity: "base" }));

  const selectedUnit = unidades.find(unidade => normalizeSearchText(unidade) === normalizeSearchText(filterUnidade));

  const handleSaveRamal = async () => {
    if (!newRamal.unidade || !newRamal.setor || !newRamal.colaborador || !newRamal.ramal) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    try {
      setSubmittingRamal(true);
      const payload = {
        unidade: newRamal.unidade,
        setor: newRamal.setor,
        colaborador: newRamal.colaborador,
        ramalInterno: newRamal.ramal,
      };

      if (editingRamal) {
        await api.updateRamal(editingRamal.id, payload);
        setRamais(prev => prev.map(ramal => (
          ramal.id === editingRamal.id
            ? {
                ...ramal,
                unidade: payload.unidade,
                setor: payload.setor,
                colaborador: payload.colaborador,
                ramalInterno: payload.ramalInterno,
                nome: payload.colaborador,
                ramal: payload.ramalInterno,
              }
            : ramal
        )));
      } else {
        const response = await api.createRamal(payload);
        const created = response?.data || {};
        const newEntry: RamalData = {
          id: created.id || `${Date.now()}`,
          unidade: payload.unidade,
          setor: payload.setor,
          colaborador: payload.colaborador,
          ramalInterno: payload.ramalInterno,
          nome: payload.colaborador,
          ramal: payload.ramalInterno,
        };
        setRamais(prev => [...prev, newEntry]);
      }

      closeRamalPanel();
    } catch (err) {
      console.error('Erro ao salvar ramal:', err);
      alert('Erro ao salvar ramal');
    } finally {
      setSubmittingRamal(false);
    }
  };

  const handleDeleteRamal = async () => {
    if (!editingRamal) return;
    const confirmed = window.confirm('Deseja deletar este ramal?');
    if (!confirmed) return;

    try {
      setSubmittingRamal(true);
      await api.deleteRamal(editingRamal.id);
      setRamais(prev => prev.filter(ramal => ramal.id !== editingRamal.id));
      closeRamalPanel();
    } catch (err) {
      console.error('Erro ao deletar ramal:', err);
      alert('Erro ao deletar ramal');
    } finally {
      setSubmittingRamal(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        isLoggedIn={isLoggedIn}
        onLogout={onLogout}
        onLoginClick={onLoginClick}
        logoOnly
        onBackClick={() => navigate(backRoute)}
        textScale={textScale}
        onTextScaleChange={onTextScaleChange}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Ramais Senac PE' }]} homeRoute={backRoute} homeLabel={backLabelText} />

        <div className="mb-4">
          <button
            onClick={() => navigate(backRoute)}
            className="inline-flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para o {backLabelText}
          </button>
        </div>

        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg bg-white text-blue-600 dark:hidden">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Ramais Senac PE</h1>
              <p className="text-muted-foreground">
                Diretório de ramais e contatos internos. Pesquise por nome, ramal ou unidade.
              </p>
            </div>
          </div>
          {isAdmin && (
            <Button
              onClick={openAddPanel}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 bg-white hover:bg-blue-700 shadow-md border border-blue-600"
              style={{ color: '#004A8D' }}
            >
              <Plus className="w-4 h-4" />
              Adicionar Ramal
            </Button>
          )}
          {false && (
          <Dialog open={false} onOpenChange={setShowAddModal}>
            <DialogTrigger asChild>
              <Button
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 bg-white hover:bg-blue-700 shadow-md border border-blue-600"
                style={{ color: '#004A8D' }}
              >
                <Plus className="w-4 h-4" />
                Adicionar Ramal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Novo Ramal</DialogTitle>
                <DialogDescription>
                  Preencha os dados do novo ramal e clique em salvar.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground">Unidade</label>
                  <select
                    value={newRamal.unidade}
                    onChange={(e) => setNewRamal({ ...newRamal, unidade: e.target.value, setor: '' })}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{
                      backgroundColor: '#ffffff',
                      color: 'var(--foreground)',
                      colorScheme: 'light dark'
                    }}
                    title="Selecione a unidade do ramal"
                  >
                    <option value="">Selecione uma unidade</option>
                    {unidades.map(unidade => (
                      <option key={unidade} value={unidade}>
                        {unidade}
                      </option>
                    ))}
                  </select>
                  {false && (
                  <Input
                    placeholder="Ex: Gerência"
                    value={newRamal.unidade}
                    onChange={(e) => setNewRamal({ ...newRamal, unidade: e.target.value })}
                  />
                  )}
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground">Setor</label>
                  <select
                    value={newRamal.setor}
                    onChange={(e) => setNewRamal({ ...newRamal, setor: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{
                      backgroundColor: '#ffffff',
                      color: 'var(--foreground)',
                      colorScheme: 'light dark'
                    }}
                    title="Selecione o setor do ramal"
                  >
                    <option value="">Selecione um setor</option>
                    {setores.map(setor => (
                      <option key={setor} value={setor}>
                        {setor}
                      </option>
                    ))}
                  </select>
                  {false && (
                  <Input
                    placeholder="Ex: Financeiro"
                    value={newRamal.setor}
                    onChange={(e) => setNewRamal({ ...newRamal, setor: e.target.value })}
                  />
                  )}
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground">Colaborador</label>
                  <Input
                    placeholder="Ex: João Silva"
                    value={newRamal.colaborador}
                    onChange={(e) => setNewRamal({ ...newRamal, colaborador: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-foreground">Ramal</label>
                  <Input
                    placeholder="Ex: 1234"
                    value={newRamal.ramal}
                    onChange={(e) => setNewRamal({ ...newRamal, ramal: e.target.value })}
                  />
                </div>
              </div>
              <div className="mt-2 flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleSaveRamal}
                  className="font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: '#004A8D', color: '#FFFFFF' }}
                >
                  Salvar Ramal
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          )}
        </div>

        {/* Controles de Busca e Filtro */}
        <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
          <div className="ramal-directory-filters grid grid-cols-1 md:grid-cols-2 p-6">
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
              placeholder="Buscar por nome, ramal ou unidade..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              className="w-full pl-14 pr-10 py-2 border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Limpar busca"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <span className="text-lg">×</span>
              </button>
            )}
          </div>

            {/* Filtro por Unidade */}
            <select
              value={selectedUnit ?? filterUnidade}
              onChange={(e) => {
                setFilterUnidade(e.target.value);
              }}
              className="px-4 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              title="Filtrar por unidade"
            >
              <option value="">Todas as Unidades</option>
              {filterUnidade && !selectedUnit && (
                <option value={filterUnidade}>{filterUnidade}</option>
              )}
              {unidades.map(unidade => (
                <option key={unidade} value={unidade}>
                  {unidade}
                </option>
              ))}
            </select>
          </div>

          {groupedByUnidade.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              Nenhum ramal encontrado. Tente refinar sua busca.
            </div>
          ) : (
            <div className="ramal-directory-table overflow-x-auto">
              <table className="w-full text-sm">
                {isAdmin && (
                  <colgroup>
                    <col />
                    <col />
                    <col />
                    <col />
                    <col style={{ width: '5rem' }} />
                  </colgroup>
                )}
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold text-foreground ramal-unit-column">Unidade</th>
                    <th className="px-6 py-4 text-left font-semibold text-foreground">Setor</th>
                    <th className="px-6 py-4 text-left font-semibold text-foreground">Colaborador</th>
                    <th className="px-6 py-4 text-left font-semibold text-foreground">Ramal</th>
                    {isAdmin && <th className="px-6 py-4 text-right font-semibold text-foreground"></th>}
                  </tr>
                </thead>
                {groupedByUnidade.map(([unidade, group]) => (
                  <tbody key={unidade} className="striped-table-body divide-y ramais-page-content">
                    <tr className="striped-table-group">
                      <td colSpan={isAdmin ? 5 : 4} className="px-6 py-3 text-foreground font-bold text-lg ramal-unit-column">
                        {unidade}
                      </td>
                    </tr>
                    {group.map(ramal => (
                      <tr key={ramal.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 text-left text-foreground"></td>
                        <td className="px-6 py-4 text-left text-foreground">{ramal.setor}</td>
                        <td className="px-6 py-4 text-left text-foreground">{ramal.colaborador}</td>
                        <td className="px-6 py-4 text-left text-foreground font-mono text-foreground">
                          {ramal.ramalInterno}
                        </td>
                        {isAdmin && (
                          <td className="px-6 py-4 text-right text-foreground">
                            <button
                              type="button"
                              onClick={() => openEditPanel(ramal)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                              aria-label={`Editar ramal de ${ramal.colaborador || ramal.nome || 'colaborador'}`}
                              title="Editar ramal"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          )}

        </div>

      </main>

      <DocumentModal title={editingRamal ? 'Editar Ramal' : 'Adicionar Novo Ramal'} open={showAddModal} onOpenChange={(open) => { if (!open) closeRamalPanel(); }}>
          <form onSubmit={(e) => { e.preventDefault(); handleSaveRamal(); }}>
              <div className="document-form-field">
                <label htmlFor="ramal-unidade">Unidade</label>
                <select
                  id="ramal-unidade"
                  value={newRamal.unidade}
                  onChange={(e) => setNewRamal({ ...newRamal, unidade: e.target.value, setor: '' })}
                  className="w-full px-3 py-2 border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  disabled={submittingRamal}
                  title="Selecione a unidade do ramal"
                >
                  <option value="">Selecione uma unidade</option>
                  {unidades.map(unidade => (
                    <option key={unidade} value={unidade}>
                      {unidade}
                    </option>
                  ))}
                </select>
              </div>

              <div className="document-form-field">
                <label htmlFor="ramal-setor">Setor</label>
                <select
                  id="ramal-setor"
                  value={newRamal.setor}
                  onChange={(e) => setNewRamal({ ...newRamal, setor: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  disabled={submittingRamal}
                  title="Selecione o setor do ramal"
                >
                  <option value="">Selecione um setor</option>
                  {setores.map(setor => (
                    <option key={setor} value={setor}>
                      {setor}
                    </option>
                  ))}
                </select>
              </div>

              <div className="document-form-field">
                <label htmlFor="ramal-colaborador">Colaborador</label>
                <input
                  id="ramal-colaborador"
                  type="text"
                  placeholder="Ex: João Silva"
                  value={newRamal.colaborador}
                  onChange={(e) => setNewRamal({ ...newRamal, colaborador: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  disabled={submittingRamal}
                />
              </div>

              <div className="document-form-field">
                <label htmlFor="ramal-ramal">Ramal</label>
                <input
                  id="ramal-ramal"
                  type="text"
                  placeholder="Ex: 1234"
                  value={newRamal.ramal}
                  onChange={(e) => setNewRamal({ ...newRamal, ramal: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  disabled={submittingRamal}
                />
              </div>

              <div className="flex flex-col gap-3">
                {editingRamal && (
                  <button
                    type="button"
                    onClick={handleDeleteRamal}
                    className="w-full px-4 py-2 rounded-lg !bg-red-600 !text-white hover:!bg-red-700 transition-colors font-bold disabled:opacity-50"
                    disabled={submittingRamal}
                  >
                    {submittingRamal ? 'Deletando...' : 'Deletar Ramal'}
                  </button>
                )}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeRamalPanel}
                    className="flex-1 px-4 py-2 border border-muted-foreground rounded-lg text-foreground hover:bg-muted/50 transition-colors font-medium disabled:opacity-50"
                    disabled={submittingRamal}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="password-recovery-submit flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-95 transition-colors font-medium disabled:opacity-50"
                    disabled={submittingRamal}
                  >
                    {submittingRamal ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </div>
            </form>
      </DocumentModal>
    </div>
  );
}
