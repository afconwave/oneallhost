export interface ClientSessionData {
  token?: string;
  username?: string;
  name?: string;
  loggedIn?: boolean;
  loginTime?: string;
}

export function getClientSession(): ClientSessionData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('oneallhost_user_session');
    return raw ? (JSON.parse(raw) as ClientSessionData) : null;
  } catch {
    return null;
  }
}

export function clientAuthHeaders(): HeadersInit {
  const session = getClientSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
  };
}
