import React from 'react';
import {
  Folder,
  ShoppingCart,
  Tag,
  FileText,
  GraduationCap,
  FileIcon,
  Monitor,
  Lock,
  Files,
  ClipboardList,
  DollarSign,
  Users,
  Wrench,
  Package,
  Car,
  Building2,
  TrendingUp,
  BookOpen,
  FileSpreadsheet,
  Settings,
  Bell,
  Mail,
  User,
  CheckCircle,
  LucideIcon,
} from 'lucide-react';
import { Button } from './button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu';

// Lista de ícones profissionais disponíveis
const professionalIcons: { icon: LucideIcon; name: string; emoji: string }[] = [
  { icon: Folder, name: 'Pasta', emoji: '📁' },
  { icon: Files, name: 'Arquivos', emoji: '🗂️' },
  { icon: FileText, name: 'Documento', emoji: '📄' },
  { icon: ClipboardList, name: 'Checklist', emoji: '🧾' },
  { icon: ShoppingCart, name: 'Compras', emoji: '🛒' },
  { icon: Tag, name: 'Tag/Etiqueta', emoji: '🏷️' },
  { icon: DollarSign, name: 'Finanças', emoji: '💰' },
  { icon: TrendingUp, name: 'Crescimento', emoji: '📈' },
  { icon: GraduationCap, name: 'Educação', emoji: '🎓' },
  { icon: BookOpen, name: 'Manual/Livro', emoji: '📚' },
  { icon: Monitor, name: 'Tecnologia', emoji: '💻' },
  { icon: Lock, name: 'Segurança', emoji: '🔒' },
  { icon: Wrench, name: 'Ferramentas', emoji: '🛠️' },
  { icon: Package, name: 'Pacote', emoji: '📦' },
  { icon: Users, name: 'Pessoas', emoji: '👥' },
  { icon: User, name: 'Usuário', emoji: '👤' },
  { icon: Building2, name: 'Empresa', emoji: '🏛️' },
  { icon: Car, name: 'Transporte', emoji: '🚗' },
  { icon: Mail, name: 'Email', emoji: '📧' },
  { icon: Bell, name: 'Notificação', emoji: '🔔' },
  { icon: Settings, name: 'Configurações', emoji: '⚙️' },
  { icon: CheckCircle, name: 'Confirmado', emoji: '✅' },
  { icon: FileSpreadsheet, name: 'Planilha', emoji: '📊' },
];

interface IconSelectorProps {
  value: string;
  onChange: (emoji: string) => void;
  placeholder?: string;
}

export function IconSelector({ value, onChange, placeholder = 'Selecionar ícone...' }: IconSelectorProps) {
  // Encontra o ícone selecionado
  const selectedIcon = professionalIcons.find(item => item.emoji === value);
  const IconComponent = selectedIcon?.icon || Folder;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between"
          type="button"
        >
          <div className="flex items-center gap-2">
            <IconComponent className="w-4 h-4 text-muted-foreground" />
            <span>{selectedIcon?.name || placeholder}</span>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <div className="grid grid-cols-2 gap-2 p-2 max-h-80 overflow-y-auto">
          {professionalIcons.map((item) => (
            <button
              key={item.emoji}
              onClick={() => onChange(item.emoji)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                value === item.emoji
                  ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              type="button"
            >
              <item.icon className="w-4 h-4 text-muted-foreground" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
