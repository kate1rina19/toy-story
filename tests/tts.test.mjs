import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('озвучення перевіряє запит, передає MP3 та кешує за текстом і голосом', async () => {
  const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { host: '127.0.0.1', port: 0 } });
  const originalFetch = globalThis.fetch;
  try {
    await server.listen();
    const { ttsRequest } = await server.ssrLoadModule('/api/tts.ts');
    const request = (body) => new Request('http://localhost/api/tts', { method: 'POST', body: JSON.stringify(body) });
    assert.equal((await ttsRequest(new Request('http://localhost/api/tts'), 'key')).status, 405);
    for (const text of ['', '   ', 'а'.repeat(500)]) {
      assert.equal((await ttsRequest(request({ text }), 'key')).status, 400);
    }
    assert.equal((await ttsRequest(request({ text: 'Привіт' }), undefined)).status, 503);
    assert.equal((await ttsRequest(request({ text: 'Привіт', voice: 'unknown' }), 'key')).status, 400);

    let calls = 0;
    const bytes = Uint8Array.from([0xff, 0xfb, 0x00, 0x80]);
    globalThis.fetch = async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/audio/speech');
      const body = JSON.parse(options.body);
      assert.equal(body.response_format, 'mp3');
      calls++;
      return new Response(bytes, { headers: { 'Content-Type': 'audio/mpeg' } });
    };
    const first = await ttsRequest(request({ text: 'Привіт' }), 'key');
    assert.equal(first.headers.get('content-type'), 'audio/mpeg');
    assert.deepEqual(new Uint8Array(await first.arrayBuffer()), bytes);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const second = await ttsRequest(request({ text: 'Привіт' }), 'key');
    assert.deepEqual(new Uint8Array(await second.arrayBuffer()), bytes);
    assert.equal(calls, 1);
    await (await ttsRequest(request({ text: 'Привіт', voice: 'nova' }), 'key')).arrayBuffer();
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = originalFetch;
    await server.close();
  }
});

test('плеєр запускає звук після натискання та зупиняє його при переході', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/app/play' });
  const previous = new Map();
  const players = [];
  class TestAudio {
    currentTime = 0;
    plays = 0;
    pauses = 0;
    constructor() { players.push(this); }
    play() { this.plays++; return Promise.resolve(); }
    pause() { this.pauses++; }
    removeAttribute() {}
  }
  const globals = {
    window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement, Audio: TestAudio, IS_REACT_ACT_ENVIRONMENT: true,
    fetch: async () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'Content-Type': 'audio/mpeg' } }),
  };
  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true } });
  let root;
  try {
    const { default: StoryStep } = await server.ssrLoadModule('/src/components/player/StoryStep.tsx');
    const { createElement, act } = await import('react');
    const { createRoot } = await import('react-dom/client');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(createElement(StoryStep, { text: 'Ведмедик усміхнувся.', onNext() {} })));
    assert.equal(players.length, 0);
    await act(async () => document.querySelector('button').click());
    assert.equal(players[0].plays, 1);
    assert.match(document.body.textContent, /Зупинити/);
    await act(async () => root.render(null));
    assert.equal(players[0].pauses, 1);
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
