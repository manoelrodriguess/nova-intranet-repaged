import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';

vi.mock('./lib/api', async (importOriginal) => {
  const original = await importOriginal<typeof import('./lib/api')>();
  const user = { id: '123', chapa: '123', name: 'Maria Silva', role: 'admin' };
  const emptyList = async () => ({ data: [] });
  return {
    ...original,
    getUser: () => user,
    api: {
      ...original.api,
      me: async () => ({ user }),
      listFavorites: emptyList,
      listNotifications: emptyList,
      listDocumentsBySector: emptyList,
      listEvents: emptyList,
      listRamais: async () => ({
        data: Array.from({ length: 12 }, (_, index) => ({
          id: String(index),
          unidade: index < 11 ? 'CEP - CARUARU' : 'Vitoria',
          setor: 'Atendimento',
          colaborador: 'Pessoa ' + index,
          ramalInterno: String(4000 + index),
        })),
      }),
      meSessions: emptyList,
      adminListUsers: emptyList,
      adminListUserAuditLogs: emptyList,
    },
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('opens the authenticated dashboard and keeps its header across protected screens', async () => {
  const preferences = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => preferences.get(key) ?? null,
    setItem: (key: string, value: string) => preferences.set(key, value),
    removeItem: (key: string) => preferences.delete(key),
  });

  const paths = [
    '/manual', '/manual/tecnologia-informacao', '/manual/tecnologia-informacao/politicas-e-manuais',
    '/dep', '/dep/manuais-materiais', '/gcf', '/gcf/procedimentos-financeiros', '/agenda',
    '/ramais', '/perfil', '/configuracoes', '/sessions', '/add-document',
    '/admin/users', '/dashboard',
  ];

  function Navigation() {
    const navigate = useNavigate();
    return paths.map(path => (
      <button key={path} onClick={() => navigate(path)}>Abrir {path}</button>
    ));
  }

  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <ErrorBoundary><App /></ErrorBoundary>
      <Navigation />
    </MemoryRouter>
  );

  expect(await screen.findByRole('heading', { name: /Maria/ })).toBeVisible();
  const header = screen.getByRole('banner');
  let content = header.nextElementSibling;
  expect(content).toHaveClass('authenticated-page-content');
  expect(content).toContainElement(screen.getByRole('heading', { name: /Maria/ }));
  const search = screen.getByPlaceholderText('Buscar...');
  expect(search).toBeVisible();
  fireEvent.change(search, { target: { value: 'Tecnologia' } });
  expect(search).toHaveValue('Tecnologia');
  expect(screen.queryByRole('button', { name: /modo escuro/i })).toBeNull();

  for (const path of paths) {
    fireEvent.click(screen.getByRole('button', { name: 'Abrir ' + path }));
    await waitFor(() => {
      expect(screen.queryByText('Ocorreu um erro')).toBeNull();
      expect(screen.getByRole('banner')).toBe(header);
      expect(header.nextElementSibling).toHaveClass('authenticated-page-content');
      expect(header.nextElementSibling).not.toBe(content);
      if (path === '/dashboard') {
        expect(screen.getByPlaceholderText('Buscar...')).toBeVisible();
      } else {
        expect(screen.queryByPlaceholderText('Buscar...')).toBeNull();
      }
    });

    content = header.nextElementSibling;

    if (path === '/ramais') {
      expect(await screen.findByText('Pessoa 0')).toBeVisible();
      expect(screen.getByText('Pessoa 10')).toBeVisible();
      expect(screen.queryByText('Pessoa 11')).toBeNull();
      const unit = screen.getByTitle('Filtrar por unidade');
      expect(unit).toHaveValue('CEP - CARUARU');
      fireEvent.change(unit, { target: { value: '' } });
      expect(screen.getByText('Pessoa 0')).toBeVisible();
      expect(screen.getByText('Pessoa 11')).toBeVisible();
      expect(screen.queryByRole('button', { name: 'Anterior' })).toBeNull();
      fireEvent.change(unit, { target: { value: 'Vitoria' } });
      expect(screen.queryByText('Pessoa 0')).toBeNull();
      expect(screen.getByText('Pessoa 11')).toBeVisible();
      const ramalSearch = screen.getByPlaceholderText('Buscar por nome, ramal ou unidade...');
      fireEvent.change(ramalSearch, { target: { value: '4000' } });
      expect(screen.queryByText('Pessoa 11')).toBeNull();
    }
  }
});
