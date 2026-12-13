// Run with node scripts/check-seo.mjs after astro build.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const origin = "https://www.usmandevhub.top";
const read = (name) => readFileSync("dist/" + name, "utf8");
const sitemap = new Set(
  [...read("sitemap-0.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
);
const variants = new Map(),
  titles = new Set(),
  descriptions = new Set(),
  indexable = new Set();
const plain = (s) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&#39;", "'")
    .replaceAll("&quot;", '"')
    .replace(/\s+/g, " ")
    .trim();
let faqCount = 0;
for (const f of readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith("index.html"),
)) {
  const html = read(f);
  const url = origin + "/" + f.slice(0, -10);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canonical, url, f);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, f);
  const noindex = html.includes('name="robots" content="noindex');
  assert.equal(noindex, url.endsWith("/thank-you/"), f);
  if (noindex) continue;
  indexable.add(url);
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert(title && !titles.has(title), f);
  assert(description && !descriptions.has(description), f);
  titles.add(title);
  descriptions.add(description);
  const links = Object.fromEntries(
    [...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [
      m[1],
      m[2],
    ]),
  );
  assert(Object.values(links).includes(url), f);
  variants.set(url, links);
  for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"]*)"/g)) {
    const dest = new URL(href, origin);
    if (!dest.pathname.includes("."))
      assert(sitemap.has(origin + dest.pathname), f + " → " + href);
  }
  const body = plain(html.split("<main")[1].split("</main>")[0]);
  const nodes = [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ].flatMap(([, json]) => {
    const data = JSON.parse(json);
    return data["@graph"] || [data];
  });
  assert(nodes.length, f);
  const questions =
    nodes.find((item) => item["@type"] === "FAQPage")?.mainEntity || [];
  if (html.includes('id="faq"')) assert(questions.length, f);
  for (const item of questions) {
    assert(
      body.includes(item.name) && body.includes(item.acceptedAnswer.text),
      f + " " + item.name,
    );
    faqCount++;
  }
}
assert.deepEqual(indexable, sitemap);
for (const [url, links] of variants) {
  for (const target of Object.values(links))
    assert.deepEqual(variants.get(target), links, url + " alternate " + target);
}
console.log(
  "Verified",
  indexable.size,
  "canonical sitemap pages and",
  faqCount,
  "visible FAQ answers",
);
