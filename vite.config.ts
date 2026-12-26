import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { recognizeRequest } from './api/recognize';

function localRecognition(apiKey: string | undefined): Plugin {
  return {
    name: 'local-recognition',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== '/api/recognize') return next();
        try {
          const chunks: Buffer[] = [];
          let size = 0;
          for await (const chunk of req) {
            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            size += buffer.length;
            if (size > 10 * 1024 * 1024 + 1024) {
              res.writeHead(413, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'image_too_large' }));
              return;
            }
            chunks.push(buffer);
          }
          const method = req.method ?? 'GET';
          const request = new Request('http://localhost/api/recognize', {
            method,
            ...(method !== 'GET' && method !== 'HEAD' ? { body: Buffer.concat(chunks).toString('utf8') } : {}),
          });
          const response = await recognizeRequest(request, apiKey);
          res.writeHead(response.status, Object.fromEntries(response.headers));
          res.end(await response.text());
        } catch {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'recognition_failed' }));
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
    plugins: [react(), tailwindcss(), localRecognition(process.env.OPENAI_API_KEY || env.OPENAI_API_KEY)],
  };
});
