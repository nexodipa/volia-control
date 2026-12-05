import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../atlas-aparte/public/service-worker.js", import.meta.url), "utf8");
const origin = "https://atlas.example.test";

function simulate({ status, offline = false }) {
  let onFetch;
  const network = new Response("red", { status });
  const writes = [];
  const saved = new Map([
    [origin + "/", "portada guardada"],
    [origin + "/data/hecam-catalogo.json", "catálogo guardado"],
  ]);
  runInNewContext(script, {
    self: {
      location: { origin }, ATLAS_PRECACHE: { release: "test", files: [] },
      addEventListener(type, fn) { if (type === "fetch") onFetch = fn; },
    },
    importScripts() {},
    URL, Response,
    fetch: async () => {
      if (offline) throw new TypeError("sin conexión");
      return network;
    },
    caches: { open: async () => ({
      match: async (key) => {
        const body = saved.get(typeof key === "string" ? new URL(key, origin).href : key.url);
        return body && new Response(body);
      },
      put: async (req) => { writes.push(req.url); },
    }) },
  });
  return {
    network, writes,
    fetch(path, mode = "cors") {
      let result;
      onFetch({ request: { url: origin + path, method: "GET", mode }, respondWith(promise) { result = promise; } });
      return result;
    },
  };
}

for (const status of [500, 503]) {
  test(`un HTTP ${status} devuelve la portada y el catálogo guardados sin reemplazarlos`, async () => {
    const app = simulate({ status });
    assert.equal(await (await app.fetch("/", "navigate")).text(), "portada guardada");
    assert.equal(await (await app.fetch("/data/hecam-catalogo.json")).text(), "catálogo guardado");
    assert.deepEqual(app.writes, []);
  });
}

test("un 503 sin copia exacta permanece 503, incluso al abrir otra página", async () => {
  const app = simulate({ status: 503 });
  assert.equal(await app.fetch("/otra-pagina", "navigate"), app.network);
});

test("preserva el 404 y no lo enmascara con una copia guardada", async () => {
  const app = simulate({ status: 404 });
  assert.equal(await app.fetch("/data/hecam-catalogo.json"), app.network);
  assert.deepEqual(app.writes, []);
});

test("sirve y guarda la respuesta 200 de la red; sin red carga lo guardado", async () => {
  const app = simulate({ status: 200 });
  assert.equal(await app.fetch("/data/hecam-catalogo.json"), app.network);
  assert.deepEqual(app.writes, [origin + "/data/hecam-catalogo.json"]);
  const offline = simulate({ status: 200, offline: true });
  assert.equal(await (await offline.fetch("/", "navigate")).text(), "portada guardada");
  assert.equal(await (await offline.fetch("/data/hecam-catalogo.json")).text(), "catálogo guardado");
});
