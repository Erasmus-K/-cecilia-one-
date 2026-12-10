import { getSupabaseAdmin } from '../lib/supabaseAdmin.ts';
import { sendError, type ApiRequest, type ApiResponse } from '../lib/http.ts';

const publicResourceFields =
  'id, title, slug, description, category, author_org, year, cover_image_url, file_url, file_type, file_size_bytes, tags, published_at, seo_title, meta_description, og_image_url';

export async function handlePublicResourcesList(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const category = req.query.get('category') ?? undefined;
  const year = req.query.get('year');
  const search = req.query.get('search')?.trim();
  const limit = Math.min(Number(req.query.get('limit') ?? 50), 100);
  const offset = Math.max(Number(req.query.get('offset') ?? 0), 0);

  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('resources')
    .select(publicResourceFields, { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .range(offset, offset + limit - 1);

  if (category) query = query.eq('category', category);
  if (year) query = query.eq('year', Number(year));
  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    sendError(res, 500, 'Unable to load resources');
    return;
  }

  res.status(200).json({ items: data ?? [], total: count ?? 0, limit, offset });
}

export async function handlePublicResourceBySlug(req: ApiRequest, res: ApiResponse, slug: string) {
  if (req.method !== 'GET') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('resources')
    .select(publicResourceFields)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) {
    sendError(res, 500, 'Unable to load resource');
    return;
  }
  if (!data) {
    sendError(res, 404, 'Not found');
    return;
  }

  res.status(200).json({ item: data });
}
