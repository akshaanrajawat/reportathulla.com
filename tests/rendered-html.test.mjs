import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html", host: "reportathulla.com" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Report A Thulla product shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Report A Thulla/i);
  assert.match(html, /REPORT A THULLA/);
  assert.match(html, /LIVE POLICE ACTIVITY/);
  assert.match(html, /LIVE FEED/);
  assert.match(html, /Community reports/);
  assert.match(html, /Demo data/);
  assert.doesNotMatch(html, /codex-preview/);
  assert.doesNotMatch(html, /Your site is taking shape/);
});

test("ships product metadata and removes starter-only dependencies", async () => {
  const [layout, page, manifest, packageJson, liveMap, authRoute, mapsRoute] =
    await Promise.all([
      readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
      readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
      readFile(new URL("../app/manifest.ts", import.meta.url), "utf8"),
      readFile(new URL("../package.json", import.meta.url), "utf8"),
      readFile(
        new URL("../app/components/LiveGoogleMap.tsx", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../app/api/me/route.ts", import.meta.url), "utf8"),
      readFile(
        new URL("../app/api/maps-config/route.ts", import.meta.url),
        "utf8",
      ),
    ]);

  assert.match(layout, /Report A Thulla/);
  assert.match(layout, /og\.png/);
  assert.match(page, /REPORT A THULLA/);
  assert.match(page, /serviceWorker\.register/);
  assert.match(page, /signin-with-chatgpt/);
  assert.match(page, /LiveGoogleMap/);
  assert.match(liveMap, /navigator\.geolocation\.watchPosition/);
  assert.match(liveMap, /maps\.googleapis\.com\/maps\/api\/js/);
  assert.match(authRoute, /getChatGPTUser/);
  assert.match(mapsRoute, /GOOGLE_MAPS_BROWSER_KEY/);
  assert.match(manifest, /standalone/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  await assert.rejects(access(new URL("app/_sites-preview", projectRoot)));
  await access(new URL("public/og.png", projectRoot));
  await access(new URL("public/sw.js", projectRoot));
});
