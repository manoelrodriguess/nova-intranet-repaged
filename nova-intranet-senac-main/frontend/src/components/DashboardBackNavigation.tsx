import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from './Breadcrumbs';

export default function DashboardBackNavigation({ label }: { label: string }) {
  return (
    <>
      <Breadcrumbs items={[{ label }]} />
      <div className="mb-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar para o Dashboard
        </Link>
      </div>
    </>
  );
}
