import express from 'express';
import { handleIncomingRequest } from './router.ts';

const port = Number(process.env.CMS_API_PORT ?? 8787);

const app = express();
app.use(express.json({ limit: '16mb' }));

app.use('/api', async (req, res) => {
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

  await handleIncomingRequest(
    req.method,
    req.originalUrl,
    req.headers as Record<string, string | string[] | undefined>,
    req.body,
    apiRes,
  );
});

const host = '127.0.0.1';
const server = app.listen(port, host);

server.on('listening', () => {
  console.log(`WNSC CMS API listening on http://${host}:${port}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `CMS API port ${port} is already in use. Stop the other process (or set CMS_API_PORT) and run dev again.`,
    );
  } else {
    console.error('CMS API failed to start:', err.message);
  }
  process.exit(1);
});
