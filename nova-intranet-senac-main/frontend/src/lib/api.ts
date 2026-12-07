export type LoginResponse = {
  user: { id: string; name: string; role: string };
};

export type ForgotPasswordResponse = {
  ok: boolean;
  message: string;
  resetToken?: string;
  resetUrl?: string;
};

const USER_KEY = 'user';

export function setUser(user: { id: string; name: string; role: string; token?: string }) {
  try {
    const userToStore = {
      id: user.id,
      name: user.name,
      role: user.role,
      token: user.token // Seleciona explicitamente o token
    };
    const json = JSON.stringify(userToStore);
    localStorage.setItem(USER_KEY, json);
  } catch (e) {
    console.error('[setUser] ❌ Erro ao salvar:', e);
  }
}

export function getUser(): { id: string; name: string; role: string; token?: string } | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    
    if (!raw) {
      return null;
    }
    
    const parsed = JSON.parse(raw);
    
    return parsed;
  } catch (e) {
    console.error('[getUser] ❌ Erro ao parsear:', e);
    return null;
  }
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

const rawApiBase = import.meta.env.PROD
    ? (import.meta.env.VITE_API_BASE || import.meta.env.VITE_API_URL || '/nova-intranet')
    : (import.meta.env.VITE_API_BASE || import.meta.env.VITE_API_URL || 'http://localhost:4000');
const DEFAULT_API_BASE = rawApiBase.replace(/\/+$/, '').replace(/\/api$/i, '');

let _refreshPromise: Promise<boolean> | null = null;

export async function request<T>(path: string, opts: RequestInit = {}, allowRetry = true): Promise<T> {
  const headers = new Headers(opts.headers || {});
  if (!(opts.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Adiciona Authorization se houver token
  const user = getUser();
  
  if (user && user.token) {
    headers.set('Authorization', `Bearer ${user.token}`);
  }

  // CSRF protection: fetch and cache token before POST/PUT/DELETE requests
  const method = (opts.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    try {
      let token = (window as any).__csrfToken;
      // Always refresh CSRF token for critical operations (but not for Bearer-protected endpoints)
      if (!token && !path.includes('favorite')) {
        const csrfRes = await fetch(`${DEFAULT_API_BASE}/api/csrf-token`, { credentials: 'include' });
        if (csrfRes.ok) {
          const csrfData = await csrfRes.json();
          token = csrfData.csrfToken;
          (window as any).__csrfToken = token;
        }
      }
      if (token && !path.includes('favorite')) {
        headers.set('x-csrf-token', token);
      }
    } catch (e) {
      console.warn('[api.request] CSRF token fetch failed:', e);
    }
  }

  const controller = new AbortController();
  const timeout = import.meta.env.VITE_REQUEST_TIMEOUT ? Number(import.meta.env.VITE_REQUEST_TIMEOUT) : 15000;
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  const base = DEFAULT_API_BASE;
  const normalizedPath = path.startsWith('/api') ? path : `/api${path}`;
  const url = `${base}${normalizedPath}`;
  
  try {
    const res = await fetch(url, { ...opts, headers, credentials: 'include', signal: controller.signal });
    clearTimeout(timeoutId);
    
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      if (res.status === 401 && allowRetry) {
        try {
          if (!_refreshPromise) {
            _refreshPromise = (async () => {
              try {
                const refreshRes = await fetch(`${DEFAULT_API_BASE}/api/auth/refresh`, { method: 'POST', credentials: 'include' });
                return refreshRes.ok;
              } catch (e) {
                return false;
              } finally {
                _refreshPromise = null;
              }
            })();
          }
          const refreshed = await _refreshPromise;
          if (refreshed) {
            return request<T>(path, opts, false);
          }
        } catch (_) {
        }

        console.debug('[api.request] Unauthorized response body:', text);
        const err: any = new Error(text || `Erro ${res.status}`);
        err.status = 401;
        throw err;
      }
      if (res.status === 403) {
        // Se for erro de CSRF, tenta renovar o token CSRF
        if (allowRetry) {
          try {
            (window as any).__csrfToken = null;
            const csrfRes = await fetch(`${DEFAULT_API_BASE}/api/csrf-token`, { credentials: 'include' });
            if (csrfRes.ok) {
              const csrfData = await csrfRes.json().catch(() => null);
              const token = csrfData?.csrfToken;
              if (token) {
                (window as any).__csrfToken = token;
                return request<T>(path, opts, false);
              }
            }
          } catch (e) {
            // silent
          }
        }
        // Se CSRF falhou ou não há retry, verifica se é erro de permissão
        if (text && /csrf/i.test(text)) {
          const err: any = new Error('CSRF token inválido');
          err.status = 403;
          throw err;
        } else {
          // Outro erro 403 (permissão) - força logout
          console.warn('[api.request] 403 Acesso negado - fazendo logout automático');
          clearUser();
          if (typeof window !== 'undefined' && window.location) {
            window.location.href = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
          }
        }
      }

      console.error('[api.request] Error response body:', text);
      const err: any = new Error(text || `Erro ${res.status}`);
      err.status = res.status;
      throw err;
    }
    if (res.status === 204) return undefined as T;
    
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return undefined as T;
    }
    
    const data = (await res.json()) as T;
    return data;
  } catch (err) {
    clearTimeout(timeoutId);
    const e = err as any;
    if (e && e.status === 401) {
      console.debug('[api.request] Request failed (unauthorized):', e);
    } else {
      console.error('[api.request] Request failed:', e);
    }
    throw e;
  }
}

