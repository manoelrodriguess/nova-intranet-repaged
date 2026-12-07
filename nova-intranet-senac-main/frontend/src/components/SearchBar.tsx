import { useRef } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function SearchBar({ searchQuery, setSearchQuery }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="relative group">
        <button
          type="button"
          onClick={() => inputRef.current?.focus()}
          aria-label="Buscar"
          className="absolute left-4 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center border-0 bg-transparent transition-colors hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400"
        >
          <Search className="h-full w-full" color="#F7941D" />
        </button>
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar sistemas, serviços ou documentos..."
          className="w-full pl-14 pr-6 py-4 text-lg bg-white rounded-2xl shadow-lg outline-none transition-all placeholder:text-slate-400"
          style={{borderWidth: '2px', borderColor: '#F7941D'}}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <span className="text-xl">×</span>
          </button>
        )}
      </div>
      {searchQuery && (
        <p className="text-sm text-slate-600 mt-3 text-center">
          Buscando por: <span className="font-semibold" style={{color: '#004A8D'}}>&quot;{searchQuery}&quot;</span>
        </p>
      )}
    </div>
  );
}
