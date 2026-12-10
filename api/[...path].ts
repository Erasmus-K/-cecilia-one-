import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleIncomingRequest } from '../server/router.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const url = req.url ?? '/api';
  const apiRes = {
    status(code: number) {
      res.status(code);
      return apiRes;
    },
    setHeader(name: string, value: string | string[]) {
      res.setHeader(name, value);
    },
    json(data: unknown) {
      res.json(data);
    },
    end(body?: string) {
      res.end(body);
    },
  };

  let body: unknown = req.body;
  if (body === undefined && req.method !== 'GET' && req.method !== 'HEAD') {
    body = {};
  }

  await handleIncomingRequest(
    req.method ?? 'GET',
    url,
    req.headers as Record<string, string | string[] | undefined>,
    body,
    apiRes,
  );
}
