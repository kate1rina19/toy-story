import { z } from 'zod';
import { RecognitionSchema } from '../src/lib/toy';

const MAX_IMAGE_LENGTH = 10 * 1024 * 1024;
const ImageRequest = z.object({ image: z.string().max(MAX_IMAGE_LENGTH - 1) });
const Completion = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }) })).min(1),
});

const prompt = `Ти розпізнаєш дитячі іграшки. Опиши іграшку на фото.
Поверни строго JSON: { "name": string (коротке ім'я, напр. "Ведмедик"),
"type": string ("плюшевий ведмідь", "робот", "лялька" тощо),
"color": string, "traits": string[] (2-4 риси характеру),
"confidence": number (0-1) }.
Якщо на фото не іграшка — { "error": "not_a_toy" }. Відповідай українською.`;

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function recognizeRequest(request: Request, apiKey: string | undefined): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405, headers: { Allow: 'POST' } });
  }

  try {
    const body: unknown = await request.json();
    const parsed = ImageRequest.safeParse(body);
    if (!parsed.success || !/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/i.test(parsed.data.image)) {
      return json({ error: 'invalid_image', message: 'Надішли коректне зображення.' }, 400);
    }
    if (!apiKey) {
      return json({ error: 'api_key_missing', message: 'На сервері не налаштовано OPENAI_API_KEY.' }, 503);
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: parsed.data.image } },
        ] }],
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) return json({ error: 'recognition_failed', message: 'Сервіс розпізнавання недоступний.' }, 502);

    const result: unknown = await response.json();
    const completion = Completion.safeParse(result);
    const content = completion.success ? completion.data.choices[0].message.content : null;
    if (!content) return json({ error: 'invalid_response' }, 502);
    let output: unknown;
    try {
      output = JSON.parse(content);
    } catch {
      return json({ error: 'invalid_response' }, 502);
    }
    const recognition = RecognitionSchema.safeParse(output);
    if (!recognition.success) return json({ error: 'invalid_response' }, 502);
    return json(recognition.data);
  } catch (error: unknown) {
    if (error instanceof SyntaxError) return json({ error: 'invalid_json' }, 400);
    return json({ error: 'recognition_failed', message: 'Не вдалося розпізнати іграшку.' }, 502);
  }
}

export default {
  fetch(request: Request): Promise<Response> {
    return recognizeRequest(request, process.env.OPENAI_API_KEY);
  },
};
