import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const QUOTE = "/business-internet-quote";

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(join(root, dir))) {
    const rel = join(dir, name);
    if (statSync(join(root, rel)).isDirectory()) out.push(...htmlFiles(rel));
    else if (name.endsWith(".html")) out.push(rel);
  }
  return out;
}

function region(html, start, end) {
  const i = html.indexOf(start);
  if (i < 0) return null;
  const j = html.indexOf(end, i);
  return j < 0 ? null : html.slice(i, j);
}

const linksTo = (fragment, href) =>
  fragment !== null && new RegExp('<a\\b[^>]*href="' + href.replace(/\//g, "\\/") + '"').test(fragment);

const allPages = () => [...htmlFiles("static-site"), ...htmlFiles("seo/landers")];

test("every page with the shared header links to the quote page from desktop and mobile nav", () => {
  const pages = allPages().filter((f) => read(f).includes('<div id="ps-desktop-nav" class='));
  assert.ok(pages.length >= 30, "expected the shared header on most pages, found " + pages.length);
  for (const f of pages) {
    const html = read(f);
    assert.ok(linksTo(region(html, 'id="ps-desktop-nav"', "</div>"), QUOTE), f + ": desktop nav");
    assert.ok(linksTo(region(html, 'id="ps-mobile-nav"', "</div>"), QUOTE), f + ": mobile nav");
  }
});

test("every page with the shared footer links to the quote page from the footer", () => {
  const pages = allPages().filter((f) => read(f).includes('<footer class="border-t border-zinc-800 py-8">'));
  assert.ok(pages.length >= 30, "expected the shared footer on most pages, found " + pages.length);
  for (const f of pages) {
    assert.ok(linksTo(region(read(f), '<footer class="border-t border-zinc-800 py-8">', "</footer>"), QUOTE), f + ": footer");
  }
});

test("homepage body links to the quote page", () => {
  assert.ok(linksTo(region(read("static-site/index.html"), "<main", "</main>"), QUOTE));
});

test("/telecom body links to the quote page", () => {
  assert.ok(linksTo(region(read("static-site/telecom.html"), "<main", "</main>"), QUOTE));
});

test("/business-internet-quote makes no uptime, guaranteed-speed, or turnaround-time claim", () => {
  const html = read("static-site/rebuild/business-internet-quote.html");
  const text = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ");
  const meta = [...html.matchAll(/<title>([^<]*)<\/title>|<meta[^>]*content="([^"]*)"/gi)]
    .map((m) => m[1] ?? m[2] ?? "")
    .join(" ");
  for (const source of [text, meta]) {
    assert.doesNotMatch(source, /uptime/i);
    assert.doesNotMatch(source, /99(\.\d+)?\s*%/);
    assert.doesNotMatch(source, /guarantee/i);
    assert.doesNotMatch(source, /\b\d+\s*(minutes?|mins?|hours?)\b/i);
    assert.doesNotMatch(source, /\b\d+(\.\d+)?\s*(mbps|gbps|gig)\b/i);
    assert.doesNotMatch(source, /\b(fastest|high-speed)\b/i);
  }
});
