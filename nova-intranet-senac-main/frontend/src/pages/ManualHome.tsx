import Breadcrumbs from '../components/Breadcrumbs';
import ManualCard from '../components/ManualCard';
import { directorates } from '../data/manual';
import { BookOpen } from 'lucide-react';
import { Header } from '../components/Header';
import { getIcon } from '../lib/iconMapper';
type ManualPageProps = {
  isLoggedIn: boolean;
  onLogout: () => void;
  onLoginClick: () => void;
  textScale: number;
  onTextScaleChange: (scale: number) => void;
};

export default function ManualHome({ isLoggedIn, onLogout, onLoginClick, textScale, onTextScaleChange }: ManualPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <Header
        isLoggedIn={isLoggedIn}
        mode="public"
        onLogout={onLogout}
        onLoginClick={onLoginClick}
        textScale={textScale}
        onTextScaleChange={onTextScaleChange}
      />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Breadcrumbs items={[]} />
        
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
              <h1 className="text-3xl font-bold text-foreground">Manual de Procedimentos</h1>
              <p className="text-muted-foreground">Selecione uma diretoria para acessar os documentos e procedimentos.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {directorates.map((d) => (
            <ManualCard
              key={d.slug}
              to={`/manual/${d.slug}`}
              icon={d.icon ?? '📁'}
              title={d.name}
              subtitle={d.subtitle ?? '—'}
              metaLeft="Diretoria"
              metaRight={`${d.groups.length} categorias`}
              footerText="Acessar Diretoria"
            />
          ))}
        </div>
      </main>
    </div>
  );
}
