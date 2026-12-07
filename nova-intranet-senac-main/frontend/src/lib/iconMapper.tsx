import React from 'react';
import { icons } from 'lucide-react';
export const availableIconNames = Object.keys(icons);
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
  Eye,
  EyeOff,
  Download,
  TrendingDown,
  Wallet,
  Mail,
  Briefcase,
  Calendar,
  Phone,
  User,
  CheckCircle,
  ArrowLeft,
  ExternalLink,
  Search,
  LucideIcon,
  Headphones,
  Baby,
  BarChart3,
  Target,
  Scale,
  Handshake,
  CreditCard,
  PenTool,
  Globe,
  Hammer,
  Zap,
  Camera,
  Brain,
  Accessibility,
  Award,
  HelpCircle,
  Activity,
  Archive
} from 'lucide-react';

// Mapeamento de emojis para ícones Lucide profissionais
// Helper used to normalize keys consistently with getIcon() so that stored emojis
// match regardless of variation selectors or zero-width joiners. We compute a
// normalized version of each map entry during initialization so that lookups
// succeed whether the backend provides the raw emoji or the stripped form.
function normalizeEmojiKey(str: string): string {
  return str.replace(/\uFE0F/g, '').replace(/\u200D/g, '');
}

const rawEmojiToIconMap: Record<string, LucideIcon> = {
  // Pastas e arquivos
  '📁': Folder,
  '📂': Folder,
  '🗂️': Files,
  '📄': FileText,
  '📃': FileText,
  '📑': ClipboardList,
  '📋': ClipboardList,
  
  // Negócios e finanças
  '💰': DollarSign,
  '💸': Wallet,
  '💳': CreditCard,
  '📊': BarChart3,
  '📈': TrendingUp,
  '📉': TrendingDown,
  '🏷️': Tag,
  '🛒': ShoppingCart,
  
  // Educação e conhecimento
  '🎓': GraduationCap,
  '📚': BookOpen,
  '📖': BookOpen,
  
  // Tecnologia
  '💻': Monitor,
  '🔒': Lock,
  '🔐': Lock,
  '🛠️': Wrench,
  '🔧': Wrench,
  '⚙️': Settings,
  
  // Administração
  '👤': User,
  '👥': Users,
  '💼': Briefcase,
  '🏛️': Building2,
  '📦': Package,
  '🧾': ClipboardList,
  
  // Transporte
  '🚗': Car,
  
  // Padrões
  '📧': Mail,
  '🔔': Bell,
  '👁️': Eye,
  '📅': Calendar,
  '📆': Calendar,
  '☎️': Phone,
  '📞': Phone,
  '📝': FileText,
  
  // Novos ícones para homepage
  '🎧': Headphones,
  '👶': Baby,
  '👔': Briefcase,
  '👨‍🎓': GraduationCap,
  '🎯': Target,
  '⚖️': Scale,
  '🤝': Handshake,
  '✍️': PenTool,
  '🌐': Globe,
  '🔨': Hammer,
  '🎉': Zap,
  '📷': Camera,
  '🧠': Brain,
  '♿': Accessibility,
  '✅': CheckCircle,
};

// Build a second map that contains both the original emoji and the normalized
// form, so lookups work regardless of which variant we receive from the API.
const emojiToIconMap: Record<string, LucideIcon> = {};
Object.entries(rawEmojiToIconMap).forEach(([key, icon]) => {
  emojiToIconMap[key] = icon;
  const norm = normalizeEmojiKey(key);
  if (norm !== key) emojiToIconMap[norm] = icon;
});

/**
 * Obtém o componente Lucide React baseado em um emoji
 * @param emoji - Emoji ou nome do ícone
 * @param className - Classe CSS opcional
 * @returns Componente React do ícone
 */
