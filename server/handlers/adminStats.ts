import { getSupabaseAdmin } from '../lib/supabaseAdmin.ts';
import { requireAdminSession, sendError, type ApiRequest, type ApiResponse } from '../lib/http.ts';

async function countByStatus(table: 'news' | 'resources') {
  const supabase = getSupabaseAdmin();
  const statuses = ['draft', 'published', 'archived'] as const;
  const counts: Record<string, number> = { total: 0, draft: 0, published: 0, archived: 0 };

  for (const status of statuses) {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true })
      .eq('status', status);
    if (error) throw error;
    counts[status] = count ?? 0;
    counts.total += count ?? 0;
  }
  return counts;
}

export async function handleAdminStats(req: ApiRequest, res: ApiResponse) {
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

  try {
    const supabase = getSupabaseAdmin();
    const [newsCounts, resourceCounts] = await Promise.all([
      countByStatus('news'),
      countByStatus('resources'),
    ]);

    const { data: recentNews } = await supabase
      .from('news')
      .select('id, title, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(5);

    const { data: recentResources } = await supabase
      .from('resources')
      .select('id, title, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(5);

    res.status(200).json({
      news: newsCounts,
      resources: resourceCounts,
      recent: {
        news: recentNews ?? [],
        resources: recentResources ?? [],
      },
    });
  } catch {
    sendError(res, 500, 'Unable to load dashboard stats');
  }
}
