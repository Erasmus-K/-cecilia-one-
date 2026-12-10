import { handleLogin, handleLogout, handleMe } from './handlers/auth.ts';
import { handleAdminStats } from './handlers/adminStats.ts';
import { handlePublicNewsBySlug, handlePublicNewsList } from './handlers/publicNews.ts';
import { handlePublicResourceBySlug, handlePublicResourcesList } from './handlers/publicResources.ts';
import {
  handleAdminNewsById,
  handleAdminNewsCreate,
  handleAdminNewsList,
} from './handlers/adminNews.ts';
import {
  handleAdminResourceById,
  handleAdminResourcesCreate,
  handleAdminResourcesList,
} from './handlers/adminResources.ts';
import { handleAdminMediaUpload } from './handlers/adminMedia.ts';
import { getSupabaseAdmin } from './lib/supabaseAdmin.ts';
import { requireAdminSession, sendError, type ApiRequest, type ApiResponse } from './lib/http.ts';

function normalizePath(rawUrl: string): { pathname: string; query: URLSearchParams } {
  const url = new URL(rawUrl, 'http://localhost');
  return { pathname: url.pathname.replace(/\/+$/, '') || '/', query: url.searchParams };
}

export async function dispatchApi(req: ApiRequest, res: ApiResponse): Promise<void> {
  const { pathname } = req;

  try {
    if (pathname === '/api/auth/login') return handleLogin(req, res);
    if (pathname === '/api/auth/logout') return handleLogout(req, res);
    if (pathname === '/api/auth/me') return handleMe(req, res);

    if (pathname === '/api/admin/stats') return handleAdminStats(req, res);

    if (pathname === '/api/news') return handlePublicNewsList(req, res);
    const publicNewsMatch = pathname.match(/^\/api\/news\/([^/]+)$/);
    if (publicNewsMatch) return handlePublicNewsBySlug(req, res, decodeURIComponent(publicNewsMatch[1]));

    if (pathname === '/api/resources') return handlePublicResourcesList(req, res);
    const publicResourceMatch = pathname.match(/^\/api\/resources\/([^/]+)$/);
    if (publicResourceMatch) {
      return handlePublicResourceBySlug(req, res, decodeURIComponent(publicResourceMatch[1]));
    }

    if (pathname === '/api/admin/news') {
      if (req.method === 'GET') return handleAdminNewsList(req, res);
      if (req.method === 'POST') return handleAdminNewsCreate(req, res);
      sendError(res, 405, 'Method not allowed');
      return;
    }

    const adminNewsActionMatch = pathname.match(/^\/api\/admin\/news\/([^/]+)\/(publish|unpublish)$/);
    if (adminNewsActionMatch) {
      return handleAdminNewsById(req, res, adminNewsActionMatch[1], adminNewsActionMatch[2]);
    }

    const adminNewsIdMatch = pathname.match(/^\/api\/admin\/news\/([^/]+)$/);
    if (adminNewsIdMatch) {
      return handleAdminNewsById(req, res, adminNewsIdMatch[1]);
    }

    if (pathname === '/api/admin/resources') {
      if (req.method === 'GET') return handleAdminResourcesList(req, res);
      if (req.method === 'POST') return handleAdminResourcesCreate(req, res);
      sendError(res, 405, 'Method not allowed');
      return;
    }

    const adminResourceActionMatch = pathname.match(/^\/api\/admin\/resources\/([^/]+)\/(publish|unpublish)$/);
    if (adminResourceActionMatch) {
      return handleAdminResourceById(req, res, adminResourceActionMatch[1], adminResourceActionMatch[2]);
    }

    const adminResourceIdMatch = pathname.match(/^\/api\/admin\/resources\/([^/]+)$/);
    if (adminResourceIdMatch) {
      return handleAdminResourceById(req, res, adminResourceIdMatch[1]);
    }

    if (pathname === '/api/admin/media/upload' && req.method === 'POST') {
      return handleAdminMediaUpload(req, res);
    }

    if (pathname === '/api/admin/media' && req.method === 'GET') {
      try {
        await requireAdminSession(req);
      } catch {
        sendError(res, 401, 'Unauthorized');
        return;
      }
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('media')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) {
        sendError(res, 500, 'Unable to load media');
        return;
      }
      res.status(200).json({ items: data ?? [] });
      return;
    }

    sendError(res, 404, 'Not found');
  } catch (err) {
    const status = (err as Error & { statusCode?: number }).statusCode ?? 500;
    sendError(res, status, status === 401 ? 'Unauthorized' : 'Server error');
  }
}

export async function handleIncomingRequest(
  method: string,
  url: string,
  headers: Record<string, string | string[] | undefined>,
  body: unknown,
  res: ApiResponse,
): Promise<void> {
  const { pathname, query } = normalizePath(url);
  await dispatchApi({ method: method.toUpperCase(), pathname, query, headers, body }, res);
}
