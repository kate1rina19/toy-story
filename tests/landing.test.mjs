import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('гість відкриває сканування та бачить запрошення до кабінету', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const globals = {
    window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true,
  };
  const previous = new Map();
  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  const envKeys = ['VITE_DEMO_MODE', 'VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_STORAGE_BUCKET', 'VITE_FIREBASE_MESSAGING_SENDER_ID', 'VITE_FIREBASE_APP_ID'];
  const env = new Map(envKeys.map((key) => [key, process.env[key]]));
  for (const key of envKeys) process.env[key] = '';
  const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } });
  let root;
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.tsx');
    const { AuthProvider } = await server.ssrLoadModule('/src/lib/useAuth.ts');
    const { createElement, act } = await import('react');
    const { createRoot } = await import('react-dom/client');
    const { MemoryRouter } = await import('react-router-dom');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(createElement(MemoryRouter, {
      initialEntries: ['/'], future: { v7_startTransition: true, v7_relativeSplatPath: true },
    }, createElement(AuthProvider, null, createElement(App)))));
    const link = (label) => [...document.querySelectorAll('a')].find((item) => item.textContent === label);
    assert.equal(link('Почати зараз')?.getAttribute('href'), '/app/scan');
    assert.equal(link('Спробувати безкоштовно')?.getAttribute('href'), '#waitlist');
    assert.equal(link('Застосунок')?.getAttribute('href'), '/app/scan');
    assert.equal(link('Увійти')?.getAttribute('href'), '/login');
    await act(async () => link('Почати зараз').click());
    assert.match(document.querySelector('h1').textContent, /Сфотографуй іграшку/);
    await act(async () => root.render(createElement(MemoryRouter, {
      key: 'account', initialEntries: ['/account'], future: { v7_startTransition: true, v7_relativeSplatPath: true },
    }, createElement(AuthProvider, null, createElement(App)))));
    assert.match(document.querySelector('h1').textContent, /Увійди, щоб бачити історію/);
    assert.equal(link('Увійти')?.getAttribute('href'), '/login?redirect=/account');
  } finally {
    if (root) {
      const { act } = await import('react');
      await act(async () => root.unmount());
    }
    await server.close();
    dom.window.close();
    for (const [key, value] of env) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test('для авторизованого користувача доступні кабінет і сканування', async () => {
  const server = await createServer({
    plugins: [{
      name: 'test-auth', enforce: 'pre',
      load(id) {
        if (id.replaceAll('\\', '/').endsWith('/src/lib/useAuth.ts')) {
          return 'export function useAuth() { return { user: { uid: "test" }, loading: false }; }';
        }
      },
    }],
    optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true },
  });
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.tsx');
    const { createElement } = await import('react');
    const { renderToString } = await import('react-dom/server');
    const { MemoryRouter } = await import('react-router-dom');
    const render = (path) => renderToString(createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)));
    const landing = render('/');
    assert.match(landing, /href="\/account"[^>]*>Мій кабінет/);
    assert.match(landing, /href="\/app\/scan"[^>]*>Почати зараз/);
    assert.match(render('/app/scan'), /Сфотографуй іграшку/);
  } finally {
    await server.close();
  }
});
