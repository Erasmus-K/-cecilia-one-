import { getSupabaseAdmin } from '../lib/supabaseAdmin.ts';
import { sendError, type ApiRequest, type ApiResponse } from '../lib/http.ts';

const publicNewsFields =
  'id, title, slug, excerpt, body_html, featured_image_url, category, author, document_url, published_at, seo_title, meta_description, og_image_url';

export async function handlePublicNewsList(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const category = req.query.get('category') ?? undefined;
  const search = req.query.get('search')?.trim();
  const limit = Math.min(Number(req.query.get('limit') ?? 50), 100);
  const offset = Math.max(Number(req.query.get('offset') ?? 0), 0);

  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('news')
    .select(publicNewsFields, { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .range(offset, offset + limit - 1);

  if (category) query = query.eq('category', category);
  if (search) {
    query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    sendError(res, 500, 'Unable to load news');
    return;
  }

  res.status(200).json({ items: data ?? [], total: count ?? 0, limit, offset });
}

export async function handlePublicNewsBySlug(req: ApiRequest, res: ApiResponse, slug: string) {
  if (req.method !== 'GET') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('news')
    .select(publicNewsFields)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) {
    sendError(res, 500, 'Unable to load article');
    return;
  }
  if (!data) {
    sendError(res, 404, 'Not found');
    return;
  }

  res.status(200).json({ item: data });
}
