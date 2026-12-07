import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import DirectoratePage from '../DirectoratePage';
import { saveManualGroups } from '../../lib/manualSelectors';
import { api } from '../../lib/api';

vi.mock('../../components/Header', () => ({ Header: () => <header /> }));
vi.mock('../../lib/api', () => ({
  getUser: () => ({ role: 'admin' }),
  api: { listDocumentsBySector: vi.fn() },
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('counts newly registered documents and merges duplicate titles when returning to the area', async () => {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) });
  const doc = { id: '1', title: 'Documento novo', url: '/documento.pdf' };
  saveManualGroups('tecnologia-informacao', [{ slug: 'nova', name: 'Renomeada', documentSector: 'Original', docs: [] }]);
  vi.mocked(api.listDocumentsBySector).mockResolvedValue({ data: [doc] });
  const page = <MemoryRouter initialEntries={['/manual/tecnologia-informacao']}><Routes><Route path="/manual/:directorateSlug" element={<DirectoratePage isLoggedIn onLogout={() => {}} onLoginClick={() => {}} textScale={1} onTextScaleChange={() => {}} />} /></Routes></MemoryRouter>;
  const first = render(page);
  expect(await screen.findByText('1 docs')).toBeInTheDocument();
  expect(api.listDocumentsBySector).toHaveBeenCalledWith('Original');
  const category = screen.getByRole('button', { name: /Renomeada/ });
  expect(category).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByText(doc.title)).toBeNull();
  fireEvent.click(category);
  expect(category).toHaveAttribute('aria-expanded', 'true');
  const documents = screen.getByRole('region', { name: /Renomeada/ });
  expect(within(documents).getByText(doc.title)).toBeVisible();
  expect(within(documents).getByRole('img', { name: 'PDF' })).toBeVisible();
  fireEvent.click(within(documents).getByRole('button', { name: `Editar ${doc.title}` }));
  expect(screen.getByRole('dialog', { name: 'Editar documento' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
  fireEvent.click(category);
  expect(category).toHaveAttribute('aria-expanded', 'false');
  first.unmount();
  saveManualGroups('tecnologia-informacao', [{ slug: 'nova', name: 'Renomeada', documentSector: 'Original', docs: [doc] }]);
  vi.mocked(api.listDocumentsBySector).mockResolvedValue({ data: [doc, { ...doc, id: '2', title: 'Segundo documento' }] });
  render(page);
  expect(await screen.findByText('2 docs')).toBeInTheDocument();
});