export function getIcon(emoji: string | undefined, className = 'w-5 h-5 text-muted-foreground'): React.ReactNode {
  // Keep the original string around for a fallback lookup since the normalization
  // step strips characters that may be significant in the map keys (e.g. ZWJs).
  const original = emoji;

  // Normalize and strip variation selectors / zero-width joiners in order to
  // match the keys we precomputed in `emojiToIconMap`.
  const normalized = emoji ? emoji.replace(/\uFE0F/g, '').replace(/\u200D/g, '') : undefined;

  // Ensure a visible text color exists — if caller didn't include a `text-` class, append muted foreground
  const hasTextClass = /(^|\s)text-[^\s]+/.test(className);
  const finalClass = hasTextClass ? className : `${className} text-muted-foreground`;

  // PRIORITY 1: Try normalized key, then original string.
  let IconComponent: LucideIcon | undefined;
  if (normalized) {
    IconComponent = emojiToIconMap[normalized] || icons[normalized as keyof typeof icons];
  }
  if (!IconComponent && original) {
    IconComponent = emojiToIconMap[original];
  }
  if (IconComponent) return <IconComponent className={finalClass} />;

  // PRIORITY 2: If not mapped, render as emoji span fallback using whatever we
  // were able to preserve from the input (prefer normalized for consistency).
  const display = normalized || original || '';
  if (display && /[^\u0000-\u007F]/.test(display)) {
    return (
      <span className={`${finalClass} inline-flex items-center justify-center`} aria-hidden>
        {display}
      </span>
    );
  }

  // Fallback: return a visible emoji folder
  return (
    <span className={`${finalClass} inline-flex items-center justify-center`} aria-hidden>
      📁
    </span>
  );
}

/**
 * Retorna apenas o componente Lucide (sem wrapper)
 */
export function getIconComponent(emoji: string | undefined): LucideIcon {
  if (!emoji) return Folder;
  return emojiToIconMap[emoji] || Folder;
}

/**
 * Mapa de cores profissionais por tipo de documento
 */
export const colorMap: Record<string, string> = {
  PDF: 'text-red-500',
  DOC: 'text-blue-500',
  XLS: 'text-green-500',
  LINK: 'text-purple-500',
};

/**
 * Normaliza variações comuns do tipo do documento vindas do front, backend ou MIME type.
 */
export function normalizeDocumentType(docType?: string): string | undefined {
  if (!docType) return undefined;

  const normalized = docType.trim().toUpperCase();

  if (normalized === 'PDF' || normalized.includes('APPLICATION/PDF')) {
    return 'PDF';
  }

  if (
    normalized === 'DOC' ||
    normalized === 'DOCX' ||
    normalized.includes('MSWORD') ||
    normalized.includes('WORDPROCESSINGML')
  ) {
    return 'DOC';
  }

  if (
    normalized === 'XLS' ||
    normalized === 'XLSX' ||
    normalized.includes('EXCEL') ||
    normalized.includes('SPREADSHEETML')
  ) {
    return 'XLS';
  }

  if (normalized === 'LINK' || normalized === 'URL') {
    return 'LINK';
  }

  return normalized;
}

/**
 * Mapa de ícones por tipo de documento
 */
export function getDocumentIcon(type?: string, className = 'w-5 h-5 text-muted-foreground'): React.ReactNode {
  const finalClass = className;
  const normalizedType = normalizeDocumentType(type);

  switch (normalizedType) {
    case 'PDF':
      return <span className={finalClass} aria-hidden>📄</span>;
    case 'DOC':
      return <span className={finalClass} aria-hidden>📄</span>;
    case 'XLS':
      return <span className={finalClass} aria-hidden>📊</span>;
    case 'LINK':
      return <span className={finalClass} aria-hidden>🔗</span>;
    default:
      return <span className={finalClass} aria-hidden>📄</span>;
  }
}

/**
 * Retorna o rótulo legível para um tipo de documento
 */
export function getDocumentTypeLabel(docType?: string): string {
  switch (normalizeDocumentType(docType)) {
    case 'PDF':
      return 'PDF';
    case 'DOC':
      return 'Word (DOC)';
    case 'XLS':
      return 'Excel (XLS)';
    case 'LINK':
      return 'Link';
    default:
      return 'Documento';
  }
}
