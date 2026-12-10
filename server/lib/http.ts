import type { SessionPayload } from './session.ts';
import { getSessionFromCookieHeader } from './session.ts';
import { isProduction } from './env.ts';

export type ApiRequest = {
  method: string;
  pathname: string;
  query: URLSearchParams;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
};

export type ApiResponse = {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string | string[]): void;
  json(data: unknown): void;
  end(body?: string): void;
};

export function getHeader(req: ApiRequest, name: string): string | undefined {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}

export function readJsonBody<T = Record<string, unknown>>(body: unknown): T {
  if (body && typeof body === 'object') return body as T;
  if (typeof body === 'string' && body.trim()) {
    return JSON.parse(body) as T;
  }
  return {} as T;
}

export async function requireAdminSession(req: ApiRequest): Promise<SessionPayload> {
  const cookie = getHeader(req, 'cookie');
  const session = await getSessionFromCookieHeader(cookie);
  if (!session) {
    const err = new Error('Unauthorized');
    (err as Error & { statusCode: number }).statusCode = 401;
    throw err;
  }
  return session;
}

export function sendError(res: ApiResponse, status: number, message: string) {
  res.status(status).json({ error: message });
}

export function cookieSecureFlag(): boolean {
  return isProduction();
}