export const api = {
  login: async (data: { chapa?: string; email?: string; password: string }) => {
    const resp = await request<LoginResponse & { accessToken?: string }>('/auth/login', { method: 'POST', body: JSON.stringify(data) });
    
    // Tenta pegar o token do cookie (não acessível via JS) ou do corpo
    if (resp && (resp as any).accessToken) {
      const userWithToken = { ...resp.user, token: (resp as any).accessToken };
      setUser(userWithToken);
    } else {
      setUser(resp.user);
    }
    return resp;
  },
  me: () => request<any>('/me'),  updateMe: (data: { name?: string; email?: string; cargo?: string; sector_name?: string }) =>    request<any>('/me', { method: 'PUT', body: JSON.stringify(data), credentials: 'include' }),
  refresh: () => request<LoginResponse>('/auth/refresh', { method: 'POST' }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  forgotPassword: (identifier: string) =>
    request<ForgotPasswordResponse>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ identifier }) }),
  resetPassword: (token: string, newPassword: string) =>
    request<{ ok: boolean; message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, newPassword }) }),

  meSessions: () => request<any>('/me/sessions', { credentials: 'include' }),
  revokeSession: (id: string) => request<void>(`/me/sessions/revoke/${id}`, { method: 'POST', credentials: 'include' }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>('/me/password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }), credentials: 'include' }),

  dashboardHome: () => request<any>('/dashboard/home'),

  listNotifications: () => request<{ ok: boolean; data: any[] }>('/notifications'),

  mostAccessed: (days = 30, limit = 8) =>
    request<any[]>(`/analytics/most-accessed?days=${days}&limit=${limit}`),

  clickTool: (id: string) => request<void>(`/tools/${id}/click`, { method: 'POST' }),

  listFavorites: () => request<{ ok: boolean; data: any[] }>('/me/favorites'),

  toggleFavorite: (toolId: string) =>
    request<{ ok: boolean; action: 'added' | 'removed' }>(`/me/favorites/toggle/${toolId}`, { method: 'POST' }),

  addFavorite: (toolId: string) =>
    request<void>(`/me/favorites/${toolId}`, { method: 'POST' }),

  removeFavorite: (toolId: string) =>
    request<void>(`/me/favorites/${toolId}`, { method: 'DELETE' }),

  // admin - users
  adminListUsers: (limit = 50, offset = 0) => request<any>(`/admin/users?limit=${limit}&offset=${offset}`),
  adminGetUser: (id: string) => request<any>(`/admin/users/${id}`),
  adminCreateUser: (data: any) => request<any>('/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateUser: (id: string, data: any) => request<any>(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteUser: (id: string) => request<void>(`/admin/users/${id}`, { method: 'DELETE' }),

  // admin - tools
  adminListTools: (limit = 50, offset = 0) => request<any>(`/admin/tools?limit=${limit}&offset=${offset}`, { credentials: 'include' }),
  adminGetTool: (id: string) => request<any>(`/admin/tools/${id}`, { credentials: 'include' }),
  adminCreateTool: (data: any) => {
    // Detect FormData (upload)
    if (data instanceof FormData) {
      return request<any>('/admin/tools', { method: 'POST', body: data, credentials: 'include' });
    }
    // JSON fallback
    return request<any>('/admin/tools', { method: 'POST', body: JSON.stringify(data), credentials: 'include' });
  },
  adminUpdateTool: (id: string, data: any) => request<any>(`/admin/tools/${id}`, { method: 'PUT', body: JSON.stringify(data), credentials: 'include' }),
  adminDeleteTool: (id: string) => request<void>(`/admin/tools/${id}`, { method: 'DELETE', credentials: 'include' }),
  adminCreateDocument: (data: any) => {
    if (data instanceof FormData) {
      return request<any>('/admin/documents', { method: 'POST', body: data, credentials: 'include' });
    }
    return request<any>('/admin/documents', { method: 'POST', body: JSON.stringify(data), credentials: 'include' });
  },

  adminListAuditLogs: (filters: { userId?: string; module?: string; actionType?: string; fromDate?: string; toDate?: string; limit?: number; offset?: number; } = {}) => {
    const q: string[] = [];
    if (filters.userId) q.push(`userId=${encodeURIComponent(filters.userId)}`);
    if (filters.module) q.push(`module=${encodeURIComponent(filters.module)}`);
    if (filters.actionType) q.push(`actionType=${encodeURIComponent(filters.actionType)}`);
    if (filters.fromDate) q.push(`fromDate=${encodeURIComponent(filters.fromDate)}`);
    if (filters.toDate) q.push(`toDate=${encodeURIComponent(filters.toDate)}`);
    if (filters.limit) q.push(`limit=${filters.limit}`);
    if (filters.offset) q.push(`offset=${filters.offset}`);
    const query = q.length > 0 ? `?${q.join('&')}` : '';
    return request<any>(`/admin/audit-logs${query}`, { credentials: 'include' });
  },

  adminListUserAuditLogs: (limit = 50, offset = 0, date?: string) => {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());
    if (date) params.append('date', date);
    return request<any>(`/admin/audit-logs/users/history?${params.toString()}`, { credentials: 'include' });
  },

  createAuditLog: (data: any) => request<any>('/admin/audit-logs', { method: 'POST', body: JSON.stringify(data), credentials: 'include' }),

  // admin - documents
  listDocumentsBySector: (sector: string) => request<any>(`/admin/documents?sector=${encodeURIComponent(sector)}`, { credentials: 'include' }),
  
  // public documents (for non-admin users)
  listPublicDocumentsBySector: (sector: string) => request<any[]>(`/documents?sectorName=${encodeURIComponent(sector)}`),
  adminUpdateDocument: (id: string, data: any) => {
    // Detect FormData (upload)
    if (data instanceof FormData) {
      return request<any>(`/admin/documents/${id}`, { method: 'PUT', body: data, credentials: 'include' });
    }
    // JSON fallback
    return request<any>(`/admin/documents/${id}`, { method: 'PUT', body: JSON.stringify(data), credentials: 'include' });
  },
  adminDeleteDocument: (id: string) => request<void>(`/admin/documents/${id}`, { method: 'DELETE', credentials: 'include' }),
  

  listRamais: (q = '', unidade = '') => request<{ ok: boolean; data: any[] }>(`/ramais?q=${encodeURIComponent(q)}&unidade=${encodeURIComponent(unidade)}`),
  createRamal: (data: any) => request<any>('/ramais', { method: 'POST', body: JSON.stringify(data), credentials: 'include' }),
  updateRamal: (id: string, data: any) => request<any>(`/ramais/${id}`, { method: 'PUT', body: JSON.stringify(data), credentials: 'include' }),
  deleteRamal: (id: string) => request<void>(`/ramais/${id}`, { method: 'DELETE', credentials: 'include' }),

  // events
  listEvents: () => request<{ ok?: boolean; data?: any[] }>('/events'),
  createEvent: (data: any) => request<any>('/events', { method: 'POST', body: JSON.stringify(data), credentials: 'include' }),
  updateEvent: (id: string, data: any) => request<any>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data), credentials: 'include' }),
  deleteEvent: (id: string) => request<void>(`/events/${id}`, { method: 'DELETE', credentials: 'include' }),
};

// Initialize CSRF token on app load
export async function initializeCsrfToken() {
  try {
    const csrfRes = await fetch(`${DEFAULT_API_BASE}/api/csrf-token`, { credentials: 'include' });
    if (csrfRes.ok) {
      const csrfData = await csrfRes.json();
      (window as any).__csrfToken = csrfData.csrfToken;
    }
  } catch (e) {
    // silent
  }
}
