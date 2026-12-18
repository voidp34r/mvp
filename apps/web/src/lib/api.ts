export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';

export async function apiRequest(
  path: string,
  {
    method = 'GET',
    body,
    sessionToken,
  }: { method?: string; body?: any; sessionToken?: string } = {}
): Promise<any> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (sessionToken) {
    headers['Authorization'] = `Bearer ${sessionToken}`;
  }

  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Request failed with status ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export function getSessionToken(): string | null {
  if (typeof window === 'undefined') return null;
  const authHeader = localStorage.getItem('session_token');
  return authHeader;
}

export function setSessionToken(token: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('session_token', token);
}

export function clearSessionToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('session_token');
}
