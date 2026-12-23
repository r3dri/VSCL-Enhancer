// Runs the Manta Go replay parser in a dedicated Web Worker.
// The wasm bundle is shipped inside the extension and never fetched as remote code.
'use strict';

let runtimeReady = null;
let goRuntime = null;
let goInstance = null;

async function initRuntime() {
  importScripts('dota-wasm-exec.js');
  const response = await fetch('dota-wasm/fvdota.wasm.gz');
  if (!response.ok || !response.body) throw new Error(`Не удалось загрузить wasm-парсер (HTTP ${response.status})`);
  const bytes = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  goRuntime = new Go();
  const result = await WebAssembly.instantiate(bytes, goRuntime.importObject);
  goInstance = result.instance;
  // main() registers fvParseReplay and blocks on select{}. run() resolves only on exit.
  goRuntime.run(goInstance).catch((error) => console.error('[dota-replay-worker] Go runtime stopped', error));
  for (let i = 0; i < 400; i++) {
    if (typeof self.fvParseReplay === 'function') return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error('wasm-парсер не зарегистрировал функцию разбора');
}

self.onmessage = async (event) => {
  const message = event.data;
  if (!message || message.type !== 'parse') return;
  try {
    self.postMessage({ type: 'stage', message: 'Распаковываем и разбираем .dem…' });
    if (!runtimeReady) runtimeReady = initRuntime().catch((error) => { runtimeReady = null; throw error; });
    await runtimeReady;
    const input = new Uint8Array(message.buffer);
    const result = self.fvParseReplay(input, Number(message.duration) || 0);
    if (!(result instanceof Uint8Array)) {
      throw new Error((result && result.message) || String(result));
    }
    // Copy out of wasm memory: subarray can reference a larger Go heap buffer.
    const out = result.slice().buffer;
    self.postMessage({ type: 'done', buffer: out }, [out]);
  } catch (error) {
    runtimeReady = null;
    self.postMessage({ type: 'error', message: (error && error.message) || String(error) });
  }
};
