import { useNavigate } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { DocumentCategoryGrid } from './GroupDocsPage';
import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Pencil, X } from 'lucide-react';
import { getUser } from '../lib/api';
import { getDirectorateBySlug } from '../lib/manualSelectors';
import ManualGroupManager from '../components/ManualGroupManager';
import { Header } from '../components/Header';
import { ArrowLeft, BookOpen } from 'lucide-react';

type ManualPageProps = {
  isLoggedIn: boolean;
  onLogout: () => void;
  onLoginClick: () => void;
  textScale: number;
  onTextScaleChange: (scale: number) => void;
  isDarkMode?: boolean;
};

export default function DEPPage({ isLoggedIn, onLogout, onLoginClick, textScale, onTextScaleChange }: ManualPageProps) {
  const navigate = useNavigate();
  const [managing, setManaging] = useState(false);
  const [, refresh] = useState(0);
  const isAdmin = getUser()?.role?.toLowerCase() === 'admin';
  const dir = getDirectorateBySlug('dep');

  if (!dir) {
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
          <Breadcrumbs items={[{ label: 'DEP' }]} />
          <div className="bg-card p-12 rounded-2xl shadow-sm border text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">DEP não encontrado</h1>
            <p className="text-muted-foreground mb-8">Verifique o link ou volte para o dashboard.</p>
            <button 
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-95 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para o Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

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
        <Breadcrumbs items={[
          { label: dir.name },
        ]} />
        <div className="mb-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para o Dashboard
          </button>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg bg-white text-blue-600 dark:hidden"
          >
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold text-foreground">{dir.subtitle ?? dir.name}</h1>
            <p className="text-muted-foreground">Manuais, procedimentos e orientações educacionais. Clique em uma categoria para ver os documentos.</p>
          </div>
          {isAdmin && <Dialog.Root open={managing} onOpenChange={setManaging}>
            <Dialog.Trigger asChild>
              <button type="button" title="Gerenciar categorias" aria-label="Gerenciar categorias" className="ml-auto inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <Pencil className="h-5 w-5" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              {/* globals.css fixes dialogs at z-index 9999; keep the backdrop below it. */}
              <Dialog.Overlay style={{ position: 'fixed', inset: 0, zIndex: 9998, backgroundColor: 'rgba(15, 23, 42, 0.68)', backdropFilter: 'blur(3px)' }} />
              <Dialog.Content className="rounded-2xl border bg-card p-6 shadow-2xl" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 9999, width: 'min(56rem, calc(100vw - 2rem))', maxHeight: 'calc(100dvh - 2rem)', overflowY: 'auto' }}>
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <Dialog.Title className="text-xl font-bold">Categorias de {dir.name}</Dialog.Title>
                    <Dialog.Description className="mt-1 text-sm text-muted-foreground">Adicione, edite ou exclua os cards que organizam os documentos desta área.</Dialog.Description>
                  </div>
                  <Dialog.Close asChild><button type="button" aria-label="Fechar" className="shrink-0 rounded-full p-2 hover:bg-accent"><X className="h-5 w-5" /></button></Dialog.Close>
                </div>
                <ManualGroupManager dir={dir} onChange={() => refresh(value => value + 1)} />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>}
        </div>

        <DocumentCategoryGrid groups={dir.groups} />
      </main>
    </div>
  );
}
