async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  let payload: { error?: string } & T;
  try {
    payload = (await response.json()) as typeof payload;
  } catch {
    throw new Error('Unexpected server response');
  }

  if (!response.ok) {
    throw new Error(payload.error ?? 'Request failed');
  }

  return payload;
}

export type AdminUser = { sub: string; email: string; role: string };

export function login(email: string, password: string) {
  return apiFetch<{ user: { id: string; email: string; role: string } }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logout() {
  return apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export function fetchMe() {
  return apiFetch<{ user: AdminUser }>('/api/auth/me');
}

export type DashboardStats = {
  news: { total: number; draft: number; published: number; archived: number };
  resources: { total: number; draft: number; published: number; archived: number };
  recent: {
    news: { id: string; title: string; status: string; updated_at: string }[];
    resources: { id: string; title: string; status: string; updated_at: string }[];
  };
};

export function fetchDashboardStats() {
  return apiFetch<DashboardStats>('/api/admin/stats');
}

export type NewsRecord = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body_html: string;
  featured_image_url: string | null;
  category: string | null;
  author: string | null;
  document_url: string | null;
  status: 'draft' | 'published' | 'archived';
  seo_title?: string | null;
  meta_description?: string | null;
  og_image_url?: string | null;
  published_at: string | null;
  updated_at: string;
};

export async function uploadMedia(file: File) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  const data_base64 = btoa(binary);

  return apiFetch<{ item: { id: string; url: string; filename: string } }>('/api/admin/media/upload', {
    method: 'POST',
    body: JSON.stringify({
      filename: file.name,
      mime_type: file.type,
      data_base64,
    }),
  });
}

export function fetchAdminNews(params?: { status?: string; search?: string }) {
  const q = new URLSearchParams();
  if (params?.status) q.set('status', params.status);
  if (params?.search) q.set('search', params.search);
  const suffix = q.toString() ? `?${q}` : '';
  return apiFetch<{ items: NewsRecord[] }>(`/api/admin/news${suffix}`);
}

export function createAdminNews(body: Partial<NewsRecord> & { title: string }) {
  return apiFetch<{ item: NewsRecord }>('/api/admin/news', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateAdminNews(id: string, body: Partial<NewsRecord> & { title: string }) {
  return apiFetch<{ item: NewsRecord }>(`/api/admin/news/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function deleteAdminNews(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/news/${id}`, { method: 'DELETE' });
}

export function publishAdminNews(id: string) {
  return apiFetch<{ item: NewsRecord }>(`/api/admin/news/${id}/publish`, { method: 'POST' });
}

export function unpublishAdminNews(id: string) {
  return apiFetch<{ item: NewsRecord }>(`/api/admin/news/${id}/unpublish`, { method: 'POST' });
}

export type ResourceRecord = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  author_org: string | null;
  year: number | null;
  cover_image_url: string | null;
  file_url: string | null;
  file_type: string | null;
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  updated_at: string;
};

export function fetchAdminResources(params?: { status?: string; search?: string }) {
  const q = new URLSearchParams();
  if (params?.status) q.set('status', params.status);
  if (params?.search) q.set('search', params.search);
  const suffix = q.toString() ? `?${q}` : '';
  return apiFetch<{ items: ResourceRecord[] }>(`/api/admin/resources${suffix}`);
}

export function createAdminResource(body: Partial<ResourceRecord> & { title: string }) {
  return apiFetch<{ item: ResourceRecord }>('/api/admin/resources', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateAdminResource(id: string, body: Partial<ResourceRecord> & { title: string }) {
  return apiFetch<{ item: ResourceRecord }>(`/api/admin/resources/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function deleteAdminResource(id: string) {
  return apiFetch<{ ok: boolean }>(`/api/admin/resources/${id}`, { method: 'DELETE' });
}

export function publishAdminResource(id: string) {
  return apiFetch<{ item: ResourceRecord }>(`/api/admin/resources/${id}/publish`, { method: 'POST' });
}

export function unpublishAdminResource(id: string) {
  return apiFetch<{ item: ResourceRecord }>(`/api/admin/resources/${id}/unpublish`, { method: 'POST' });
}
