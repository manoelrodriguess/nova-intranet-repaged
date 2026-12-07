import { Link } from 'react-router-dom';
import { Card, CardContent } from './ui/card';
import { getIcon } from '../lib/iconMapper';
import { Star } from 'lucide-react';

interface ManualCardProps {
  to: string;
  icon: string | React.ElementType;
  title: string;
  subtitle: string;
  metaRight?: string | React.ReactNode;
  metaLeft?: string;
  footerText?: string;
  isDarkMode?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
} 

export default function ManualCard({ 
  to, 
  icon: Icon, 
  title, 
  subtitle, 
  metaRight, 
  metaLeft, 
  footerText,
  isDarkMode = false,
  isFavorite = false,
  onToggleFavorite
}: ManualCardProps) {
  return (
    <Link to={to} className="block h-full group">
      <Card className={`dashboard-procedure-card motion-card h-full group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border ${
        isDarkMode 
          ? 'bg-slate-800 border-slate-600 hover:border-blue-500' 
          : 'border-slate-300 bg-white'
      }`}>
        <CardContent className="dashboard-procedure-card__content p-0">
          <div className="dashboard-procedure-card__body manual-card__body overflow-hidden space-y-1">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div
                className={`dashboard-procedure-card__icon w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors ${
                  isDarkMode 
                    ? 'bg-blue-900/30 group-hover:bg-blue-600 group-hover:text-white' 
                    : 'bg-blue-50 group-hover:bg-blue-600 group-hover:text-white'
                }`}
              >
                {typeof Icon === 'string' ? (
                  getIcon(Icon, 'w-5 h-5')
                ) : (
                  <Icon className="w-5 h-5" />
                )}
                </div>
                {metaLeft && (
                  <p
                    className={`min-w-0 overflow-hidden text-[10px] font-bold uppercase leading-4 tracking-wider ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}
                    style={{ color: isDarkMode ? undefined : '#004A8D', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2 }}
                  >
                    {metaLeft}
                  </p>
                )}
              </div>
              {onToggleFavorite && (
                <button
                  onClick={(e) => { 
                    e.preventDefault(); 
                    e.stopPropagation(); 
                    onToggleFavorite(); 
                  }}
                  className="hover:scale-125 transition-transform"
                >
                  <Star 
                    className="w-5 h-5"
                    style={isFavorite ? { fill: '#EAB308', color: '#EAB308', strokeWidth: 0 } : { color: '#cbd5e1' }}
                  />
                </button>
              )}
            </div>
            <div>
              <h3 className="dashboard-procedure-card__category manual-card__title truncate text-base font-semibold">
                {title}
              </h3>
              <p className={`mt-1 overflow-hidden text-xs leading-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`} style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2 }}>
                {subtitle}
              </p>
              {metaRight && (typeof metaRight === 'string' ? (
                <span className="inline-flex mt-2 items-center justify-center leading-none text-[10px] px-3 py-1 bg-white border border-slate-200 rounded-full text-slate-400">
                  {metaRight}
                </span>
              ) : metaRight)}
            </div>
          </div>
          <div className={`dashboard-procedure-card__footer manual-card__footer flex items-center justify-between ${isDarkMode ? 'bg-slate-700/50 border-t border-slate-700' : 'border-t border-slate-700'}`}>
            <span className="dashboard-procedure-card__access">
              {footerText ?? 'Acessar'} <span aria-hidden="true">→</span>
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
