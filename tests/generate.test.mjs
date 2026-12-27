import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

const toy = {
  name: 'Ведмедик', type: 'плюшевий ведмідь', color: 'коричневий',
  traits: ['добрий', 'сміливий'], confidence: 0.9,
};
const input = { toy, mode: 'game', theme: 'Космос', age: 6 };
const scenario = {
  title: 'Подорож до зірок', toy: toy.name,
  steps: [
    { id: 's1', type: 'story', text: 'Ведмедик побачив зірку.' },
    { id: 't1', type: 'task', instruction: 'Помахай зірці.', hint: null,
      on_success: { next: 'c1', reaction: 'Зірка усміхнулася.' },
      on_skip: { next: 's2', reaction: 'Зірка тихо сяє.' } },
    { id: 'c1', type: 'choice', question: 'Куди підемо?',
      options: [{ label: 'До місяця', next: 's2' }, { label: 'Додому', next: 'ending' }] },
    { id: 's2', type: 'story', text: 'Місяць засяяв.' },
  ],
  ending: { text: 'Усі повернулися додому.' },
};

test('генерація, граф і екран налаштування', async () => {
  const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { host: '127.0.0.1', port: 0 } });
  try {
    await server.listen();
    const address = server.httpServer.address();
    assert.ok(address && typeof address !== 'string');
    const base = 'http://127.0.0.1:' + address.port;
    assert.equal((await fetch(base + '/api/generate')).status, 405);
    assert.equal((await fetch(base + '/api/generate', { method: 'POST', body: '{}' })).status, 400);

    const { validateScenario } = await server.ssrLoadModule('/src/lib/validator.ts');
    assert.equal(validateScenario(scenario).ok, true);
    const cycle = structuredClone(scenario);
    cycle.steps[2].options[0].next = 's1';
    assert.equal(validateScenario(cycle).ok, false);
    const missing = structuredClone(scenario);
    missing.steps[2].options[0].next = 'missing';
    assert.equal(validateScenario(missing).ok, false);
    const unreachable = structuredClone(scenario);
    unreachable.steps.splice(2, 0, { id: 'unused', type: 'story', text: 'Тихий ранок.' });
    assert.equal(validateScenario(unreachable).ok, false);
    const unsafe = structuredClone(scenario);
    unsafe.ending.text = 'Зброя';
    assert.equal(validateScenario(unsafe).ok, false);

    const { generateRequest } = await server.ssrLoadModule('/api/generate.ts');
    const request = (value = input) => new Request(base + '/api/generate', {
      method: 'POST', body: JSON.stringify(value),
    });
    assert.equal((await generateRequest(request(), undefined)).status, 503);
    assert.equal((await generateRequest(request({ ...input, age: 2 }), 'test-key')).status, 400);

    const originalFetch = globalThis.fetch;
    try {
      let output = scenario;
      let sent;
      globalThis.fetch = async (_url, options) => {
        sent = JSON.parse(options.body);
        return Response.json({
          choices: [{ message: { content: JSON.stringify(output) } }],
          usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
        });
      };
      const response = await generateRequest(request(), 'test-key');
      assert.equal(response.status, 200);
      assert.equal((await response.json()).title, scenario.title);
      assert.equal(sent.model, 'gpt-4o');
      assert.equal(sent.response_format.type, 'json_schema');
      assert.equal(sent.response_format.json_schema.strict, true);
      output = cycle;
      assert.equal((await generateRequest(request(), 'test-key')).status, 422);
    } finally {
      globalThis.fetch = originalFetch;
    }

    const storage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
    Object.defineProperty(globalThis, 'sessionStorage', {
      configurable: true, value: { getItem: () => JSON.stringify(toy) },
    });
    try {
      const { default: Setup } = await server.ssrLoadModule('/src/pages/Setup.tsx');
      const { createElement } = await import('react');
      const { renderToString } = await import('react-dom/server');
      const { StaticRouter } = await import('react-router-dom/server.js');
      const markup = renderToString(createElement(StaticRouter, { location: '/app/setup' }, createElement(Setup)));
      assert.match(markup, /Ведмедик/);
      assert.match(markup, /Інтерактивна гра/);
    } finally {
      if (storage) Object.defineProperty(globalThis, 'sessionStorage', storage);
      else delete globalThis.sessionStorage;
    }
  } finally {
    await server.close();
  }
});
