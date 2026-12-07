import { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';

interface Notification {
  id: number;
  type: string;
  title: string;
  time: string;
  icon: any;
}

export function NotificationsPanel({ notifications, isDarkMode }: { notifications: Notification[]; isDarkMode: boolean }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationsCleared, setNotificationsCleared] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const visibleNotifications = notificationsCleared ? [] : notifications;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={notifRef} className="relative overflow-visible">
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all bg-card hover:bg-slate-100 dark:hover:bg-slate-600 text-muted-foreground dark:text-white outline-none`}
      >
        <Bell className="w-5 h-5" />
        <span className="text-sm font-medium">Notificações ({visibleNotifications.length})</span>
      </button>

      {showNotifications && (
        <div
          className={`absolute top-full mt-3 origin-top-right rounded-lg shadow-xl border z-50 bg-card max-h-[calc(100vh-5rem)] overflow-y-auto`}
          style={{ right: '100%', width: 'min(30rem, calc(100vw - 2rem))' }}
        >
          <div className="p-4 border-b border rounded-lg flex items-center justify-between gap-3 text-foreground">
            <span className="font-semibold">Notificações</span>
            {visibleNotifications.length > 0 && (
              <button
                type="button"
                onClick={() => setNotificationsCleared(true)}
                className="text-xs font-semibold hover:underline"
                style={{ color: '#004A8D' }}
              >
                Limpar notificações
              </button>
            )}
          </div>
          {visibleNotifications.length === 0 ? (
            <div className={`p-4 text-sm text-muted-foreground text-center`}>
              Nenhuma notificação
            </div>
          ) : (
            <div className="space-y-0">
              {visibleNotifications.map((notif) => (
                <div key={notif.id} className={`p-3 border-b border-border last:border-b-0 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors`}>
                  <p className={`text-sm font-medium text-foreground leading-snug`}>{notif.title}</p>
                  <p className={`text-xs text-muted-foreground`}>{notif.time}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
