import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { api } from '../lib/api';
import { Home } from 'lucide-react';

type AddDocumentFormProps = {
  sectorName?: string;
  onCreated?: () => void;
  embedded?: boolean;
};

export function AddDocumentForm({ sectorName = 'Setor', onCreated, embedded = false }: AddDocumentFormProps) {
  const [form, setForm] = useState({
    title: '',
    url: '',
    icon: '📄',
    docType: 'PDF',
  });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isValidUrl = (v: string) => {
    if (!v) return true;
    return v.startsWith('#') || v.startsWith('http://') || v.startsWith('https://');
  };

  const getAccept = () => {
    if (form.docType === 'PDF') {
      return '.pdf,application/pdf';
    }
    return '';
  };

  useEffect(() => {
    let icon = '📄';
    switch (form.docType) {
      case 'PDF': icon = '📄'; break;
      case 'DOC': icon = '📝'; break;
      case 'XLS': icon = '📊'; break;
      case 'LINK': icon = '🔗'; break;
    }
    setForm(f => ({ ...f, icon }));
  }, [form.docType]);

  const getUrlLabel = () => {
    switch (form.docType) {
      case 'PDF': return 'Importar PDF';
      case 'DOC': return 'Importar DOC';
      case 'XLS': return 'Importar XLS';
      case 'LINK': return 'URL do documento';
      default: return 'URL do documento';
    }
  };

  const createDocument = async () => {
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    if (form.title.trim().length < 2) {
      setError('Título obrigatório (mínimo 2 caracteres)');
      setSubmitting(false);
      return;
    }

    if (form.docType === 'LINK' && form.url && !isValidUrl(form.url)) {
      setError('URL inválida');
      setSubmitting(false);
      return;
    }

    if (form.docType !== 'LINK' && !file) {
      setError('Arquivo obrigatório para este tipo de documento');
      setSubmitting(false);
      return;
    }

    try {
      if (file) {
        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('file', file);
        formData.append('docType', form.docType);
        formData.append('type', 'DOCUMENT');
        formData.append('sector_name', sectorName);
        formData.append('icon', form.icon);
        await api.adminCreateDocument(formData);
      } else {
        await api.adminCreateDocument({
          ...form,
          sector_name: sectorName,
        });
      }
      setSuccess('Documento adicionado com sucesso!');
      setTimeout(() => {
        onCreated?.();
      }, 1500);
    } catch (err: any) {
      setError('Erro ao adicionar documento: ' + (err?.message || ''));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={embedded ? 'w-full' : 'w-full max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto'}>
      <Card className={embedded ? 'embedded-document-form w-full border-0 bg-transparent shadow-none' : 'w-full rounded-2xl shadow-xl p-8 space-y-8 overflow-hidden bg-card border'}>
        <CardContent>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          {success && <div className="text-green-600 text-sm">{success}</div>}

          <div className={embedded ? 'document-form-field' : 'mb-4'}>
            <label className="block text-sm font-medium mb-2">Título *</label>
            <Input
              placeholder="Nome do documento"
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setError(null);
                setSuccess(null);
              }}
            />
          </div>

          <div className={embedded ? 'document-form-field' : 'mb-4'}>
            <label className="block text-sm font-medium mb-2">Tipo de documento</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={form.docType}
              onChange={(e) => setForm({ ...form, docType: e.target.value })}
              title="Selecione o tipo de documento"
            >
              <option value="PDF">PDF</option>
              <option value="DOC">Word (DOC)</option>
              <option value="XLS">Excel (XLS)</option>
              <option value="LINK">Link</option>
            </select>
          </div>

          <div className={embedded ? 'document-form-field' : 'mb-4'}>
            <label className="block text-sm font-medium mb-2">{getUrlLabel()}</label>
            {form.docType === 'LINK' ? (
              <Input
                placeholder="https://exemplo.com/documento.pdf ou # para placeholder"
                value={form.url}
                onChange={(e) => {
                  setForm({ ...form, url: e.target.value });
                  setError(null);
                  setSuccess(null);
                }}
              />
            ) : (
              <input
                type="file"
                accept={getAccept()}
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                  setError(null);
                  setSuccess(null);
                }}
                className="w-full border rounded px-3 py-2"
                title="Selecione o arquivo do documento"
              />
            )}
            <p className="text-xs text-muted-foreground mt-2">
              {form.docType === 'LINK'
                ? 'Deixe vazio ou use # se o documento ainda não estiver disponível'
                : form.docType === 'PDF'
                ? 'Selecione o arquivo para upload (apenas PDF)'
                : 'Selecione o arquivo para upload (Word/Excel ou outro)'}
            </p>
          </div>

          <div className={embedded ? 'document-form-actions flex gap-2' : 'flex gap-2 pt-8 mt-6'}>
            <Button
              onClick={createDocument}
              disabled={submitting || form.title.trim().length < 2}
              className="flex-1 bg-blue-600 hover:bg-blue-700 shadow-md"
            >
              {submitting ? 'Adicionando...' : 'Adicionar Documento'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AddDocument() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sectorName = searchParams.get('sectorName') || 'Setor';

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="mx-auto w-full max-w-7xl px-4 pt-4">
        <button type="button" className="rounded-lg border bg-card px-3 py-2 text-sm" onClick={handleGoBack}>Voltar</button>
      </div>
      <div className="flex-1 px-4 pb-12 flex items-center justify-center">
        <AddDocumentForm sectorName={sectorName} onCreated={handleGoBack} />
      </div>
    </div>
  );
}
