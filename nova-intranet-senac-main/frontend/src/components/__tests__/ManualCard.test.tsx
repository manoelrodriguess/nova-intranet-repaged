import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ManualCard from '../ManualCard';

test('renders ManualCard title and subtitle', () => {
  render(
    <MemoryRouter>
      <ManualCard to="#" icon="📄" title="Teste" subtitle="Sub" />
    </MemoryRouter>
  );
  expect(screen.getByText('Teste')).toBeInTheDocument();
  expect(screen.getByText('Sub')).toBeInTheDocument();
});
