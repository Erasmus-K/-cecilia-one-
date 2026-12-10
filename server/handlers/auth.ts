import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.ts';
import {
  clearSessionCookieHeader,
  createSessionToken,
  sessionCookieHeader,
} from '../lib/session.ts';
import {
  cookieSecureFlag,
  getHeader,
  readJsonBody,
  sendError,
  type ApiRequest,
  type ApiResponse,
} from '../lib/http.ts';
import { getSessionFromCookieHeader } from '../lib/session.ts';

type LoginBody = { email?: string; password?: string };

export async function handleLogin(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const { email, password } = readJsonBody<LoginBody>(req.body);
  const normalizedEmail = email?.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    sendError(res, 400, 'Email and password are required');
    return;
  }

  const supabase = getSupabaseAdmin();
  const { data: user, error } = await supabase
    .from('admin_users')
    .select('id, email, password_hash, role')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (error) {
    sendError(res, 500, 'Unable to sign in');
    return;
  }

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    sendError(res, 401, 'Invalid email or password');
    return;
  }

  const token = await createSessionToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  res.setHeader('Set-Cookie', sessionCookieHeader(token, cookieSecureFlag()));
  res.status(200).json({
    user: { id: user.id, email: user.email, role: user.role },
  });
}

export async function handleLogout(_req: ApiRequest, res: ApiResponse) {
  res.setHeader('Set-Cookie', clearSessionCookieHeader(cookieSecureFlag()));
  res.status(200).json({ ok: true });
}

export async function handleMe(req: ApiRequest, res: ApiResponse) {
  const cookie = getHeader(req, 'cookie');
  const session = await getSessionFromCookieHeader(cookie);
  if (!session) {
    sendError(res, 401, 'Not authenticated');
    return;
  }
  res.status(200).json({ user: session });
}
