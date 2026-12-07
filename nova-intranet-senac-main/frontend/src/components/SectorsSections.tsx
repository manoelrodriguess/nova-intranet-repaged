import { useMemo } from 'react';
import { SectorCard } from './SectorCard';
import { includesSearchText } from '../lib/search';
import { 
  Users,
  FileText,
  Laptop,
  MessageSquare,
  Building2,
  GraduationCap,
  Laptop as LaptopIcon,
  MessageSquare as MessageIcon,
  Folder,
  Phone,
  Globe,
  Briefcase,
  BarChart3,
  Target,
  Accessibility,
  Brain,
  Headphones,
  Baby,
  Mail,
  Wrench,
  TrendingUp,
  Scale,
  Handshake,
  CreditCard,
  DollarSign,
  Wallet,
  PenTool,
  BookOpen,
  Monitor,
  Hammer,
  Zap,
  Calendar,
  Camera,
  FileSpreadsheet,
  ClipboardList,
  Files,
  CheckCircle,
  Settings,
  Award,
  HelpCircle,
  Activity,
  Archive
  ,ExternalLink
} from 'lucide-react';
import { getIcon } from '../lib/iconMapper';

type System = {
  toolId?: string;
  title: string;
  description?: string;
  icon: React.ReactNode | string;
  color: string;
  url?: string;
};

type Sector = {
  title: string;
  icon: React.ReactNode;
  color: string;
  systems: System[];
};

// Override map to ensure visually distinct icons for frequently repeated tools
const overrideIconMap: Record<string, React.ReactNode> = {
  'Portal RH': <Users className="w-6 h-6" />,
  'Auxílio Creche': <Baby className="w-6 h-6" />,
  'Contratação de Instrutores': <Briefcase className="w-6 h-6" />,
  'Termo Compromisso': <ClipboardList className="w-6 h-6" />,
  'Gestão Faculdade Senac': <Monitor className="w-6 h-6" />,
  'Acompanhamento Vestibular': <BarChart3 className="w-6 h-6" />,
  'Matrículas Jovem Aprendiz': <FileSpreadsheet className="w-6 h-6" />,
  'Acompanhamento do Aluno': <BookOpen className="w-6 h-6" />,
  'Produção Faculdade': <Target className="w-6 h-6" />,
  'Matrículas de PCD e Transtornos - 2025': <Accessibility className="w-6 h-6" />,
  'Plano Educacional Individual': <FileText className="w-6 h-6" />,
  'Agendamento Psicopedagógico': <Brain className="w-6 h-6" />,

  'GLC - Fluxos': <Archive className="w-6 h-6" />,
  'GSID - Fluxos e Normativos': <ClipboardList className="w-6 h-6" />,
  'SIG': <TrendingUp className="w-6 h-6" />,
  'Dashboard Corporativo': <Activity className="w-6 h-6" />,
  'SEI': <Files className="w-6 h-6" />,
  'Licitação': <Scale className="w-6 h-6" />,
  'Gestão de Prestação de Serviço': <Handshake className="w-6 h-6" />,
  'Controle de Pagamento': <CreditCard className="w-6 h-6" />,
  'Planilha Formação de Preço': <DollarSign className="w-6 h-6" />,
  'Gestão de Inadimplentes': <Wallet className="w-6 h-6" />,
  'Assinamos': <PenTool className="w-6 h-6" />,
  'DEP - Manuais de Referência': <HelpCircle className="w-6 h-6" />,
  'Gerenciamento de Bolsa': <Award className="w-6 h-6" />,
  'Manual do Usuário SEI': <ExternalLink className="w-6 h-6" />,
  'Gestão Congresso': <Building2 className="w-6 h-6" />,

  'MxM - WebManager': <Laptop className="w-6 h-6" />,
  'GLPI - DN': <Wrench className="w-6 h-6" />,
  'Portal GTI': <Settings className="w-6 h-6" />,
  'Ambiente Remoto Rede Física': <Globe className="w-6 h-6" />,

  'Abrir Chamado': <Headphones className="w-6 h-6" />,
  'CRM': <MessageSquare className="w-6 h-6" />,
  'Serviços Gerais': <Hammer className="w-6 h-6" />,
  'Eventos': <Zap className="w-6 h-6" />,
  'Agenda UIP': <Calendar className="w-6 h-6" />,
  'Minha Agenda UIP': <CheckCircle className="w-6 h-6" />,
  'Uso de Imagem': <Camera className="w-6 h-6" />,
  'WebMail': <Mail className="w-6 h-6" />,
};

