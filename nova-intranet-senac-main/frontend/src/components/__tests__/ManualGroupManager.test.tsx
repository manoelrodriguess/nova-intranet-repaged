import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ManualGroupManager from '../ManualGroupManager';
import { getDirectorateBySlug, getGroupBySlug, saveManualGroups } from '../../lib/manualSelectors';

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('preserves document identity and documents when renaming a category', () => {
  const dir = getDirectorateBySlug('tecnologia-informacao')!;
  const original = dir.groups[0];
  render(<ManualGroupManager dir={dir} onChange={vi.fn()} />);
  fireEvent.click(screen.getAllByText('Editar')[0]);
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Nova categoria' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
  const { group } = getGroupBySlug(dir.slug, original.slug);
  expect(group?.name).toBe('Nova categoria');
  expect(group?.documentSector).toBe(original.name);
  expect(group?.docs).toEqual(original.docs);
});

it('persists an empty category list and isolates changes by area', () => {
  saveManualGroups('tecnologia-informacao', []);
  expect(getDirectorateBySlug('tecnologia-informacao')?.groups).toEqual([]);
  expect(getDirectorateBySlug('adm-financas')?.groups.length).toBeGreaterThan(0);
});

it('keeps the category when deletion is cancelled', () => {
  const dir = getDirectorateBySlug('tecnologia-informacao')!;
  const onChange = vi.fn();
  vi.spyOn(window, 'confirm').mockReturnValue(false);
  render(<ManualGroupManager dir={dir} onChange={onChange} />);
  fireEvent.click(screen.getAllByText('Excluir')[0]);
  expect(onChange).not.toHaveBeenCalled();
  expect(getDirectorateBySlug(dir.slug)?.groups).toEqual(dir.groups);
});

it('creates a category with its own document sector even when the name is already used', () => {
  const dir = getDirectorateBySlug('tecnologia-informacao')!;
  render(<ManualGroupManager dir={dir} onChange={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar categoria' }));
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: dir.groups[0].name } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
  const groups = getDirectorateBySlug(dir.slug)!.groups;
  const added = groups[groups.length - 1];
  expect(added.name).toBe(dir.groups[0].name);
  expect(added.documentSector).toBe(added.slug);
  expect(added.documentSector).toMatch(/^categoria-/);
  expect(added.docs).toEqual([]);
});
