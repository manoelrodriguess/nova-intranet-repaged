import { useEffect, useState } from 'react';
import { Star, Headphones, Mail, Users, FileText, BarChart3, Phone, TrendingUp, BookOpen, Wrench, Folder } from 'lucide-react';
import { SystemCard } from './SystemCard';
import { api } from '../lib/api';
import { includesSearchText } from '../lib/search';

// items now carry React nodes for icons
const fallbackMostAccessedItems: Item[] = [
  { title: 'Abrir Chamado', icon: <Headphones className="w-6 h-6" />, color: 'from-purple-500 to-purple-600', url: 'https://app1.pe.senac.br/taskmanager/login' },
  { title: 'WebMail', icon: <Mail className="w-6 h-6" />, color: '', url: 'https://outlook.office.com/mail/' },
  { title: 'Portal RH', icon: <Users className="w-6 h-6" />, color: '', url: 'https://www3.pe.senac.br/RM/web/app/RH/PortalMeuRH/#/login' },
  { title: 'MXM - WebManager', icon: <FileText className="w-6 h-6" />, color: '', url: 'https://pewebmanager.mxm.senac.br/principal/dashboard' },
  // Mantém exatamente o valor usado no layout original do front
  { title: 'SIG', icon: <BarChart3 className="w-6 h-6" />, color: 'f', url: 'https://cloud.plataforma.senac.br/#/login?returnUrl=%2F' },
  { title: 'GLC - Fluxos', description: 'material de apoio, solicitação de cadastro', icon: <Folder className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', url: 'https://intranet.pe.senac.br/dr/intranet.net/glc/index.html' },
  { title: 'CRM', icon: <Phone className="w-6 h-6" />, color: 'from-fuchsia-500 to-fuchsia-600', url: 'https://intranet.pe.senac.br/dr/crm/' },
  { title: 'Dashboard Corporativo', icon: <TrendingUp className="w-6 h-6" />, color: 'from-sky-500 to-sky-600', url: 'https://senacpernambuco.sharepoint.com/sites/ComunicandoTIC' },
];

interface MostAccessedSectionProps {
  searchQuery?: string;
}

type Item = {
  id?: string;
  title: string;
  description?: string;
  icon: React.ReactNode | string;
  color: string;
  url?: string;
};

export function MostAccessedSection({ searchQuery = '' }: MostAccessedSectionProps) {
  const [items, setItems] = useState<Item[]>(fallbackMostAccessedItems);

  useEffect(() => {
    const preferred: Item[] = [
      { title: 'Abrir Chamado', icon: <Headphones className="w-6 h-6" />, color: 'from-purple-500 to-purple-600', url: 'https://app1.pe.senac.br/taskmanager/login' },
      { title: 'GLC - Fluxos', icon: <Folder className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', url: 'https://intranet.pe.senac.br/dr/intranet.net/glc/index.html' },
      { title: 'Portal RH', icon: <Users className="w-6 h-6" />, color: '', url: 'https://www3.pe.senac.br/RM/web/app/RH/PortalMeuRH/#/login' },
      { title: 'MXM - WebManager', icon: <FileText className="w-6 h-6" />, color: '', url: 'https://pewebmanager.mxm.senac.br/principal/dashboard' },
      { title: 'Auxílio Creche', icon: <Phone className="w-6 h-6" />, color: '', url: '#' },
      { title: 'DEP - Manuais de Referência', icon: <BookOpen className="w-6 h-6" />, color: '', url: '#' },
      { title: 'GLPI - DN', icon: <Wrench className="w-6 h-6" />, color: '', url: '#' },
      { title: 'SIG', icon: <BarChart3 className="w-6 h-6" />, color: 'f', url: 'https://cloud.plataforma.senac.br/#/login?returnUrl=%2F' },
    ];

    setItems(preferred);
  }, []);

  const filteredItems = items.filter((item) =>
    includesSearchText(item.title, searchQuery) ||
    includesSearchText(item.description, searchQuery)
  );

  if (searchQuery && filteredItems.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <div style={{ backgroundColor: '#F7941D' }} className="flex items-center justify-center w-14 h-14 rounded-2xl shadow-lg text-white">
          <Star className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[#004A8D]" style={{ color: '#004A8D' }}>
            Mais Acessados
          </h2>
          <p className="text-slate-600 text-sm">Acesso rápido aos sistemas mais utilizados</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredItems.map((item, index) => (
          <SystemCard key={item.id || index} toolId={item.id} title={item.title} description={item.description} icon={item.icon} color={item.color} url={item.url} />
        ))}
      </div>
    </section>
  );
}
