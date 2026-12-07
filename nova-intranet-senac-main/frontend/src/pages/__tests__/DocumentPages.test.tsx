import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { directorates } from '../../data/manual';
import GroupDocsPage from '../GroupDocsPage';
import DEPDocumentsPage from '../DEPDocumentsPage';
import GCFDocumentsPage from '../GCFDocumentsPage';

vi.mock('../../components/Header', () => ({ Header: () => <header /> }));
vi.mock('../../components/DocumentModal', () => ({ DocumentModal: () => null }));
vi.mock('../AddDocument', () => ({ AddDocumentForm: () => null }));
vi.mock('../../lib/api', () => ({
  getUser: () => null,
  api: { listPublicDocumentsBySector: () => new Promise(() => {}) },
}));

const props = { isLoggedIn: false, onLogout: vi.fn(), onLoginClick: vi.fn(), textScale: 1, onTextScaleChange: vi.fn() };
afterEach(cleanup);

describe('document page rendering', () => {
  for (const directory of directorates) {
    for (const group of directory.groups) {
      it(`opens /manual/${directory.slug}/${group.slug}`, () => {
        render(<MemoryRouter initialEntries={[`/manual/${directory.slug}/${group.slug}`]}>
          <Routes><Route path="/manual/:directorateSlug/:groupSlug" element={<GroupDocsPage {...props} />} /></Routes>
        </MemoryRouter>);
        expect(screen.getByRole('heading', { level: 1, name: group.name })).toBeInTheDocument();
        for (const doc of group.docs) expect(screen.getAllByText(doc.title).length).toBeGreaterThan(0);
      });
    }
  }

  for (const [slug, Page] of [['dep', DEPDocumentsPage], ['gcf', GCFDocumentsPage]] as const) {
    for (const group of directorates.find(directory => directory.slug === slug)?.groups ?? []) {
      it(`opens /${slug}/${group.slug}`, () => {
        render(<MemoryRouter initialEntries={[`/${slug}/${group.slug}`]}>
          <Routes><Route path={`/${slug}/:groupSlug`} element={<Page {...props} />} /></Routes>
        </MemoryRouter>);
        expect(screen.getByRole('heading', { level: 1, name: group.name })).toBeInTheDocument();
      });
    }
  }
});
