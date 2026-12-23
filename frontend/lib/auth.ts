/** 백엔드(FastAPI) 인증 및 관리자 API 호출 유틸리티. */

export const API_BASE_URL = "http://localhost:8080";
export const AUTH_BASE_URL = `${API_BASE_URL}/auth`;
export const GOOGLE_LOGIN_URL = `${AUTH_BASE_URL}/google/login`;
export const AUTH_ME_URL = `${AUTH_BASE_URL}/me`;
export const AUTH_LOGOUT_URL = `${AUTH_BASE_URL}/logout`;
export const SEND_EMAIL_URL = `${API_BASE_URL}/send-email`;

const AUTH_TOKEN_KEY = "auth_token";

export type AuthUser = {
  sub: string;
  email: string;
  name: string;
  picture: string;
};

export type HashAuthResult = {
  token: string | null;
  view: string | null;
};

export function getStoredAuthToken(): string | null {
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null): void {
  try {
    if (token) {
      window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // 저장소 접근이 제한된 환경에서는 쿠키 인증만 사용한다.
  }
}

export function consumeAuthHash(): HashAuthResult {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) {
    return { token: null, view: null };
  }
  const params = new URLSearchParams(hash);
  const token = params.get("auth_token");
  const view = params.get("view");
  if (!token && !view) {
    return { token: null, view: null };
  }
  if (token) {
    setStoredAuthToken(token);
  }
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  return { token, view };
}

export function buildLoginUrl(): string {
  return `${GOOGLE_LOGIN_URL}?return_to=${encodeURIComponent(window.location.origin)}`;
}

export function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  const token = getStoredAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchCurrentUser(signal?: AbortSignal): Promise<AuthUser | null> {
  try {
    const response = await fetch(AUTH_ME_URL, {
      credentials: "include",
      headers: authHeaders(),
      signal,
    });
    if (!response.ok) {
      if (response.status === 401) {
        setStoredAuthToken(null);
      }
      return null;
    }
    const data: AuthUser = await response.json();
    return data;
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<boolean> {
  try {
    const response = await fetch(AUTH_LOGOUT_URL, {
      method: "POST",
      credentials: "include",
      headers: authHeaders(),
    });
    if (response.ok) {
      setStoredAuthToken(null);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export type SendEmailPayload = {
  recipient: string;
  subject: string;
  body: string;
};

export async function sendAdminEmail(payload: SendEmailPayload): Promise<{ id: string }> {
  const response = await fetch(SEND_EMAIL_URL, {
    method: "POST",
    credentials: "include",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  const data = (await response.json().catch(() => ({}))) as { id?: string; detail?: string };
  if (!response.ok || !data.id) {
    throw new Error(data.detail ?? `메일 발송 실패 (HTTP ${response.status})`);
  }
  return { id: data.id };
}
