import { ApiErrorPayload } from '@/types/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const ACCESS_KEY = 'af_staff_access_token';
const REFRESH_KEY = 'af_staff_refresh_token';
const USER_KEY = 'af_staff_user';

export class ApiClientError extends Error {
  code?: string;
  status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export function getApiBaseUrl(): string {
  return API_BASE;
}

export function getStoredTokens() {
  if (typeof window === 'undefined') return { accessToken: null, refreshToken: null };
  return {
    accessToken: localStorage.getItem(ACCESS_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
  };
}

export function setAuthSession(accessToken: string, refreshToken: string, user: unknown) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser<T = Record<string, unknown>>(): T | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const refreshToken =
        typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
      if (!refreshToken) return null;

      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) return null;

      const data = await res.json();
      const nextAccess = data?.accessToken ?? data?.data?.accessToken;
      if (typeof nextAccess !== 'string' || !nextAccess) return null;

      localStorage.setItem('accessToken', nextAccess);
      return nextAccess;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

const AUTH_EXEMPT_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

function isAuthExempt(path: string): boolean {
  return AUTH_EXEMPT_PATHS.some((p) => path.startsWith(p));
}

// function clearAuthSession(): void {
//   if (typeof window === 'undefined') return;
//   localStorage.removeItem('accessToken');
//   localStorage.removeItem('refreshToken');
//   localStorage.removeItem('user');
//   window.dispatchEvent(new Event('auth:expired'));
// }

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { isMultipart?: boolean } = {}
): Promise<T> {
  const { accessToken } = getStoredTokens();
  const headers = new Headers(options.headers || {});

  if (!options.isMultipart && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (API_BASE.includes('ngrok') && !headers.has('ngrok-skip-browser-warning')) {
    headers.set('ngrok-skip-browser-warning', 'true');
  }
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });

    if (res.status === 401 && !isAuthExempt(path)) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        headers.set('Authorization', `Bearer ${newToken}`);
        res = await fetch(`${API_BASE}${path}`, {
          ...options,
          headers,
          signal: options.signal ?? controller.signal,
        });
      } else {
        clearAuthSession();
      }
    }

    if (res.status === 401) {
      const cloned = res.clone();
      try {
        const errPayload = await cloned.json();
        const errCode = errPayload?.error?.code ?? errPayload?.code;
        if (errCode === 'ACCOUNT_REVOKED') {
          clearAuthSession();
          if (typeof window !== 'undefined') {
            window.location.href = '/login?reason=revoked';
          }
          throw new ApiClientError(
            errPayload?.error?.message || 'Your staff account access has been revoked.',
            401,
            'ACCOUNT_REVOKED'
          );
        }
      } catch (e) {
        if (e instanceof ApiClientError && e.code === 'ACCOUNT_REVOKED') {
          throw e;
        }
      }
    }
  } finally {
    clearTimeout(timeoutId);
  }

  if (res.status === 401 && !isAuthExempt(path)) {
    clearAuthSession();
  }



  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('text/csv')) {
    if (!res.ok) throw new ApiClientError('CSV export failed', res.status);
    return (await res.text()) as unknown as T;
  }

  const rawText = await res.text();
  let payload: Record<string, unknown> = {};
  if (rawText) {
    try {
      payload = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      if (!res.ok) {
        throw new ApiClientError(rawText || `API Error (${res.status})`, res.status);
      }
      return rawText as unknown as T;
    }
  }

  const hasExplicitFailure = payload.success === false;
  if (!res.ok || hasExplicitFailure) {
    const errObj =
      payload?.error && typeof payload.error === 'object'
        ? (payload.error as ApiErrorPayload)
        : undefined;
    const message =
      errObj?.message ||
      (typeof payload?.error === 'string' ? payload.error : undefined) ||
      (typeof payload?.message === 'string' ? payload.message : undefined) ||
      `API Error (${res.status})`;

    throw new ApiClientError(message, res.status, errObj?.code);
  }

  if ('data' in payload && payload.data !== undefined) {
    return payload.data as T;
  }

  return payload as unknown as T;
}
