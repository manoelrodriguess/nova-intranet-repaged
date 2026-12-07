import { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useTheme } from 'next-themes';

export function DocumentModal({ open, onOpenChange, title, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(15, 23, 42, .62)', backdropFilter: 'blur(2px)' }} />
        <Dialog.Content aria-describedby={undefined} className="document-form-modal" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 1001, width: 'min(32rem, calc(100vw - 2rem))', maxHeight: '92vh', overflowY: 'auto', borderRadius: '1rem', border: `1px solid ${dark ? '#475569' : '#dbe3ec'}`, backgroundColor: dark ? '#1f2937' : '#ffffff', color: dark ? '#f8fafc' : '#172033', boxShadow: '0 28px 80px rgba(15, 23, 42, .38)' }}>
          <div className="document-modal-header flex items-center justify-between border-b">
            <Dialog.Title className="text-xl font-bold text-foreground">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-accent" aria-label="Fechar"><X className="h-5 w-5" /></button>
            </Dialog.Close>
          </div>
          <div className="edit-document-form document-modal-body">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
