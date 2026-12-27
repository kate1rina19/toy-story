import { z } from 'zod';
import { ScenarioRequestSchema, ScenarioSchema } from '../src/lib/schema';
import { buildScenarioPrompt } from '../src/lib/prompts';
import { validateScenario } from '../src/lib/validator';

const string = { type: 'string' };
function object(properties: Record<string, unknown>) {
  return { type: 'object', properties, required: Object.keys(properties), additionalProperties: false };
}
const transition = object({ next: string, reaction: string });
const outputSchema = object({
  title: string,
  toy: string,
  steps: {
    type: 'array',
    items: {
      anyOf: [
        object({ id: string, type: { type: 'string', enum: ['story'] }, text: string }),
        object({
          id: string, type: { type: 'string', enum: ['task'] }, instruction: string,
          hint: { type: ['string', 'null'] }, on_success: transition, on_skip: transition,
        }),
        object({
          id: string, type: { type: 'string', enum: ['choice'] }, question: string,
          options: { type: 'array', items: object({ label: string, next: string }) },
        }),
      ],
    },
  },
  ending: object({ text: string }),
});

const CompletionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }) })).min(1),
  usage: z.object({
    prompt_tokens: z.number(), completion_tokens: z.number(), total_tokens: z.number(),
  }).optional(),
});

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function generateRequest(request: Request, apiKey: string | undefined): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'method_not_allowed' }, { status: 405, headers: { Allow: 'POST' } });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json', message: 'Некоректний запит.' }, 400);
  }
  const input = ScenarioRequestSchema.safeParse(body);
  if (!input.success) return json({ error: 'invalid_input', message: 'Перевір налаштування казки.' }, 400);
  if (!apiKey) return json({ error: 'api_key_missing', message: 'На сервері не налаштовано OPENAI_API_KEY.' }, 503);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o',
        store: false,
        messages: [
          { role: 'system', content: buildScenarioPrompt() },
          { role: 'user', content: JSON.stringify(input.data) },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: { name: 'toy_scenario', strict: true, schema: outputSchema },
        },
      }),
      signal: AbortSignal.timeout(55000),
    });
    if (!response.ok) return json({ error: 'generation_failed', message: 'Сервіс генерації тимчасово недоступний.' }, 502);

    const result: unknown = await response.json();
    const completion = CompletionSchema.safeParse(result);
    if (!completion.success) return json({ error: 'invalid_scenario', message: 'Не вдалося отримати казку. Спробуй ще раз.' }, 422);
    if (completion.data.usage) console.info('scenario_usage', completion.data.usage);

    const content = completion.data.choices[0].message.content;
    let scenario: unknown;
    try {
      scenario = content ? JSON.parse(content) : null;
    } catch {
      scenario = null;
    }
    const parsed = ScenarioSchema.safeParse(scenario);
    const validation = validateScenario(scenario);
    if (!parsed.success || !validation.ok || parsed.data.toy !== input.data.toy.name ||
      (input.data.mode === 'audio' && parsed.data.steps.some((step) => step.type !== 'story'))) {
      return json({
        error: 'invalid_scenario',
        message: 'Казка не пройшла перевірку. Спробуй ще раз.',
        details: validation.errors,
      }, 422);
    }
    return json(parsed.data);
  } catch {
    return json({ error: 'generation_failed', message: 'Не вдалося придумати казку. Спробуй ще раз.' }, 502);
  }
}

export default {
  fetch(request: Request): Promise<Response> {
    return generateRequest(request, process.env.OPENAI_API_KEY);
  },
};
