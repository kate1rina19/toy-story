import { RecognitionSchema } from './toy';
import { ScenarioSchema } from './schema';
import type { ScenarioRequest } from './schema';
import { validateScenario } from './validator';

async function post(path: string, body: unknown, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Не вдалося з’єднатися із сервісом. Спробуй ще раз.');
  }
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Сервіс тимчасово недоступний.');
  }
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error('Сервіс тимчасово недоступний.');
  }
  if (!response.ok) {
    const message = typeof result === 'object' && result !== null && 'message' in result && typeof result.message === 'string'
      ? result.message : 'Сервіс тимчасово недоступний.';
    throw new Error(message);
  }
  return result;
}

export async function recognize(image: string) {
  return RecognitionSchema.parse(await post('/api/recognize', { image }));
}

export async function generateScenario(payload: ScenarioRequest, signal?: AbortSignal) {
  const result = await post('/api/generate', payload, signal);
  if (!validateScenario(result).ok) throw new Error('Казка не пройшла перевірку. Спробуй ще раз.');
  return ScenarioSchema.parse(result);
}

export async function tts(text: string, signal?: AbortSignal): Promise<Blob> {
  const response = await fetch('/api/tts', {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    const result: unknown = await response.json().catch(() => null);
    const message = typeof result === 'object' && result !== null && 'message' in result && typeof result.message === 'string'
      ? result.message : 'Не вдалося озвучити казку. Спробуй ще раз.';
    throw new Error(message);
  }
  if (!response.headers.get('content-type')?.includes('audio/mpeg')) throw new Error('Сервіс озвучення недоступний.');
  return response.blob();
}
