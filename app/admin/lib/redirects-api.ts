const API = process.env.NEXT_PUBLIC_API_URL || 'https://api.godoclab.com/api';

export type SeoRedirect = {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  enabled: boolean;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type RedirectPayload = {
  fromPath?: string;
  toPath?: string;
  statusCode?: 301 | 302;
  enabled?: boolean;
  note?: string;
};

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function parseError(res: Response, fallback: string) {
  try {
    const data = await res.json();
    if (typeof data?.message === 'string') return data.message;
    if (Array.isArray(data?.message)) return data.message.join(', ');
  } catch {
    /* ignore */
  }
  return fallback;
}

export async function fetchRedirects(token: string): Promise<SeoRedirect[]> {
  const res = await fetch(`${API}/admin/redirects`, {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(await parseError(res, 'Failed to load redirects'));
  return (await res.json()) as SeoRedirect[];
}

export async function createRedirect(token: string, payload: RedirectPayload): Promise<SeoRedirect> {
  const res = await fetch(`${API}/admin/redirects`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseError(res, 'Failed to create redirect'));
  return (await res.json()) as SeoRedirect;
}

export async function updateRedirect(
  token: string,
  id: string,
  payload: RedirectPayload,
): Promise<SeoRedirect> {
  const res = await fetch(`${API}/admin/redirects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseError(res, 'Failed to update redirect'));
  return (await res.json()) as SeoRedirect;
}

export async function deleteRedirect(token: string, id: string): Promise<void> {
  const res = await fetch(`${API}/admin/redirects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  if (!res.ok) throw new Error(await parseError(res, 'Failed to delete redirect'));
}
