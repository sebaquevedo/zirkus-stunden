import { describe, expect, it } from "vitest";

// The project ships without `@types/node`, so the builtin is imported through a computed
// specifier: the test reads the real files from disk and TypeScript stays clean.
const nodeFsSpecifier: string = "node:fs";
const nodeFs = (await import(nodeFsSpecifier)) as {
  existsSync(path: URL): boolean;
  readFileSync(path: URL, encoding: "utf8"): string;
  statSync(path: URL): { size: number };
};

const PROJECT_ROOT = new URL("../../", import.meta.url);

function readProjectFile(relativePath: string): string {
  return nodeFs.readFileSync(new URL(relativePath, PROJECT_ROOT), "utf8");
}

interface ManifestIcon {
  src: string;
  sizes: string;
  purpose?: string;
}

interface WebManifest {
  name?: string;
  short_name?: string;
  description?: string;
  start_url?: string;
  scope?: string;
  display?: string;
  orientation?: string;
  background_color?: string;
  theme_color?: string;
  lang?: string;
  icons?: ManifestIcon[];
}

const manifest = JSON.parse(readProjectFile("public/manifest.webmanifest")) as WebManifest;
const icons = manifest.icons ?? [];

describe("public/manifest.webmanifest", () => {
  it("parses as JSON and declares the required keys", () => {
    expect(typeof manifest).toBe("object");
    expect(manifest.name).toBe("Zirkus-Stunden");
    expect(manifest.short_name).toBe("Zirkus");
    expect(manifest.start_url).toBe("/app");
    expect(manifest.display).toBe("standalone");
    expect(Array.isArray(manifest.icons)).toBe(true);
  });

  it("targets the app shell with the device colours and language", () => {
    expect(manifest.scope).toBe("/");
    expect(manifest.orientation).toBe("portrait");
    expect(manifest.background_color).toBe("#f7f4ee");
    expect(manifest.theme_color).toBe("#f7f4ee");
    expect(manifest.lang).toBe("es");
  });

  it("declares the 192, 512 and maskable 512 icons", () => {
    expect(icons.map((icon) => ({ src: icon.src, sizes: icon.sizes, purpose: icon.purpose }))).toEqual([
      { src: "/icon-192.png", sizes: "192x192", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", purpose: "any" },
      { src: "/icon-512-maskable.png", sizes: "512x512", purpose: "maskable" },
    ]);
  });

  it("points every icon at an existing non-empty file in public/", () => {
    for (const icon of icons) {
      expect(icon.src.startsWith("/"), `${icon.src} must be an absolute path`).toBe(true);
      const iconFile = new URL(`public${icon.src}`, PROJECT_ROOT);
      expect(nodeFs.existsSync(iconFile), `${icon.src} must exist in public/`).toBe(true);
      expect(nodeFs.statSync(iconFile).size, `${icon.src} must not be empty`).toBeGreaterThan(0);
    }
  });
});

describe("index.html", () => {
  const html = readProjectFile("index.html");

  it("links the manifest, the apple-touch icon and the 192 icon", () => {
    expect(html).toMatch(/<link[^>]*rel="manifest"[^>]*href="\/manifest\.webmanifest"/);
    expect(html).toMatch(/<link[^>]*rel="apple-touch-icon"[^>]*href="\/apple-touch-icon\.png"/);
    expect(html).toMatch(/<link[^>]*rel="icon"[^>]*href="\/icon-192\.png"/);
  });

  it("declares the light and dark theme colours", () => {
    const themeColor = (scheme: string) =>
      new RegExp(
        `<meta[^>]*name="theme-color"[^>]*media="\\(prefers-color-scheme: ${scheme}\\)"[^>]*content="(#[0-9a-f]{6})"`,
      ).exec(html)?.[1];

    expect(themeColor("light")).toBe("#f7f4ee");
    expect(themeColor("dark")).toBe("#0f1312");
  });

  it("declares the Apple standalone tags", () => {
    expect(html).toMatch(/<meta[^>]*name="apple-mobile-web-app-capable"[^>]*content="yes"/);
    expect(html).toMatch(/<meta[^>]*name="apple-mobile-web-app-status-bar-style"[^>]*content="[^"]+"/);
    expect(html).toMatch(/<meta[^>]*name="apple-mobile-web-app-title"[^>]*content="Zirkus"/);
  });
});

describe("public/_redirects", () => {
  it("serves the SPA shell for any path so a deep link to /app works", () => {
    const redirects = readProjectFile("public/_redirects");
    const fallback = redirects
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line.includes("/index.html"));

    expect(fallback).toBeDefined();
    expect(fallback).toMatch(/^\/\*\s+\/index\.html\s+200$/);
  });
});
