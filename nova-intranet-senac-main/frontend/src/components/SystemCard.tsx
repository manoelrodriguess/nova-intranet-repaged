import React from 'react';
import { ArrowRight, Folder as FolderIcon } from 'lucide-react';
import { getIcon } from '../lib/iconMapper';
import { api, getUser } from '../lib/api';
import { resolveToolUrl } from '../lib/toolLinks';
// Using local inline SVG icons to ensure rendering on the homepage

// NOTE: the inline helper is no longer used, icons are passed directly

interface SystemCardProps {
  toolId?: string;
  title: string;
  description?: string;
  icon: string | React.ReactNode;
  color: string;
  url?: string;
  compact?: boolean;
}

export function SystemCard({ toolId, title, description, icon, color: _color, url = '#', compact = false }: SystemCardProps) {
  const handleClick = () => {
    const finalUrl = resolveToolUrl(title, url);
    if (finalUrl !== '#') {
      window.open(finalUrl, '_blank', 'noopener,noreferrer');
    }

    // NOTE: Tool click tracking removed - access_logs now tracks logins only
    // if (toolId && getUser()) {
    //   api.clickTool(toolId).catch(() => {
    //     /* ignore */
    //   });
    // }
  };

  const renderIcon = () => {
    if (React.isValidElement(icon)) {
      return icon;
    }
    if (typeof icon === 'string') {
      try {
        return getIcon(icon, compact ? 'w-4 h-4' : 'w-6 h-6');
      } catch {
        return <FolderIcon className={compact ? 'w-4 h-4 text-white' : 'w-6 h-6 text-white'} />;
      }
    }
    if (typeof icon === 'function') {
      const IconComp = icon as React.ElementType;
      return <IconComp className={compact ? 'w-4 h-4' : 'w-6 h-6'} />;
    }
    return <FolderIcon className={compact ? 'w-4 h-4 text-white' : 'w-6 h-6 text-white'} />;
  };

  return (
    <button
      onClick={handleClick}
      className={`home-system-card group relative rounded-xl shadow-sm hover:shadow-2xl transition-all duration-300 text-left border hover:-translate-y-1 ${
        compact ? 'home-system-card--compact' : 'p-5'
      }`}
    >
      <div className={compact ? 'home-system-card__icons' : 'relative flex items-center justify-between mb-3'}>
        <div
          className={`home-card-icon flex items-center justify-center ${compact ? 'w-8 h-8' : 'w-12 h-12'} rounded-xl transition-transform`}
        >
          {renderIcon()}
        </div>
        <ArrowRight className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-slate-400 group-hover:text-blue-700 group-hover:translate-x-1 transition-all`} />
      </div>

      <div className={compact ? 'home-system-card__text' : 'relative'}>
        <h3 className={`font-semibold text-slate-800 dark:text-white group-hover:text-blue-700 transition-colors ${compact ? 'text-sm mb-0.5' : 'mb-1'}`}>
          {title}
        </h3>
        {description && <p className="text-xs text-slate-600 line-clamp-2">{description}</p>}
      </div>
    </button>
  );
}
