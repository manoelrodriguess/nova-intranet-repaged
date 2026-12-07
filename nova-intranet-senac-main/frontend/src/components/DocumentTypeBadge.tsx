import { FileSpreadsheet, FileText, Link2 } from 'lucide-react';
import { getDocumentTypeLabel, normalizeDocumentType } from '../lib/iconMapper';

function PdfIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19c-2-1 3-5 9-6 4-.7 8-.3 7 1.5-.8 1.8-5.3-.4-7.4-3.5-2.6-3.7-3.3-8-1.4-8 2.5 0-.4 8.7-3.3 13.1C6.3 18.5 4.9 19.5 4 19Z" />
    </svg>
  );
}

const documentBadges = {
  PDF: { Icon: PdfIcon, backgroundColor: '#b91c1c' },
  DOC: { Icon: FileText, backgroundColor: '#1d4ed8' },
  XLS: { Icon: FileSpreadsheet, backgroundColor: '#15803d' },
  LINK: { Icon: Link2, backgroundColor: '#6d28d9' },
};

export function DocumentTypeBadge({ type, title, url }: { type?: string; title?: string; url?: string }) {
  const declaredType = normalizeDocumentType(type);
  const extension = url?.split(/[?#]/, 1)[0].match(/\.([a-z\d]+)$/i)?.[1];
  const titleExtension = title?.match(/\.([a-z\d]+)$/i)?.[1];
  const documentType = [declaredType, normalizeDocumentType(extension), normalizeDocumentType(titleExtension)]
    .find((candidate): candidate is keyof typeof documentBadges =>
      !!candidate && Object.prototype.hasOwnProperty.call(documentBadges, candidate));

  if (documentType) {
    const { Icon, backgroundColor } = documentBadges[documentType];
    return (
      <span
        className="document-type-icon flex items-center justify-center rounded-lg"
        style={{ backgroundColor, color: '#fff' }}
        role="img"
        aria-label={getDocumentTypeLabel(documentType)}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className="document-type-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background text-xs font-bold text-muted-foreground shadow-sm">
      Arquivo
    </span>
  );
}
