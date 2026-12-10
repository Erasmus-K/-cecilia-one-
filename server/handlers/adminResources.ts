import { getSupabaseAdmin } from '../lib/supabaseAdmin.ts';
import { ensureUniqueSlug, slugifyTitle } from '../lib/slug.ts';
import {
  readJsonBody,
  requireAdminSession,
  sendError,
  type ApiRequest,
  type ApiResponse,
} from '../lib/http.ts';

type ResourceBody = {
  title?: string;
  slug?: string;
  description?: string;
  category?: string | null;
  author_org?: string | null;
  year?: number | null;
  cover_image_url?: string | null;
  file_url?: string | null;
  file_type?: string | null;
  file_size_bytes?: number | null;
  tags?: string[];
  status?: 'draft' | 'published' | 'archived';
  seo_title?: string | null;
  meta_description?: string | null;
  og_image_url?: string | null;
  published_at?: string | null;
};

function normalizeResourceBody(body: ResourceBody) {
  return {
    title: body.title?.trim(),
    slug: body.slug?.trim(),
    description: body.description ?? '',
    category: body.category ?? null,
    author_org: body.author_org ?? null,
    year: body.year ?? null,
    cover_image_url: body.cover_image_url ?? null,
    file_url: body.file_url ?? null,
    file_type: body.file_type ?? null,
    file_size_bytes: body.file_size_bytes ?? null,
    tags: body.tags ?? [],
    status: body.status ?? 'draft',
    seo_title: body.seo_title ?? null,
    meta_description: body.meta_description ?? null,
    og_image_url: body.og_image_url ?? null,
    published_at: body.published_at ?? null,
  };
}

export async function handleAdminResourcesList(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendError(res, 405, 'Method not allowed');
    return;
  }
  try {
    await requireAdminSession(req);
  } catch {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const status = req.query.get('status');
  const category = req.query.get('category');
  const search = req.query.get('search')?.trim();

  const supabase = getSupabaseAdmin();
  let query = supabase.from('resources').select('*').order('updated_at', { ascending: false });

  if (status) query = query.eq('status', status);
  if (category) query = query.eq('category', category);
  if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

  const { data, error } = await query;
  if (error) {
    sendError(res, 500, 'Unable to load resources');
    return;
  }
  res.status(200).json({ items: data ?? [] });
}

export async function handleAdminResourcesCreate(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendError(res, 405, 'Method not allowed');
    return;
  }
  try {
    await requireAdminSession(req);
  } catch {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const body = normalizeResourceBody(readJsonBody<ResourceBody>(req.body));
  if (!body.title) {
    sendError(res, 400, 'Title is required');
    return;
  }

  const baseSlug = slugifyTitle(body.slug || body.title);
  const slug = await ensureUniqueSlug('resources', baseSlug);

  let published_at = body.published_at;
  if (body.status === 'published' && !published_at) {
    published_at = new Date().toISOString();
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('resources')
    .insert({ ...body, slug, published_at })
    .select('*')
    .single();

  if (error) {
    sendError(res, 500, error.message);
    return;
  }
  res.status(201).json({ item: data });
}

export async function handleAdminResourceById(
  req: ApiRequest,
  res: ApiResponse,
  id: string,
  action?: string,
) {
  try {
    await requireAdminSession(req);
  } catch {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const supabase = getSupabaseAdmin();

  if (action === 'publish' && req.method === 'POST') {
    const { data, error } = await supabase
      .from('resources')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*')
      .single();
    if (error) {
      sendError(res, 500, 'Unable to publish');
      return;
    }
    res.status(200).json({ item: data });
    return;
  }

  if (action === 'unpublish' && req.method === 'POST') {
    const { data, error } = await supabase
      .from('resources')
      .update({ status: 'draft' })
      .eq('id', id)
      .select('*')
      .single();
    if (error) {
      sendError(res, 500, 'Unable to unpublish');
      return;
    }
    res.status(200).json({ item: data });
    return;
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('resources').select('*').eq('id', id).maybeSingle();
    if (error || !data) {
      sendError(res, error ? 500 : 404, error ? 'Unable to load' : 'Not found');
      return;
    }
    res.status(200).json({ item: data });
    return;
  }

  if (req.method === 'PUT') {
    const body = normalizeResourceBody(readJsonBody<ResourceBody>(req.body));
    if (!body.title) {
      sendError(res, 400, 'Title is required');
      return;
    }
    const baseSlug = slugifyTitle(body.slug || body.title);
    const slug = await ensureUniqueSlug('resources', baseSlug, id);

    let published_at = body.published_at;
    if (body.status === 'published' && !published_at) {
      published_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('resources')
      .update({ ...body, slug, published_at })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      sendError(res, 500, error.message);
      return;
    }
    res.status(200).json({ item: data });
    return;
  }

  if (req.method === 'DELETE') {
    const { error } = await supabase.from('resources').delete().eq('id', id);
    if (error) {
      sendError(res, 500, 'Unable to delete');
      return;
    }
    res.status(200).json({ ok: true });
    return;
  }

  sendError(res, 405, 'Method not allowed');
}
