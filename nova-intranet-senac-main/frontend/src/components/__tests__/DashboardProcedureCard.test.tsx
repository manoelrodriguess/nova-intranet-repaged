import { fireEvent, render, screen } from '@testing-library/react';
import { BookOpen } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { DashboardProcedureCard } from '../post-login/DashboardProcedureCard';

describe('DashboardProcedureCard', () => {
  it.each(['recent', 'favorite', 'manual'] as const)('%s keeps favorite and access clicks separate', (variant) => {
    const item = { id: 'manual-1', title: 'Documents', category: 'Manual', lines: [], icon: BookOpen };
    const onOpen = vi.fn();
    const onToggleFavorite = vi.fn();
    const { container } = render(<DashboardProcedureCard item={item} variant={variant} isDarkMode={false} favorite={false} onOpen={onOpen} onToggleFavorite={onToggleFavorite} />);
    fireEvent.click(container.querySelector('button')!);
    expect(onToggleFavorite).toHaveBeenCalledWith('manual-1');
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Acessar Documents' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledWith(item);
    fireEvent.click(screen.getByText('Documents'));
    expect(onOpen).toHaveBeenCalledTimes(2);
  });
});
