import Breadcrumbs from '../components/Breadcrumbs';
import { Card } from '../components/ui/card';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, X, Trash2 } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import type { EventInput, EventContentArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import ptLocale from '@fullcalendar/core/locales/pt';
import { api, getUser } from '../lib/api';

export default function CorporateCalendar({}: {}) {
  const [enabledCategories, setEnabledCategories] = useState<Record<string, boolean>>({});
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [events, setEvents] = useState<EventInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  // dialog state for professional modal
  const [dialogEvent, setDialogEvent] = useState<{ title: string; description: string; extra?: string; situacaoType?: string } | null>(null);
  // edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [formData, setFormData] = useState<any>({
    title: '',
    start: '',
    end: '',
    all_day: true,
    category: '',
    description: '',
    situacao: 'agendado'
  });
  const [editPanelOpen, setEditPanelOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  useEffect(() => {
    const currentUser = getUser();
    setUser(currentUser);
  }, []);
  useEffect(() => {
    if (dialogEvent) console.log('dialog opened:', dialogEvent);
    else console.log('dialog closed');
  }, [dialogEvent]);
  // determine initial view based on viewport width for better mobile UX
  const [initialView, setInitialView] = useState<'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'>('dayGridMonth');
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    const choose = () => {
      if (window.innerWidth < 640) {
        setInitialView('timeGridWeek');
      } else {
        setInitialView('dayGridMonth');
      }
    };
    choose();
    window.addEventListener('resize', choose);
    return () => window.removeEventListener('resize', choose);
  }, []);

  // ensure toolbar buttons have some breathing room on mobile; fullcalendar
  // tends to squish them together.
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .fc .fc-toolbar .fc-button {
        margin: 0 0.5rem !important;
      }
      /* ensure toolbar contents are vertically centered and title is centered over calendar */
      .fc .fc-toolbar {
        display: flex !important;
        align-items: center !important;
      }
      .fc .fc-toolbar > div {
        display: flex !important;
        align-items: center !important;
      }
      .fc .fc-toolbar .fc-center {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      .fc .fc-toolbar .fc-toolbar-title {
        margin: 0 !important;
        padding: 0 !important;
        line-height: 1 !important;
      }
      /* force true centering regardless of left/right widths */
      .fc .fc-toolbar {
        position: relative !important;
      }
      .fc .fc-toolbar .fc-center {
        position: absolute !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        width: auto !important;
      }
      /* dark mode: make header row match background */
      .dark .fc .fc-col-header-cell,
      .dark .fc .fc-col-header-cell .fc-col-header-cell-cushion {
        background: #374151 !important; /* slate-700 */
        color: #d1d5db !important;     /* slate-300 */
      }
      @media (max-width: 640px) {
        .fc .fc-toolbar {
          display: flex !important;
          flex-wrap: wrap;
        }
        .fc .fc-toolbar > div {
          flex: 1 1 100%;
          display: flex;
          justify-content: center;
          margin-bottom: 0.25rem;
        }
        .fc .fc-toolbar .fc-left,
        .fc .fc-toolbar .fc-center,
        .fc .fc-toolbar .fc-right {
          justify-content: center;
        }
        .fc .fc-toolbar .fc-left .fc-button,
        .fc .fc-toolbar .fc-left .fc-button-group {
          margin-right: 0.75rem !important;
        }
        /* force compact square cells on mobile */
        .fc {
          font-size: 0.55rem !important;
        }
        .fc .fc-daygrid {
          border-collapse: collapse !important;
        }
        .fc .fc-daygrid-day {
          width: calc(100vw / 7) !important;
          max-width: calc(100vw / 7) !important;
          height: calc(100vw / 7) !important;
          max-height: calc(100vw / 7) !important;
          overflow: hidden !important;
          vertical-align: top !important;
          padding: 0.02rem !important;
          box-sizing: border-box !important;
        }
        .fc .fc-daygrid-day-frame {
          display: flex !important;
          flex-direction: column !important;
          height: 100% !important;
          padding: 0 !important;
          gap: 0 !important;
        }
        .fc .fc-daygrid-day-number {
          padding: 0.08rem 0.1rem !important;
          font-size: 0.5rem !important;
          font-weight: 700;
          flex-shrink: 0;
          line-height: 1 !important;
        }
        .fc .fc-daygrid-day-content {
          padding: 0 !important;
          overflow: hidden !important;
          flex: 0 1 auto;
          min-height: 0;
          gap: 0 !important;
        }
        .fc .fc-event {
          margin: 0 !important;
          padding: 0.01rem !important;
        }
        .fc .fc-event-title {
          font-size: 0.4rem !important;
          line-height: 0.9 !important;
          padding: 0 !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        .fc .fc-col-header-cell {
          padding: 0.15rem 0 !important;
        }
      }
      /* Desktop: apply the visual nudge so title aligns nicely with buttons */
      @media (min-width: 641px) {
        .fc .fc-toolbar h2.fc-toolbar-title,
        .fc .fc-toolbar .fc-toolbar-title {
          display: inline-block !important;
          transform: translateX(-35px) !important;
          margin-left: -35px !important;
          padding: 0 !important;
          font-weight: bold !important;
          text-transform: capitalize !important;
        }
      }
      /* Mobile: remove absolute nudge and make the title behave as a normal block
         so it doesn't collide with the toolbar wrapping and keeps spacing tight. */
      @media (max-width: 640px) {
        .fc .fc-toolbar h2.fc-toolbar-title,
        .fc .fc-toolbar .fc-toolbar-title {
          display: block !important;
          transform: none !important;
          margin-left: 0 !important;
          padding: 0 0.25rem !important;
          font-weight: 700 !important;
          text-transform: capitalize !important;
        }
        /* tighten toolbar vertical spacing on mobile */
        .fc .fc-toolbar {
          gap: 0.25rem !important;
          padding-bottom: 0.1rem !important;
          margin-bottom: 0.15rem !important;
        }
        .fc .fc-toolbar > div { justify-content: center !important; width: 100% !important; }
      }
    `;
    // Add refined CSS to center the title while keeping left/right controls functional
    style.textContent += `
      /* toolbar layout: use flex so center can remain centered without absolute positioning */
      .fc .fc-toolbar {
        position: relative !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 0.5rem !important;
        margin-bottom: 0.25rem !important; /* reduce space below toolbar */
        padding-bottom: 0.25rem !important;
      }
      /* make each chunk a flex container; left and right will grow, center won't */
      .fc .fc-toolbar > div {
        display: flex !important;
        align-items: center !important;
      }
      .fc .fc-toolbar .fc-left { justify-content: flex-start !important; flex: 1 1 0%; }
      .fc .fc-toolbar .fc-center { justify-content: center !important; flex: 0 0 auto; text-align: center !important; }
      .fc .fc-toolbar .fc-right { justify-content: flex-end !important; flex: 1 1 0%; }
      .fc .fc-toolbar .fc-toolbar-title { margin: 0 !important; padding: 0 !important; }
      /* reduce space between toolbar and calendar content */
      .fc .fc-toolbar + * {
        margin-top: 0 !important;
        padding-top: 0 !important;
      }
      .fc .fc-col-header {
        margin-top: 0 !important;
        padding-top: 0.1rem !important;
      }
      .fc .fc-daygrid-body {
        margin-top: 0 !important;
      }
      /* extra fallback selectors to ensure we catch any DOM variants */
      /* Desktop only: apply the transform nudge */
      @media (min-width: 641px) {
        .fc .fc-toolbar h2.fc-toolbar-title,
        .fc .fc-toolbar .fc-toolbar-title {
          display: inline-block !important;
          transform: translateX(-60px) !important;
          margin-left: -60px !important;
          padding: 0 !important;
          font-weight: bold !important;
          text-transform: capitalize !important;
        }
      }
      /* Mobile: reset to default */
      @media (max-width: 640px) {
        .fc .fc-toolbar h2.fc-toolbar-title,
        .fc .fc-toolbar .fc-toolbar-title {
          display: block !important;
          transform: none !important;
          margin-left: 0 !important;
          padding: 0 0.25rem !important;
        }
      }
      /* Remove background and enforce text color on non-holiday events */
      .fc .fc-event.no-bg-event {
        background-color: transparent !important;
        border: none !important;
      }
      .fc .fc-event.no-bg-event,
      .fc .fc-event.no-bg-event * {
        color: inherit !important;
      }
      /* Light mode: black text */
      .light .fc .fc-event.no-bg-event,
      .light .fc .fc-event.no-bg-event * {
        color: #000000 !important;
      }
      /* Dark mode: white text */
      .dark .fc .fc-event.no-bg-event,
      .dark .fc .fc-event.no-bg-event * {
        color: #ffffff !important;
      }
      /* Form elements visibility in dark mode */
      .dark label,
      .dark label.text-foreground {
        color: #d1d5db !important;
      }
      .dark input[type="text"],
      .dark input[type="date"],
      .dark input[type="checkbox"],
      .dark textarea,
      .dark select {
        color: #ffffff !important;
        background-color: #000000 !important;
        border-color: #404040 !important;
      }
      .dark input[type="text"]::placeholder,
      .dark textarea::placeholder {
        color: #808080 !important;
      }
      .dark select option {
        color: #ffffff !important;
        background-color: #1f1f1f !important;
      }
      .dark input[type="checkbox"] {
        background-color: #000000 !important;
      }
      /* Light mode: ensure date picker icon is visible */
      input[type="date"]::-webkit-calendar-picker-indicator {
        cursor: pointer;
        border-radius: 4px;
        margin-right: 2px;
        opacity: 1 !important;
        filter: invert(0);
      }
      .light input[type="date"]::-webkit-calendar-picker-indicator {
        filter: invert(0);
      }
      /* Dark mode: invert date picker icon for visibility */
      .dark input[type="date"]::-webkit-calendar-picker-indicator {
        filter: invert(1) brightness(1.2);
      }
    `;

    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, [isDarkMode]);

  useEffect(() => {
    try {
      const t = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
      setIsDarkMode(t === 'dark');
    } catch {
      setIsDarkMode(false);
    }
  }, []);

  // function to adjust the toolbar title position; exposed so it can be called by FullCalendar callbacks
  const adjustToolbar = () => {
    // no-op; styling handled by CSS
  };

  // run once and on resize as fallback
  useEffect(() => {
    adjustToolbar();
    window.addEventListener('resize', adjustToolbar);
    return () => window.removeEventListener('resize', adjustToolbar);
  }, []);

  // national holidays for 2026; IDs prefixed to avoid collision with other events
  const nationalHolidays2026: EventInput[] = [
    { id: 'hol-0101', title: 'Confraternização Universal', start: '2026-01-01', extendedProps: { category: 'Feriados' } },
    // carnival Tuesday; often also observed on Monday but only the 2nd day is national
    { id: 'hol-0217', title: 'Carnaval', start: '2026-02-17', extendedProps: { category: 'Feriados' } },
    { id: 'hol-0304', title: 'Sexta‑feira Santa', start: '2026-04-03', extendedProps: { category: 'Feriados' } },
    { id: 'hol-0105', title: 'Dia do Trabalho', start: '2026-05-01', extendedProps: { category: 'Feriados' } },
    { id: 'hol-0406', title: 'Corpus Christi', start: '2026-06-04', extendedProps: { category: 'Feriados' } },
    { id: 'hol-0709', title: 'Independência do Brasil', start: '2026-09-07', extendedProps: { category: 'Feriados' } },
    { id: 'hol-1210', title: 'Nossa Senhora Aparecida', start: '2026-10-12', extendedProps: { category: 'Feriados' } },
    { id: 'hol-0211', title: 'Finados', start: '2026-11-02', extendedProps: { category: 'Feriados' } },
    { id: 'hol-1511', title: 'Proclamação da República', start: '2026-11-15', extendedProps: { category: 'Feriados' } },
    { id: 'hol-2512', title: 'Natal', start: '2026-12-25', extendedProps: { category: 'Feriados' } },
  ];

  // Recife municipal holidays (2026) – national ones are excluded since already covered above
  const recifeMunicipalHolidays2026: EventInput[] = [
    { id: 'rec-1607', title: 'Nossa Senhora do Carmo', start: '2026-07-16', extendedProps: { category: 'Feriados' } },
    { id: 'rec-2911', title: 'Consciência Negra', start: '2026-11-20', extendedProps: { category: 'Feriados' } },
  ];

  // merge helper ensures holidays are always present without duplicating by id
  const mergeWithHolidays = (arr: EventInput[]) => {
    const ids = new Set(arr.map(e => e.id));
    return [
      ...arr,
      ...nationalHolidays2026.filter(h => !ids.has(h.id)),
      ...recifeMunicipalHolidays2026.filter(h => !ids.has(h.id))
    ];
  };

  const categoryColors: Record<string, string> = {
    'Reuniões e eventos': '#2563eb',
    'Treinamentos': '#059669',
    'Prazos importantes': '#d97706',
    'Feriados': '#ef4444',
  };

  // only holidays should have a colored background; other categories remain default
  const colorForCategory = (cat: string) => {
    if (cat === 'Feriados') return categoryColors[cat] || undefined;
    return undefined;
  };

  // helper to build event object without color unless specified
  const buildEventObject = (e: any, category: string, description: string, isCanceled: boolean, situacao: string) => {
    const eventObj: any = {
      id: String(e.id),
      title: e.title,
      start: e.start || e.date,
      end: e.end,
      allDay: !!e.all_day,
      extendedProps: { category, description, isCanceled, situacao }
    };
    const color = colorForCategory(category);
    if (color) {
      eventObj.color = color;
    } else {
      eventObj.className = 'no-bg-event';
    }
    return eventObj;
  };

  
  useEffect(() => {
    const cats = Array.from(new Set(events.map((e:any) => (e.extendedProps && e.extendedProps.category)).filter(Boolean)));
    setEnabledCategories(prev => {
      const next: Record<string, boolean> = {};
      cats.forEach((c: string) => { next[c] = prev[c] ?? true; });
      return next;
    });
  }, [events]);

  const toggleCategory = (cat: string) => setEnabledCategories(prev => ({ ...prev, [cat]: !prev[cat] }));

  const displayedEvents = events.filter((e:any) => {
    const cat = (e.extendedProps && e.extendedProps.category) || '';
    return enabledCategories[cat] !== false;
  });

  useEffect(() => {
    if (!selectedEvent) return;

    const updatedSelectedEvent = events.find((event: any) => String(event.id) === String(selectedEvent.id));
    if (!updatedSelectedEvent) {
      setSelectedEvent(null);
      if (editingEvent?.id && String(editingEvent.id) === String(selectedEvent.id)) {
        closeEditModal();
      }
      return;
    }

    if (updatedSelectedEvent !== selectedEvent) {
      setSelectedEvent(updatedSelectedEvent);
    }
  }, [events, selectedEvent, editingEvent]);

  const formatEventDate = (ev: any) => {
    try {
      const start = ev.start || ev.date;
      if (!start) return '';

      if (typeof start === 'string') {
        const dateOnly = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(start);
        if (dateOnly) {
          const [, y, m, d] = dateOnly;
          return `${d}/${m}/${y}`;
        }
      }

      const d = start instanceof Date ? start : new Date(start);
      const dateStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const hasTime = !ev.allDay && (start instanceof Date ? (d.getHours() !== 0 || d.getMinutes() !== 0) : String(start).includes('T'));
      if (hasTime) {
        const timeStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        return `${dateStr} ${timeStr}`;
      }
      return dateStr;
    } catch (e) {
      return String(ev.start || ev.date || '');
    }
  };

  const getUpcomingEvents = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const upcoming = displayedEvents.filter((ev: any) => {
      try {
        const eventDate = new Date(ev.start || ev.date);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= today;
      } catch {
        return false;
      }
    });
    
    // Sort by date ascending
    return upcoming.sort((a: any, b: any) => {
      const dateA = new Date(a.start || a.date);
      const dateB = new Date(b.start || b.date);
      return dateA.getTime() - dateB.getTime();
    }).slice(0, 6);
  };

  const renderEventContent = (arg: EventContentArg) => {
    return (
      <div className="block max-w-full whitespace-nowrap overflow-hidden truncate text-[0.4rem] leading-[0.85] p-0">
        {arg.event.title}
      </div>
    );
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await api.listEvents();
        const remote = (res && (res as any).data) || (res as any) || [];
        if (!Array.isArray(remote) && remote.ok && Array.isArray((remote as any).data)) {
          const rows = (remote as any).data;
          if (mounted) {
          const mapped = rows.map((e: any) => {
            const category = e.category || (e.extendedProps && e.extendedProps.category) || '';
            const isCanceled = e.isCanceled || (e.extendedProps && e.extendedProps.isCanceled);
            const situacao = e.situacao || (e.extendedProps && e.extendedProps.situacao) || 'agendado';
            return buildEventObject(e, category, e.description, isCanceled, situacao);
          });
          setEvents(mergeWithHolidays(mapped));
        }
        } else if (Array.isArray(remote)) {
          const rows = remote;
          if (mounted) {
            const mapped = rows.map((e: any) => {
              const category = e.category || (e.extendedProps && e.extendedProps.category) || '';
              const isCanceled = e.isCanceled || (e.extendedProps && e.extendedProps.isCanceled);
              const situacao = e.situacao || (e.extendedProps && e.extendedProps.situacao) || 'agendado';
              return buildEventObject(e, category, e.description, isCanceled, situacao);
            });
            setEvents(mergeWithHolidays(mapped));
          }
        } else {
          if (mounted) setEvents(mergeWithHolidays([]));
        }
      } catch (err) {
        console.warn('Failed to load events', err);
        if (mounted) setEvents(mergeWithHolidays([]));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleDateClick = (_arg: any) => {  
  };

  // generate consistent hours for events based on event ID
  const generateEventHour = (eventId: string): number => {
    const hash = eventId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return 8 + (hash % 10); // returns 8-17
  };

  const handleEventClick = (arg: any) => {
    try {
      console.log('event clicked', arg.event.title);
      // prevent default navigation
      if (arg.jsEvent && arg.jsEvent.preventDefault) {
        arg.jsEvent.preventDefault();
        arg.jsEvent.stopPropagation();
      }
      const ev = arg.event;
      // If admin has opened the edit panel, clicking an event should open the edit modal for that event
      if (user?.role === 'admin' && editPanelOpen) {
        setSelectedEvent(ev);
        openEditModal(ev);
        return;
      }
      const category: string = (ev.extendedProps as any)?.category || '';
      const isFeriado = category === 'Feriados';
      const isCanceled = (ev.extendedProps as any)?.isCanceled === true;
      const situacao = (ev.extendedProps as any)?.situacao || 'agendado';
      
      let description = (ev.extendedProps as any)?.description || '';
      if (!description && !isFeriado) {
        const hour = generateEventHour(String(ev.id));
        description = `Horário - ${hour}h`;
      }
      
      let extra = '';
      let situacaoType = '';
      if (isCanceled) {
        extra = 'Situação: cancelado';
        situacaoType = 'cancelado';
      } else {
        extra = `Situação: ${situacao}`;
        situacaoType = situacao;
      }
      setDialogEvent({ title: ev.title, description, extra, situacaoType });
    } catch (err) {
      console.error('erro em handleEventClick', err, arg);
    }
  };

  const openEditModal = (event: any = null) => {
    if (event) {
      setEditingEvent(event);
      
      // Format date for input[type="date"] (YYYY-MM-DD)
      let startDate = '';
      if (event.start) {
        if (typeof event.start === 'string') {
          // If it's already a date string, use it directly
          startDate = event.start.split('T')[0]; // Remove time part if present
        } else if (event.start instanceof Date) {
          // Format Date object to YYYY-MM-DD
          startDate = event.start.toISOString().split('T')[0];
        }
      }
      
      setFormData({
        title: event.title || '',
        start: startDate,
        end: event.end || '',
        all_day: event.allDay !== false,
        category: (event.extendedProps?.category) || '',
        description: (event.extendedProps?.description) || '',
        situacao: (event.extendedProps?.situacao) || 'agendado'
      });
    } else {
      setEditingEvent(null);
      setFormData({
        title: '',
        start: '',
        end: '',
        all_day: true,
        category: '',
        description: '',
        situacao: 'agendado'
      });
    }
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingEvent(null);
  };

  const handleSaveEvent = async () => {
    try {
      if (editingEvent?.id) {
        // Update existing event
        await api.updateEvent(editingEvent.id, formData);
      } else {
        // Create new event
        await api.createEvent(formData);
      }

      // Reload events
      const res = await api.listEvents();
      const remote = (res && (res as any).data) || (res as any) || [];
      if (Array.isArray(remote)) {
        const rows = remote;
        const mapped = rows.map((e: any) => {
          const category = e.category || (e.extendedProps && e.extendedProps.category) || '';
          const isCanceled = e.isCanceled || (e.extendedProps && e.extendedProps.isCanceled);
          const situacao = e.situacao || (e.extendedProps && e.extendedProps.situacao) || 'agendado';
          return buildEventObject(e, category, e.description, isCanceled, situacao);
        });
        setEvents(mergeWithHolidays(mapped));
      }

      closeEditModal();
    } catch (err) {
      console.error('Error saving event:', err);
      alert('Erro ao salvar evento');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Tem certeza que deseja deletar este evento?')) {
      return;
    }

    try {
      await api.deleteEvent(eventId);

      // Reload events
      const res = await api.listEvents();
      const remote = (res && (res as any).data) || (res as any) || [];
      if (Array.isArray(remote)) {
        const rows = remote;
        const mapped = rows.map((e: any) => {
          const category = e.category || (e.extendedProps && e.extendedProps.category) || '';
          const isCanceled = e.isCanceled || (e.extendedProps && e.extendedProps.isCanceled);
          const situacao = e.situacao || (e.extendedProps && e.extendedProps.situacao) || 'agendado';
          return buildEventObject(e, category, e.description, isCanceled, situacao);
        });
        setEvents(mergeWithHolidays(mapped));
      }

      if (selectedEvent?.id && String(selectedEvent.id) === String(eventId)) {
        setSelectedEvent(null);
      }
      closeEditModal();
    } catch (err) {
      console.error('Error deleting event:', err);
      alert('Erro ao deletar evento');
    }
  };

  return (
    <>
    <div className="w-full max-w-6xl">
      <Breadcrumbs items={[{ label: 'Agenda / Calendário Corporativo' }]} />

      <div className="mb-4">
        <Link to="/dashboard" className="inline-flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Voltar para o Dashboard
        </Link>
      </div>

      <div className="mb-4">
        {!isDarkMode ? (
          <div className="flex items-center justify-between">
            <div className="text-white px-4 py-2 rounded-t-2xl" style={{ backgroundColor: '#004A8D' }}>
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-semibold">Agenda / Calendário Corporativo</h3>
              </div>
            </div>
            {user?.role === 'admin' && (
              <div className="ml-4">
                <button
                  onClick={() => setEditPanelOpen(prev => !prev)}
                  className="text-xl hover:opacity-70"
                  title="Editar Calendário"
                >
                  ⚙️
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="px-4 py-2">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-semibold text-foreground">Agenda / Calendário Corporativo</h3>
              </div>
            </div>
            {user?.role === 'admin' && (
              <div className="ml-4">
                <button
                  onClick={() => setEditPanelOpen(prev => !prev)}
                  className="text-xl hover:opacity-70"
                  title="Editar Calendário"
                >
                  ⚙️
                </button>
              </div>
            )}
          </div>
        )} 

        <div className="mt-4 border rounded bg-card p-4">
          <p className="text-sm text-muted-foreground mb-3">Nesta página constam eventos marcados pela instituição: treinamentos, feriados, prazos e outros eventos internos. Use o calendário abaixo para navegar por mês.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 border rounded bg-card p-3 min-h-96">
              <div className="mb-2">
                {loading ? <div className="text-sm text-muted-foreground">Carregando calendário...</div> : null}
              </div>
              <div className="relative w-full overflow-x-auto">
                {/* container with minimum width to force horizontal scroll if viewport too narrow */}
                <div className="min-w-[640px]">
                  <FullCalendar
                    plugins={[ dayGridPlugin, timeGridPlugin, interactionPlugin ]}
                    initialView={initialView}
                    locale={ptLocale}
                    // remove view buttons since only month view is supported
                    headerToolbar={{ left: 'prev,next today', center: 'title', right: '' }}
                    events={displayedEvents}
                    /* dateClick left in place so that FullCalendar doesn't warn, but it's a no-op */
                    dateClick={handleDateClick}
                    eventClick={handleEventClick}
                    eventContent={renderEventContent}
                    datesSet={() => adjustToolbar()}
                    eventDidMount={(info) => {
                      try {
                        const el = info.el as HTMLElement;
                        el.style.whiteSpace = 'normal';
                        el.style.overflowWrap = 'break-word';
                        el.style.maxWidth = '100%';
                      } catch (e) {  }
                    }}
                    height="auto"
                    contentHeight="auto"
                    dayMaxEventRows={2}
                  />
                </div>
              </div>
            </div>
            {/* show event detail banner between calendar and filters */}
            {dialogEvent && (
              <div className="md:col-span-3 mb-4">
                <div className="border rounded bg-card p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-foreground mb-2 flex-1">{dialogEvent.title}</h3>
                    <button
                      onClick={() => setDialogEvent(null)}
                      className="ml-4 text-sm text-muted-foreground hover:text-foreground"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2 whitespace-pre-wrap">{dialogEvent.description}</p>
                  {dialogEvent.extra && (
                    <p className={`text-sm font-semibold ${
                      dialogEvent.situacaoType === 'agendado' ? 'text-blue-600' :
                      dialogEvent.situacaoType === 'concluído' ? 'text-green-600' :
                      'text-red-600'
                    }`}>
                      {dialogEvent.extra}
                    </p>
                  )}
                </div>
              </div>
            )}
            {user?.role === 'admin' && editPanelOpen && (
              <div className="md:col-span-1">
                <div className="border rounded bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium">Editar Calendário</h3>
                    <button
                      onClick={() => setEditPanelOpen(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="mb-2">
                    <button
                      onClick={() => openEditModal()}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      + Novo
                    </button>
                  </div>

                  <div>
                    {!selectedEvent && (
                      <div className="text-xs text-muted-foreground">Clique em um evento no calendário para editar.</div>
                    )}
                    {selectedEvent && (
                      <div className="flex items-center justify-between border rounded p-2">
                        <div>
                          <div className="font-medium text-foreground">{selectedEvent.title}</div>
                          <div className="text-xs text-muted-foreground">{formatEventDate(selectedEvent)}</div>
                        </div>
                        <div className="flex items-center gap-2">
                        </div>
                      </div>
                    )}
                  </div>

                  {showEditModal && (
                    <div className="mt-4 border rounded bg-card p-4">
                      {/* form fields copied from previous fixed modal */}
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-foreground">
                          {editingEvent ? 'Editar Evento' : 'Novo Evento'}
                        </h2>
                        <button
                          onClick={closeEditModal}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Fechar"
                          title="Fechar"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="space-y-4">
                        {/* Título */}
                        <div>
                          <label htmlFor="event_title" className="block text-sm font-medium text-foreground mb-1">Título</label>
                          <input
                            id="event_title"
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="w-full px-3 py-2 border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Título do evento"
                            aria-label="Título do evento"
                          />
                        </div>

                        {/* Data Início */}
                        <div>
                          <label htmlFor="event_start" className="block text-sm font-medium text-foreground mb-1">Data Programada</label>
                          <input
                            id="event_start"
                            type="date"
                            value={formData.start}
                            onChange={(e) => setFormData({ ...formData, start: e.target.value })}
                            className="w-full px-2 py-2 border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-label="Data programada"
                          />
                        </div>

                        {/* Dia inteiro */}
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="all_day"
                            checked={formData.all_day}
                            onChange={(e) => setFormData({ ...formData, all_day: e.target.checked })}
                            className="rounded"
                          />
                          <label htmlFor="all_day" className="text-sm font-medium text-foreground">Dia inteiro</label>
                        </div>

                        {/* Categoria */}
                        <div>
                          <label htmlFor="event_category" className="block text-sm font-medium text-foreground mb-1">Categoria</label>
                          <select
                            id="event_category"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full px-3 py-2 border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-label="Categoria"
                          >
                            <option value="">Selecionar categoria</option>
                            <option value="Reuniões e eventos">Reuniões e eventos</option>
                            <option value="Treinamentos">Treinamentos</option>
                            <option value="Prazos importantes">Prazos importantes</option>
                            <option value="Feriados">Feriados</option>
                          </select>
                        </div>

                        {/* Descrição */}
                        <div>
                          <label htmlFor="event_description" className="block text-sm font-medium text-foreground mb-1">Descrição</label>
                          <textarea
                            id="event_description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3 py-2 border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={3}
                            aria-label="Descrição"
                          />
                        </div>

                        {/* Situação */}
                        <div>
                          <label htmlFor="event_situacao" className="block text-sm font-medium text-foreground mb-1">Situação</label>
                          <select
                            id="event_situacao"
                            value={formData.situacao}
                            onChange={(e) => setFormData({ ...formData, situacao: e.target.value })}
                            className="w-full px-3 py-2 border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-label="Situação"
                          >
                            <option value="agendado">Agendado</option>
                            <option value="concluído">Concluído</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                        </div>

                        <div className="flex justify-end gap-2 mt-4">
                          {editingEvent && (
                            <button
                              onClick={handleDeleteEvent.bind(null, String(editingEvent.id))}
                              className="px-4 py-2 text-red-600 hover:shadow-md hover:bg-red-50 dark:hover:bg-red-950 transition-all font-bold rounded"
                            >
                              Excluir
                            </button>
                          )}
                          <button
                            onClick={closeEditModal}
                            className="px-4 py-2 text-black dark:text-white font-bold rounded bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 hover:shadow-md transition-all"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={handleSaveEvent}
                            className="px-4 py-2 text-black dark:text-white font-bold rounded bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 hover:shadow-md transition-all"
                          >
                            Salvar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* Filtros - em mobile fica abaixo do calendário como toggle */}
            <div className="border rounded bg-card p-4">
              <div className="flex items-center justify-between md:justify-start mb-2 md:mb-0">
                <h4 className="font-semibold">Filtros</h4>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="md:hidden text-sm text-muted-foreground hover:text-foreground"
                >
                  {showFilters ? '✕' : '⊕'}
                </button>
              </div>
              {showFilters && (
                <>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                {Object.keys(enabledCategories).length === 0 ? (
                  <div className="text-sm text-muted-foreground">Nenhuma categoria encontrada</div>
                ) : (
                  Object.keys(enabledCategories).map((cat) => (
                    <label key={cat} className="flex items-center gap-2">
                      <input type="checkbox" checked={!!enabledCategories[cat]} onChange={() => toggleCategory(cat)} />
                      <span>{cat}</span>
                    </label>
                  ))
                )}
              </div>

              <div className="mt-4">
                <h5 className="font-semibold">Eventos próximos:</h5>
                <ul className="mt-2 text-sm space-y-2">
                  {getUpcomingEvents().length === 0 ? (
                    <li className="text-xs text-muted-foreground">Nenhum evento próximo</li>
                  ) : (
                    getUpcomingEvents().map((ev:any) => (
                      <li key={ev.id} className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-foreground">{ev.title}</div>
                          <div className="text-xs text-muted-foreground">{formatEventDate(ev)}</div>
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </div>
                </>
              )}
            </div>
          </div>

        </div>
      </div>


      <div className="text-xs text-muted-foreground"> • Intranet do SENAC Pernambuco •</div>
    </div>
    </>
  );
}
