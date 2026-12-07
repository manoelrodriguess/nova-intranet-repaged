import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import IconPicker from '../IconPicker';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('selects an icon from the visible options', () => {
  const onChange = vi.fn();
  render(<IconPicker value="" onChange={onChange} />);
  expect(screen.queryByLabelText('Buscar ícone')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Editar ícone' }));
  fireEvent.click(screen.getByRole('button', { name: 'ShieldCheck', exact: true }));
  expect(onChange).toHaveBeenCalledWith('ShieldCheck');
  expect(screen.queryByLabelText('Buscar ícone')).not.toBeInTheDocument();
});

it('saves and selects a custom emoji', () => {
  const setItem = vi.fn();
  vi.stubGlobal('localStorage', { getItem: () => null, setItem });
  const onChange = vi.fn();
  render(<IconPicker value="" onChange={onChange} />);
  fireEvent.click(screen.getByRole('button', { name: 'Editar ícone' }));
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar ícone' }));
  fireEvent.change(screen.getByLabelText('Novo ícone'), { target: { value: '🚀' } });
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar', exact: true }));
  expect(setItem).toHaveBeenCalledWith('senac-custom-icons-v1', JSON.stringify(['🚀']));
  expect(onChange).toHaveBeenCalledWith('🚀');
});

it('returns one step at a time from adding an icon', () => {
  render(<IconPicker value="Folder" onChange={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Editar ícone' }));
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar ícone' }));
  fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'ShieldCheck', exact: true })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Editar ícone' })).toBeInTheDocument();
});
