import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('повний шлях тестової казки та вихід із батьківським захистом', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/app/scan', pretendToBeVisual: true });
  const previous = new Map();
  const globals = {
    window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    sessionStorage: dom.window.sessionStorage, HTMLElement: dom.window.HTMLElement,
    HTMLDialogElement: dom.window.HTMLDialogElement, IS_REACT_ACT_ENVIRONMENT: true,
    requestAnimationFrame: (callback) => setTimeout(() => callback(performance.now()), 16),
    cancelAnimationFrame: (frame) => clearTimeout(frame),
  };
  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; };

  const envKeys = ['VITE_DEMO_MODE', 'VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_STORAGE_BUCKET', 'VITE_FIREBASE_MESSAGING_SENDER_ID', 'VITE_FIREBASE_APP_ID'];
  const env = new Map(envKeys.map((key) => [key, process.env[key]]));
  for (const key of envKeys) process.env[key] = key === 'VITE_DEMO_MODE' ? 'true' : '';

  let server;
  let root;
  try {
    server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } });
    const { default: App } = await server.ssrLoadModule('/src/App.tsx');
    const { AuthProvider } = await server.ssrLoadModule('/src/lib/useAuth.ts');
    const { createElement, act } = await import('react');
    const { createRoot } = await import('react-dom/client');
    const { MemoryRouter } = await import('react-router-dom');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(createElement(MemoryRouter, { initialEntries: ['/app/scan'], future: { v7_startTransition: true, v7_relativeSplatPath: true } },
      createElement(AuthProvider, null, createElement(App)))));

    function button(label) {
      const found = [...document.querySelectorAll('button, a')].find((item) => item.textContent.includes(label));
      assert.ok(found, 'Кнопку не знайдено: ' + label);
      return found;
    }
    async function click(label) { await act(async () => button(label).click()); }
    async function wait(ms) { await act(async () => new Promise((resolve) => setTimeout(resolve, ms))); }

    assert.match(document.body.textContent, /Сфотографуй іграшку/);
    await click('Тестова іграшка');
    assert.match(document.body.textContent, /Налаштуй казку/);
    await click('Відкрити тестову казку');
    assert.match(document.body.textContent, /Маленька подорож/);
    assert.ok(sessionStorage.getItem('scenario'));
    assert.deepEqual(JSON.parse(sessionStorage.getItem('scenarioSettings')), { mode: 'game', theme: 'Космос', age: 6 });
    await click('Далі →');
    assert.match(document.body.textContent, /Помахай зірці/);
    await click('✅ Готово!');
    assert.match(document.body.textContent, /Зірка весело заблимала/);
    await wait(2100);
    assert.match(document.body.textContent, /Куди вирушимо/);
    await click('До лісу');
    assert.match(document.body.textContent, /спів пташок/);
    await click('Далі →');
    assert.match(document.body.textContent, /Друзі повернулися/);
    assert.match(document.body.textContent, /Хочеш зберегти цю казку/);
    await click('Не зараз');
    assert.doesNotMatch(document.body.textContent, /Хочеш зберегти цю казку/);
    await click('Ще раз');
    await click('Відкрити тестову казку');
    await click('Вихід');
    const lock = document.querySelector('dialog button[aria-label]');
    assert.ok(lock);
    await act(async () => {
      lock.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      lock.dispatchEvent(new dom.window.KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    });
    assert.ok(document.querySelector('dialog[open]'));
    await act(async () => lock.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true })));
    await wait(2100);
    assert.match(document.body.textContent, /Сфотографуй іграшку/);
  } finally {
    if (root) {
      const { act } = await import('react');
      await act(async () => root.unmount());
    }
    if (server) await server.close();
    for (const [key, value] of env) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    dom.window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
