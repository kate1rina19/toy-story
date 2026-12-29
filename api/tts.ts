import { createHash } from 'node:crypto';
import { z } from 'zod';

const voices = ['alloy', 'ash', 'coral', 'echo', 'fable', 'nova', 'onyx', 'sage', 'shimmer', 'verse'] as const;
const inputSchema = z.object({
  text: z.string().trim().min(1).max(499),
  voice: z.enum(voices).default('coral'),
});

// Використовуємо OpenAI, як і для генерації казок. Голос входить до ключа кешу.
const cache = new Map<string, ArrayBuffer>();

function json(body: unknown, status: number): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function audioResponse(body: BodyInit): Response {
  return new Response(body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
}

export async function ttsRequest(request: Request, apiKey: string | undefined): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405, headers: { Allow: 'POST' } });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json', message: 'Некоректний запит.' }, 400);
  }
  const input = inputSchema.safeParse(body);
  if (!input.success) {
    return json({ error: 'invalid_input', message: 'Текст має містити від 1 до 499 символів. Обери підтримуваний голос.' }, 400);
  }
  if (!apiKey) return json({ error: 'api_key_missing', message: 'На сервері не налаштовано OPENAI_API_KEY.' }, 503);

  const { text, voice } = input.data;
  const key = createHash('sha256').update(JSON.stringify([text, voice])).digest('hex');
  const cached = cache.get(key);
  if (cached) {
    cache.delete(key);
    cache.set(key, cached);
    return audioResponse(cached);
  }

  try {
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o-mini-tts', input: text, voice, response_format: 'mp3',
        instructions: 'Читай українською, тепло й виразно, як дитячу казку.' }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok || !response.body) {
      return json({ error: 'tts_failed', message: 'Сервіс озвучення тимчасово недоступний.' }, 502);
    }
    // Передаємо потік і паралельно зберігаємо копію в кеші.
    const [playback, storage] = response.body.tee();
    void new Response(storage).arrayBuffer().then((data) => {
      if (!data.byteLength) return;
      if (cache.size >= 100 && !cache.has(key)) {
        const oldest = cache.keys().next().value;
        if (oldest !== undefined) cache.delete(oldest);
      }
      cache.set(key, data);
    }).catch(() => {});
    return audioResponse(playback);
  } catch {
    return json({ error: 'tts_failed', message: 'Не вдалося озвучити казку. Спробуй ще раз.' }, 502);
  }
}

export default {
  fetch(request: Request): Promise<Response> {
    return ttsRequest(request, process.env.OPENAI_API_KEY);
  },
};
