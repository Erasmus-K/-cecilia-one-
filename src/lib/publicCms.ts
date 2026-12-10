export type PublicNewsItem = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body_html?: string;
  featured_image_url: string | null;
  category: string | null;
  author: string | null;
  document_url: string | null;
  published_at: string | null;
};

export type PublicResourceItem = {
  id?: string;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  author_org: string | null;
  year: number | null;
  cover_image_url: string | null;
  file_url: string | null;
  file_type: string | null;
  published_at: string | null;
};

export async function fetchPublishedNews(): Promise<PublicNewsItem[] | null> {
  try {
    const res = await fetch('/api/news?limit=100');
    if (!res.ok) return null;
    const data = (await res.json()) as { items: PublicNewsItem[] };
    return data.items?.length ? data.items : null;
  } catch {
    return null;
  }
}

export async function fetchPublishedNewsBySlug(slug: string): Promise<PublicNewsItem | null> {
  try {
    const res = await fetch(`/api/news/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { item: PublicNewsItem };
    return data.item ?? null;
  } catch {
    return null;
  }
}

export async function fetchPublishedResources(): Promise<PublicResourceItem[] | null> {
  try {
    const res = await fetch('/api/resources?limit=100');
    if (!res.ok) return null;
    const data = (await res.json()) as { items: PublicResourceItem[] };
    return data.items?.length ? data.items : null;
  } catch {
    return null;
  }
}

export async function fetchPublishedResourceBySlug(slug: string): Promise<PublicResourceItem | null> {
  try {
    const res = await fetch(`/api/resources/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { item: PublicResourceItem };
    return data.item ?? null;
  } catch {
    return null;
  }
}
