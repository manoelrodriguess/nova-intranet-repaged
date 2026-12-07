import { useState, useRef, useEffect } from 'react';
import { Search } from 'lucide-react';

interface SearchItem {
  title: string;
  category?: string;
  type: string;
  icon?: any;
}

export function SearchDropdown({ query, setQuery, isDarkMode }: { query: string; setQuery: (q: string) => void; isDarkMode: boolean }) {
  const [suggestions, setSuggestions] = useState<SearchItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setShowDropdown(val.length > 0);
    // Mock suggestions
    setSuggestions(val.length > 0 ? [{ title: val, type: 'recent' }] : []);
  };

  return (
    <div ref={searchRef} className="relative flex-1 max-w-lg">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Procurar..."
          className={`w-full pl-10 pr-4 py-2 rounded-lg border transition-all bg-card text-muted-foreground placeholder: text-muted-foreground focus:ring-2 focus:ring-blue-500`}
        />
      </div>

      {showDropdown && suggestions.length > 0 && (
        <div className={`absolute top-12 left-0 w-full rounded-lg shadow-xl border z-50 max-h-80 overflow-y-auto bg-card border`}>
          {suggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => {
                setQuery(sug.title);
                setShowDropdown(false);
              }}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-card/50 text-muted-foreground`}
            >
              {sug.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
