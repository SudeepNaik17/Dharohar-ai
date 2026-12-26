const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem('dharohar_token');
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem('dharohar_token', token);
    else localStorage.removeItem('dharohar_token');
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text || 'Unexpected server response' };
  }

  if (!res.ok) {
    const msg = typeof json.message === 'string' ? json.message : `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, json);
  }

  return json as T;
}

export async function uploadFile(file: File, folder = 'contributions') {
  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);
  return apiRequest<{
    success: boolean;
    data: { url: string; filename: string; mimeType: string; sizeBytes: number; provider: string };
  }>('/uploads', {
    method: 'POST',
    body: form,
  });
}
