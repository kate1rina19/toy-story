import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { recognizeRequest } from './api/recognize';
import { generateRequest } from './api/generate';
import { ttsRequest } from './api/tts';
import { once } from 'node:events';

function localApi(apiKey: string | undefined): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0];
        const handler = path === '/api/recognize' ? recognizeRequest : path === '/api/generate' ? generateRequest : path === '/api/tts' ? ttsRequest : null;
        if (!handler || !path) return next();
        try {
          const chunks: Buffer[] = [];
          let size = 0;
          const limit = path === '/api/tts' ? 8 * 1024 : path === '/api/generate' ? 32 * 1024 : 10 * 1024 * 1024 + 1024;
          for await (const chunk of req) {
            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            size += buffer.length;
            if (size > limit) {
              res.writeHead(413, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'request_too_large' }));
              return;
            }
            chunks.push(buffer);
          }
          const method = req.method ?? 'GET';
          const request = new Request('http://localhost' + path, {
            method,
            ...(method !== 'GET' && method !== 'HEAD' ? { body: Buffer.concat(chunks).toString('utf8') } : {}),
          });
          const response = await handler(request, apiKey);
          res.writeHead(response.status, Object.fromEntries(response.headers));
          if (response.body) {
            const reader = response.body.getReader();
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (!res.write(value)) await once(res, 'drain');
              }
            } finally {
              reader.releaseLock();
            }
          }
          res.end();
        } catch {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'internal_error' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: command === 'serve' || process.env.VERCEL ? '/' : mode === 'native' ? './' : '/toy-story/',
    optimizeDeps: { entries: ['index.html'] },
    plugins: [react(), tailwindcss(), localApi(process.env.OPENAI_API_KEY || env.OPENAI_API_KEY)],
  };
});
