import type { LucideIcon } from 'lucide-react';
import { Star } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import type { DashboardCardSetting } from '../../lib/dashboardCustomization';

export type DashboardProcedure = DashboardCardSetting & { icon: LucideIcon };
type Props = {
  item: DashboardProcedure;
  variant: 'recent' | 'favorite' | 'manual';
  isDarkMode?: boolean;
  favorite: boolean;
  onOpen: (item: DashboardProcedure) => void;
  onToggleFavorite: (id: string) => void;
};

// Keep each variant's existing sizes, hover states and event propagation.
export function DashboardProcedureCard({ item, variant, isDarkMode = false, favorite, onOpen, onToggleFavorite }: Props) {
  if (variant === 'recent') return (
    <Card

      className={`dashboard-procedure-card motion-card group hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden border ${
        isDarkMode 
          ? 'bg-slate-800 border-slate-600' 
          : 'border-slate-300 bg-white'
      }`}
      onClick={() => onOpen(item)}
    >
      <CardContent className="dashboard-procedure-card__content p-0">
        <div className="dashboard-procedure-card__body p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className={`w-9 h-9 rounded-lg flex items-center text-blue-600 ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}> 
              <item.icon className="w-5 h-5" />
            </div>
            <button
              onClick={e => { e.stopPropagation(); onToggleFavorite(item.id); }}
              className="motion-pressable hover:scale-125 transition-transform"
            >
              <Star 
                className="w-5 h-5"
                style={favorite ? { fill: '#EAB308', color: '#EAB308', strokeWidth: 0 } : { color: '#cbd5e1' }}
              />
            </button>
          </div>
          <div>
            <p className={`dashboard-procedure-card__category text-base font-semibold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} style={{color: isDarkMode ? undefined : '#004A8D'}}>{item.category}</p>
            <h3 className={`font-normal text-sm mt-2 transition-colors ${isDarkMode ? 'text-white group-hover:text-blue-400' : 'text-slate-800 group-hover:text-blue-700'}`}>
              {item.title}
            </h3>
            {item.lines.map((line) => <p key={line} className="mt-1 text-xs text-muted-foreground">{line}</p>)}
          </div>
        </div>
        <div className="dashboard-procedure-card__footer">
          <button type="button" className="dashboard-procedure-card__access" onClick={(event) => { event.stopPropagation(); onOpen(item); }} aria-label={`Acessar ${item.title}`}>
            Acessar <span aria-hidden="true">→</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
  if (variant === 'favorite') return (
    <Card

      className={`dashboard-procedure-card motion-card group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border-2 border-yellow-300 ${
        isDarkMode 
          ? 'bg-slate-800 hover:border-yellow-400' 
          : 'bg-white hover:border-yellow-400'
      }`}
      onClick={() => onOpen(item)}
    >
      <CardContent className="dashboard-procedure-card__content p-0">
        <div className="dashboard-procedure-card__body p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className={`w-9 h-9 rounded-lg flex items-center text-blue-600 ${isDarkMode ? 'bg-blue-900/30 group-hover:bg-blue-600 group-hover:text-white' : 'bg-blue-50 group-hover:bg-blue-600 group-hover:text-white'} transition-colors`}>
              <item.icon className="w-5 h-5" />
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
              className="motion-pressable hover:scale-125 transition-transform"
            >
              <Star 
                className="w-5 h-5"
                style={{ fill: '#EAB308', color: '#EAB308', strokeWidth: 0 }}
              />
            </button>
          </div>
          <div>
            <p className={`dashboard-procedure-card__category text-base font-semibold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} style={{color: isDarkMode ? undefined : '#004A8D'}}>{item.category}</p>
            <h3 className={`font-normal text-sm mt-2 transition-colors ${isDarkMode ? 'text-white group-hover:text-blue-400' : 'text-slate-800 group-hover:text-blue-700'}`}>
              {item.title}
            </h3>
            {item.lines.map((line) => <p key={line} className="mt-1 text-xs text-muted-foreground">{line}</p>)}
          </div>
        </div>
        <div className="dashboard-procedure-card__footer">
          <button type="button" className="dashboard-procedure-card__access" onClick={(event) => { event.stopPropagation(); onOpen(item); }} aria-label={`Acessar ${item.title}`}>
            Acessar <span aria-hidden="true">→</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
  if (variant === 'manual') return (
    <Card

      onClick={() => onOpen(item)}
      className={`dashboard-procedure-card motion-card group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border ${
        isDarkMode 
          ? 'bg-slate-800 border-slate-600 hover:border-blue-500' 
          : 'border-slate-300 bg-white'
      }`}
    >
      <CardContent className="dashboard-procedure-card__content p-0">
        <div className="dashboard-procedure-card__body p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className={`w-8 h-8 rounded-lg flex items-center text-blue-600 ${isDarkMode ? 'bg-blue-900/30 group-hover:bg-blue-600 group-hover:text-white' : 'bg-blue-50 group-hover:bg-blue-600 group-hover:text-white'} transition-colors`}>
              <item.icon className="w-4 h-4" />
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
              className="motion-pressable hover:scale-125 transition-transform"
            >
              <Star 
                className="w-5 h-5"
                style={favorite ? { fill: '#EAB308', color: '#EAB308', strokeWidth: 0 } : { color: '#cbd5e1' }}
              />
            </button>
          </div>
          <div>
            <p className={`dashboard-procedure-card__category text-base font-semibold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} style={{color: isDarkMode ? undefined : '#003D82'}}>{item.category}</p>
            <h3 className={`font-normal text-sm mt-2 transition-colors ${isDarkMode ? 'text-white group-hover:text-blue-400' : 'text-slate-800 group-hover:text-blue-700'}`}>
              {item.title}
            </h3>
            {item.lines.map((line) => <p key={line} className="mt-1 text-xs text-muted-foreground">{line}</p>)}
          </div>
        </div>
        <div className="dashboard-procedure-card__footer">
            <button type="button" className="dashboard-procedure-card__access" onClick={(event) => { event.stopPropagation(); onOpen(item); }} aria-label={`Acessar ${item.title}`}>
              Acessar <span aria-hidden="true">→</span>
            </button>
          </div>
      </CardContent>
    </Card>
  );
  return null;
}
