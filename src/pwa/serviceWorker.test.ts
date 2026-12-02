import { describe, expect, it } from "vitest";
import { buildServiceWorker } from "./serviceWorker";

const ORIGIN = "https://zirkus-stunden.pages.dev";
const CACHE_NAME = "zirkus-stunden-0123abcd";
const FILES = ["./", "./index.html", "/assets/index-0123abcd.js", "/assets/index-0123abcd.css"];

function absolute(path: string): string {
  return new URL(path, ORIGIN).href;
}

interface WorkerResponse {
  ok: boolean;
  body: string;
  clone(): WorkerResponse;
}

function fakeResponse(body: string): WorkerResponse {
  const stored: WorkerResponse = { ok: true, body, clone: () => stored };
  return stored;
}

interface FakeRequest {
  method: string;
  url: string;
  mode?: "navigate" | "same-origin";
}

/** The Cache API stores absolute URLs: `cache.add("/x")` is matched by `https://host/x`. */
function cacheKey(value: string | FakeRequest): string {
  return typeof value === "string" ? absolute(value) : value.url;
}

interface Harness {
  calls: { skipWaiting: number; claim: number };
  network: string[];
  cacheNames(): string[];
  cachedKeys(cacheName: string): string[];
  seedCache(cacheName: string): void;
  setOnline(online: boolean): void;
  dispatch(type: string, request?: FakeRequest): Promise<WorkerResponse | undefined>;
}

/**
 * Runs the generated source against a fake service-worker scope: the closest check to a real
 * browser without starting one. Only the globals the worker uses are provided.
 */
function startWorker(source: string, options: { failAdd?: string[] } = {}): Harness {
  const failAdd = new Set(options.failAdd ?? []);
  const stores = new Map<string, Map<string, WorkerResponse>>();
  const calls = { skipWaiting: 0, claim: 0 };
  const network: string[] = [];
  const listeners = new Map<string, (event: never) => void>();
  let online = true;

  function entriesOf(name: string): Map<string, WorkerResponse> {
    const existing = stores.get(name);
    if (existing) return existing;
    const created = new Map<string, WorkerResponse>();
    stores.set(name, created);
    return created;
  }

  const caches = {
    async open(name: string) {
      const entries = entriesOf(name);
      return {
        async add(file: string) {
          if (failAdd.has(file)) throw new Error("cannot cache " + file);
          entries.set(cacheKey(file), fakeResponse("cached:" + file));
        },
        async put(request: string | FakeRequest, stored: WorkerResponse) {
          entries.set(cacheKey(request), stored);
        },
        async match(value: string | FakeRequest) {
          return entries.get(cacheKey(value));
        },
      };
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name: string) {
      return stores.delete(name);
    },
  };

  async function fetchStub(request: string | FakeRequest): Promise<WorkerResponse> {
    const url = cacheKey(request);
    if (!online) throw new Error("offline");
    network.push(url);
    return fakeResponse("network:" + url);
  }

  const selfRef = {
    location: { origin: ORIGIN },
    addEventListener(type: string, handler: (event: never) => void) {
      listeners.set(type, handler);
    },
    skipWaiting() {
      calls.skipWaiting += 1;
    },
    clients: {
      claim() {
        calls.claim += 1;
      },
    },
  };

  new Function("self", "caches", "fetch", source)(selfRef, caches, fetchStub);

  return {
    calls,
    network,
    cacheNames: () => [...stores.keys()],
    cachedKeys: (name) => [...entriesOf(name).keys()].sort(),
    seedCache: (name) => {
      entriesOf(name);
    },
    setOnline: (value) => {
      online = value;
    },
    async dispatch(type, request) {
      const handler = listeners.get(type);
      if (!handler) throw new Error("the worker has no " + type + " handler");

      const pending: Promise<unknown>[] = [];
      let responded: Promise<WorkerResponse> | undefined;
      handler({
        request,
        waitUntil(promise: Promise<unknown>) {
          pending.push(promise);
        },
        respondWith(promise: Promise<WorkerResponse>) {
          responded = promise;
        },
      } as never);

      await Promise.all(pending);
      return responded ? await responded : undefined;
    },
  };
}

