import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: {
        accept: "text/html",
        host: "thrifty-therese-gpt.example",
        "x-forwarded-host": "thrifty-therese-gpt.example",
        "x-forwarded-proto": "https",
      },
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

test("server-renders the finished Thrifty Therese_GPT game", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Thrifty Therese_GPT \| Big style\. Tiny receipt\.<\/title>/i);
  assert.match(html, /A Saturday salvage sprint/);
  assert.match(html, /Big style\./);
  assert.match(html, /Tiny receipt\./);
  assert.match(html, /Open the shop/);
  assert.match(html, /Champion of the second chance/);
  assert.match(html, /https:\/\/thrifty-therese-gpt\.example\/og\.png/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|Your site is taking shape/i);
});

test("ships the complete game loop and isolated _GPT identity", async () => {
  const [page, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /const BRIEFS: Brief\[\]/);
  assert.match(page, /const FINDS: Find\[\]/);
  assert.match(page, /scoreRound/);
  assert.match(page, /thrifty-therese-gpt-best/);
  assert.match(page, /Keyboard: M/);
  assert.match(page, /Thrifty Therese_GPT/);
  assert.match(layout, /Thrifty Therese_GPT/);
  assert.match(packageJson, /"name": "thrifty-therese-gpt"/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);

  await access(new URL("../public/og.png", import.meta.url));
  await assert.rejects(access(new URL("../app/_sites-preview", import.meta.url)));
});
