import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('гість зберігає казку після входу та бачить її в кабінеті', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/app/play' });
  const records = [];
  const auth = {
    user: null, loading: false,
    async signInWithGoogle() { auth.user = { uid: 'parent', email: 'parent@example.com' }; },
    async signOut() { auth.user = null; },
  };
  const globals = {
    window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    sessionStorage: dom.window.sessionStorage, HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true, __testAuth: auth, __testRecords: records,
  };
  const previous = new Map();
  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  const server = await createServer({
    plugins: [{
      name: 'test-firebase', enforce: 'pre',
      resolveId(id) { if (id === 'virtual:test-firestore') return '\0test-firestore'; },
      load(id) {
        if (id.replaceAll('\\', '/').endsWith('/src/lib/useAuth.ts')) return 'export function useAuth() { return globalThis.__testAuth; }';
        if (id === '\0test-firestore') return `
          export const doc = (_db, ...path) => path;
          export const collection = (...path) => path;
          export const serverTimestamp = () => new Timestamp();
          export class Timestamp { toDate() { return new Date('2026-01-01'); } }
          export const setDoc = async (path, data) => { globalThis.__testRecords.push({ path, data }); };
          export const query = (...args) => args;
          export const orderBy = () => null;
          export const limit = () => null;
          export const getDocs = async () => ({ docs: globalThis.__testRecords.map(({ path, data }) => ({ id: path.at(-1), data: () => data })) });
        `;
      },
      transform(code, id) {
        if (/\/(?:playSession\.ts|Account\.tsx)$/.test(id.replaceAll('\\', '/'))) {
          return code.replaceAll("'firebase/firestore'", "'virtual:test-firestore'");
        }
      },
    }],
    optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false },
  });
  let root;
  try {
    const scenario = { title: 'Зірка', toy: 'Ведмедик', steps: [{ id: 's1', type: 'story', text: 'Зірка сяє.' }], ending: { text: 'Кінець.' } };
    sessionStorage.setItem('scenario', JSON.stringify(scenario));
    sessionStorage.setItem('scenarioSettings', JSON.stringify({ mode: 'audio', theme: 'Космос', age: 6 }));
    const { default: App } = await server.ssrLoadModule('/src/App.tsx');
    const { createElement, act } = await import('react');
    const { createRoot } = await import('react-dom/client');
    const { MemoryRouter } = await import('react-router-dom');
    root = createRoot(document.getElementById('root'));
    const render = (path) => createElement(MemoryRouter, { key: path, initialEntries: [path], future: { v7_startTransition: true, v7_relativeSplatPath: true } }, createElement(App));
    const click = async (label) => {
      const button = [...document.querySelectorAll('button')].find((item) => item.textContent.includes(label));
      assert.ok(button, label);
      await act(async () => button.click());
    };
    await act(async () => root.render(render('/app/play')));
    await click('Далі');
    assert.match(document.body.textContent, /Хочеш зберегти цю казку/);
    assert.equal(records.length, 0);
    await click('Увійти');
    assert.ok(sessionStorage.getItem('pendingSession'));
    await click('Увійти через Google');
    assert.equal(records.length, 1, document.body.textContent);
    assert.deepEqual(records[0].path.slice(0, 3), ['users', 'parent', 'sessions']);
    assert.equal(records[0].data.scenario.title, 'Зірка');
    assert.equal(sessionStorage.getItem('pendingSession'), null);
    await act(async () => root.render(render('/account')));
    assert.match(document.body.textContent, /parent@example.com/);
    assert.match(document.body.textContent, /Зірка/);
  } finally {
    if (root) {
      const { act } = await import('react');
      await act(async () => root.unmount());
    }
    await server.close();
    dom.window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
