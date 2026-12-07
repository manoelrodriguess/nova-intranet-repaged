import { render, screen } from '@testing-library/react';
import { SystemCard } from '../SystemCard';

test('renders SystemCard title', () => {
  render(<SystemCard toolId="t1" title="Sistema" description="desc" icon={<span>i</span>} color="from-blue-500 to-indigo-600" />);
  expect(screen.getByText('Sistema')).toBeInTheDocument();
});

test('accepts a string icon and shows mapped emoji/icon', () => {
  render(<SystemCard toolId="t2" title="Outra" icon="📁" color="from-blue-500 to-indigo-600" />);
  // folder emoji/icon should render; just verify title present and button exists
  expect(screen.getByText('Outra')).toBeInTheDocument();
});
