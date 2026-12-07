import { Header } from '../components/Header';
import { SearchBar } from '../components/SearchBar';
import { MostAccessedSection } from '../components/MostAccessedSection';
import { SectorsSections } from '../components/SectorsSections';
import { Link } from 'react-router-dom';
import { Phone, ArrowRight } from 'lucide-react';

type HomePageProps = {
  isLoggedIn: boolean;
  onLogout: () => void;
  onLoginClick: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  textScale: number;
  onTextScaleChange: (scale: number) => void;
};

export default function HomePage({
  isLoggedIn,
  onLogout,
  onLoginClick,
  searchQuery,
  setSearchQuery,
  textScale,
  onTextScaleChange,
}: HomePageProps) {
  return (
    <div className="min-h-screen bg-app">
      <Header 
        isLoggedIn={isLoggedIn}
        mode="public"
        showIntranetBrand
        onLogout={onLogout} 
        onLoginClick={onLoginClick}
        textScale={textScale}
        onTextScaleChange={onTextScaleChange}
      />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-12 page-border">
        <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        <MostAccessedSection searchQuery={searchQuery} />
        <SectorsSections searchQuery={searchQuery} />
      </main>
    </div>
  );
}