const fallbackSectors: Sector[] = [
  {
    title: 'Pessoas & Educação',
    icon: <GraduationCap className="w-6 h-6" />,
    color: 'from-slate-600 to-slate-700',
    systems: [
      { title: 'Portal RH', icon: <Users className="w-6 h-6" />, color: '', url: 'https://www3.pe.senac.br/RM/web/app/RH/PortalMeuRH/#/login' },
      { title: 'Auxílio Creche', icon: <Phone className="w-6 h-6" />, color: 'from-pink-500 to-pink-600', url: 'https://www6.pe.senac.br/beneficio/colaborador/' },
      { title: 'Contratação de Instrutores', icon: <Briefcase className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', url: '#' },
      { title: 'Termo Compromisso', icon: <Folder className="w-6 h-6" />, color: '', url: 'https://www5.pe.senac.br/Termo-de-compromisso/src/View/login.php' },
      { title: 'Gestão Faculdade Senac', icon: <Monitor className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', url: 'https://www6.pe.senac.br/gestao_faculdade/app_Login/' },
      { title: 'Acompanhamento Vestibular', icon: <BarChart3 className="w-6 h-6" />, color: '', url: '#' },
      { title: 'Matrículas Jovem Aprendiz', icon: <FileSpreadsheet className="w-6 h-6" />, color: 'from-indigo-500 to-indigo-600', url: 'https://www6.pe.senac.br/aprendizagem/login.php' },
      { title: 'Acompanhamento do Aluno', icon: <BookOpen className="w-6 h-6" />, color: '', url: '#' },
      { title: 'Produção Faculdade', icon: <Target className="w-6 h-6" />, color: 'from-violet-500 to-violet-600', url: '#' },
        // Removidos a pedido: não existem / estavam no lugar errado
        // { title: 'Histórico Acadêmico', icon: '📋', color: '', url: '#' },
        // { title: 'Relatório Desempenho Alunos', icon: '📈', color: '', url: '#' },
      { title: 'Matrículas de PCD e Transtornos - 2025', icon: <Accessibility className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', url: 'https://senacpernambuco-my.sharepoint.com/:x:/g/personal/jessicaacioly_pe_senac_br/IQC1YbDF4YOIR7XAt77c32jaAVjj21UYxUM4oq_DGZWsvak?rtime=VbsHmmVf3kg' },
      { title: 'Plano Educacional Individual', icon: <FileText className="w-6 h-6" />, color: 'from-purple-500 to-purple-600', url: '#' },
      { title: 'Agendamento Psicopedagógico', icon: <Brain className="w-6 h-6" />, color: '', url: 'https://outlook.office365.com/book/AgendamentoPsicopedaggico@pe.senac.br/?ismsaljsauthenabled=true' },
    ],
  },
  {
    title: 'Gestão & Administração',
    icon: <Building2 className="w-6 h-6" />,
    color: 'from-slate-600 to-slate-700',
    systems: [
      { title: 'GLC - Fluxos', description: 'material de apoio, solicitação de cadastro', icon: <Archive className="w-6 h-6" />, color: '', url: 'https://intranet.pe.senac.br/dr/intranet.net/glc/index.html' },
      { title: 'GSID - Fluxos e Normativos', icon: <ClipboardList className="w-6 h-6" />, color: '', url: 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/index.html' },
      { title: 'SIG', icon: <TrendingUp className="w-6 h-6" />, color: '', url: 'https://cloud.plataforma.senac.br/#/login?returnUrl=%2F' },
      { title: 'Dashboard Corporativo', icon: <Activity className="w-6 h-6" />, color: '', url: '#' },
      { title: 'SEI', icon: <Files className="w-6 h-6" />, color: '', url: 'https://seisenac.df.senac.br/sip/login.php?sigla_orgao_sistema=Senac-DF&sigla_sistema=SEI&infra_url=L3NlaS8=' },
      { title: 'Licitação', icon: <Scale className="w-6 h-6" />, color: '', url: '#' },
      { title: 'Gestão de Prestação de Serviço', icon: <Handshake className="w-6 h-6" />, color: '', url: 'https://intranet.pe.senac.br/dr/sgps/' },
      { title: 'Controle de Pagamento', icon: <CreditCard className="w-6 h-6" />, color: '', url: 'https://app1.pe.senac.br/pagamento/login' },
      { title: 'Planilha Formação de Preço', icon: <DollarSign className="w-6 h-6" />, color: '', url: 'https://intranet.pe.senac.br/dr/orcamento/' },
      { title: 'Gestão de Inadimplentes', icon: <Wallet className="w-6 h-6" />, color: '', url: 'https://app1.pe.senac.br/spc/login' },
      { title: 'Assinamos', icon: <PenTool className="w-6 h-6" />, color: '', url: '#' },
      { title: 'DEP - Manuais de Referência', icon: <HelpCircle className="w-6 h-6" />, color: '', url: 'https://www6.pe.senac.br/manuais-referencia/' },
      { title: 'Gerenciamento de Bolsa', icon: <Award className="w-6 h-6" />, color: 'from-blue-500 to-blue-600', url: '#' },
      { title: 'Manual do Usuário SEI', icon: <ExternalLink className="w-6 h-6" />, color: 'from-lime-500 to-lime-600', url: 'https://intranet.pe.senac.br/dr/intranet.net/GSJD/MANUAL_CADASTRO_DE_USUARIO_EXTERNO.pdf' },
      { title: 'Gestão Congresso', icon: <Building2 className="w-6 h-6" />, color: 'from-lime-500 to-lime-600', url: 'https://www7.pe.senac.br/gestaocongresso/login' },
    ],
  },
  {
    title: 'Tecnologia & Sistemas',
    icon: <LaptopIcon className="w-6 h-6" />,
    color: 'from-slate-600 to-slate-700',
    systems: [
      { title: 'MxM - WebManager', icon: <Laptop className="w-6 h-6" />, color: 'from-indigo-500 to-indigo-600', url: '#' },
      { title: 'GLPI - DN', icon: <Wrench className="w-6 h-6" />, color: '', url: 'https://csc.senac.br/index.php' },
      { title: 'Portal GTI', icon: <Settings className="w-6 h-6" />, color: 'from-purple-500 to-purple-600', url: '#' },
      { title: 'Ambiente Remoto Rede Física', icon: <Globe className="w-6 h-6" />, color: '', url: 'https://www7.pe.senac.br/ambienteremoto/login' },
    ],
  },
  {
    title: 'Atendimento & Comunicação',
    icon: <MessageIcon className="w-6 h-6" />,
    color: 'from-slate-600 to-slate-700',
    systems: [
      { title: 'Abrir Chamado', icon: <Headphones className="w-6 h-6" />, color: 'from-purple-500 to-purple-600', url: 'https://app1.pe.senac.br/taskmanager/login' },
      { title: 'CRM', icon: <MessageSquare className="w-6 h-6" />, color: 'from-fuchsia-500 to-fuchsia-600', url: '#' },
      { title: 'Serviços Gerais', icon: <Hammer className="w-6 h-6" />, color: '', url: '#' },
      { title: 'Eventos', icon: <Zap className="w-6 h-6" />, color: '', url: '#' },
      { title: 'Agenda UIP', icon: <Calendar className="w-6 h-6" />, color: '', url: '#' },
      { title: 'Minha Agenda UIP', icon: <CheckCircle className="w-6 h-6" />, color: '', url: '#' },
      // Removido a pedido: não existe na aba principal
      // { title: 'Relacionamento com Comunidade', icon: '🤝', color: '', url: '#' },
      { title: 'Uso de Imagem', icon: <Camera className="w-6 h-6" />, color: '', url: '#' },
    ],
  },
];

const sectorIconMap: Record<string, React.ReactNode> = {
  'Pessoas & Educação': <Users className="w-6 h-6" />,
  'Gestão & Administração': <FileText className="w-6 h-6" />,
  'Tecnologia & Sistemas': <Laptop className="w-6 h-6" />,
  'Atendimento & Comunicação': <MessageSquare className="w-6 h-6" />,
};

interface SectorsSectionsProps {
  searchQuery?: string;
}

export function SectorsSections({ searchQuery = '' }: SectorsSectionsProps) {
  // Use fallbackSectors directly - no API call needed for public homepage
  const sectors = fallbackSectors;

  // Lista de sistemas que devem ser ocultados apenas visualmente na tela inicial
  const hiddenTitles = [
    'Histórico Acadêmico',
    'Relatório Desempenho Alunos',
    'Diretoria de Educação Profissional',
    'Gerência de Pessoas e Cultura',
    'Escritório de Inovação',
    'Diretoria de Adm e Finanças',
    'Gerência de Licitação e Compras',
    'Gerência de Contabilidade e Finanças',
    'Gerência de Serviços e Infraestrutura',
    'Conselho Regional',
    'Gerência de Planejamento e Gestão',
    'Unidades Operacionais',
    'Gerência de Tecnologia da Informação',
    'Documentação PDTI/CODETI',
    'Relacionamento com Comunidade',
    'Central de Atendimento Senac',
    'Central de Oportunidades do Egresso',
    'Gerenciamento de Bots'
  ];

  const filteredSectors = useMemo(() => {
    return sectors
      .map((sector) => ({
        ...sector,
        systems: sector.systems.filter(
          (system) =>
            !hiddenTitles.includes(system.title) &&
            (includesSearchText(system.title, searchQuery) ||
              includesSearchText(system.description, searchQuery))
        ),
      }))
      .filter((sector) => sector.systems.length > 0);
  }, [sectors, searchQuery]);

  if (searchQuery && filteredSectors.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-slate-600">
          Nenhum sistema encontrado para "<span className="font-semibold text-blue-600">{searchQuery}</span>"
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-[#004A8D]" style={{ color: '#004A8D' }}>
          Sistemas por Setor
        </h2>
        <p className="text-slate-600 text-lg">Encontre facilmente o sistema que você precisa</p>
      </div>

      {/* Coluna única para evitar o efeito de "coluna vazia" quando um setor é expandido (layout original) */}
      <div className="flex flex-col gap-6">
        {filteredSectors.map((sector, index) => (
          <SectorCard key={index} {...sector} />
        ))}
      </div>
    </div>
  );
}