describe("buildServiceWorker", () => {
  it("precaches every passed file under the given cache name", () => {
    const source = buildServiceWorker(FILES, CACHE_NAME);

    expect(source).toContain(CACHE_NAME);
    for (const file of FILES) {
      expect(source).toContain(JSON.stringify(file));
    }
  });

  it("registers the install, activate and fetch handlers", () => {
    const source = buildServiceWorker(FILES, CACHE_NAME);

    expect(source).toContain('addEventListener("install"');
    expect(source).toContain('addEventListener("activate"');
    expect(source).toContain('addEventListener("fetch"');
    // install: cache the shell and take over straight away without waiting for a reload.
    expect(source).toContain("caches.open(CACHE_NAME)");
    expect(source).toContain("cache.add(");
    expect(source).toContain("self.skipWaiting()");
    // activate: drop the caches of older builds and claim the open clients.
    expect(source).toContain("caches.keys()");
    expect(source).toContain("caches.delete(");
    expect(source).toContain("self.clients.claim()");
  });

  it("is standalone script without external origins or imports", () => {
    const source = buildServiceWorker(FILES, CACHE_NAME);

    expect(source).not.toMatch(/https?:\/\//);
    expect(source).not.toContain("importScripts");
    expect(source).not.toMatch(/^\s*import\s/m);
    // TypeScript-only syntax would break the browser as soon as it parses sw.js.
    expect(source).not.toMatch(/:\s*(string|number|boolean|void|Response)\b/);
    expect(source).not.toMatch(/\binterface\s+\w+/);
    expect(() => new Function(source)).not.toThrow();
  });

  it("keeps the index.html fallback even when it is not in the precache list", () => {
    const source = buildServiceWorker(["./", "/assets/index-0123abcd.js"], CACHE_NAME);

    expect(source).toContain('"./index.html"');
    expect(source).toContain('request.mode === "navigate"');
  });

  it("is pure: different file lists change only the file list", () => {
    const otherFiles = ["./", "./index.html", "/assets/index-9999ffff.js"];

    const source = buildServiceWorker(FILES, CACHE_NAME);
    const otherSource = buildServiceWorker(otherFiles, CACHE_NAME);
    const renamedSource = buildServiceWorker(FILES, "zirkus-stunden-ffff9999");

    expect(source).not.toBe(otherSource);
    expect(source.replace(JSON.stringify(FILES), JSON.stringify(otherFiles))).toBe(otherSource);
    expect(buildServiceWorker(FILES, CACHE_NAME)).toBe(source);
    expect(source).not.toMatch(/Date\.now|new Date|Math\.random/);
    expect(renamedSource).not.toBe(source);
    expect(renamedSource).toContain("zirkus-stunden-ffff9999");
  });
});

describe("generated service worker", () => {
  it("caches the shell on install and survives a file that cannot be cached", async () => {
    const files = ["./", "./index.html", "/assets/broken-0000.js"];
    const worker = startWorker(buildServiceWorker(files, "zirkus-stunden-install"), {
      failAdd: ["/assets/broken-0000.js"],
    });

    await worker.dispatch("install");

    expect(worker.calls.skipWaiting).toBe(1);
    expect(worker.cachedKeys("zirkus-stunden-install")).toEqual([absolute("./"), absolute("./index.html")]);
  });

  it("deletes the caches of previous builds and claims the open clients", async () => {
    const cacheName = "zirkus-stunden-new";
    const worker = startWorker(buildServiceWorker(["./", "./index.html"], cacheName));
    worker.seedCache("zirkus-stunden-old");
    await worker.dispatch("install");

    await worker.dispatch("activate");

    expect(worker.calls.claim).toBe(1);
    expect(worker.cacheNames()).toEqual([cacheName]);
    expect(worker.cachedKeys(cacheName)).toEqual([absolute("./"), absolute("./index.html")]);
  });

  it("serves a deep link over the network and falls back to the cached shell offline", async () => {
    const cacheName = "zirkus-stunden-nav";
    const worker = startWorker(buildServiceWorker(["./", "./index.html"], cacheName));
    await worker.dispatch("install");

    const online = await worker.dispatch("fetch", { method: "GET", url: absolute("/app"), mode: "navigate" });
    expect(online?.body).toBe("network:" + absolute("/app"));
    expect(worker.cachedKeys(cacheName)).toContain(absolute("/app"));

    worker.setOnline(false);
    const offline = await worker.dispatch("fetch", { method: "GET", url: absolute("/ajustes"), mode: "navigate" });
    expect(offline?.body).toBe("cached:./index.html");
  });

  it("leaves non-GET and cross-origin requests to the browser", async () => {
    const worker = startWorker(buildServiceWorker(["./", "./index.html"], CACHE_NAME));
    await worker.dispatch("install");

    expect(await worker.dispatch("fetch", { method: "POST", url: absolute("/api"), mode: "same-origin" })).toBeUndefined();
    expect(
      await worker.dispatch("fetch", { method: "GET", url: "https://example.com/app", mode: "navigate" }),
    ).toBeUndefined();
    expect(worker.network).toEqual([]);
  });

  it("serves hashed assets cache-first and stores what it fetches", async () => {
    const cacheName = "zirkus-stunden-assets";
    const asset = "/assets/index-0123abcd.js";
    const worker = startWorker(buildServiceWorker(["./", "./index.html", asset], cacheName));
    await worker.dispatch("install");

    const precached = await worker.dispatch("fetch", { method: "GET", url: absolute(asset), mode: "same-origin" });
    expect(precached?.body).toBe("cached:" + asset);
    expect(worker.network).toEqual([]);

    const lateUrl = absolute("/manifest.webmanifest");
    const late = await worker.dispatch("fetch", { method: "GET", url: lateUrl, mode: "same-origin" });
    expect(late?.body).toBe("network:" + lateUrl);
    expect(worker.cachedKeys(cacheName)).toContain(lateUrl);
  });
});
