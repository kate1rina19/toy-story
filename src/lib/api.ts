import { RecognitionSchema } from './toy';

export type ScenarioRequest = { toy: string; mode: string; theme: string; age: number };

async function post(path: string, body: unknown): Promise<unknown> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Сервіс тимчасово недоступний.');
  }
  const result: unknown = await response.json();
  return result;
}

export async function recognize(image: string) {
  return RecognitionSchema.parse(await post('/api/recognize', { image }));
}

export const generateScenario = (payload: ScenarioRequest) => post('/api/generate', payload);
export const tts = (text: string) => post('/api/tts', { text });
