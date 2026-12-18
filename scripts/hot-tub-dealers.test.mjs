import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const htmlPath = join(root, "static-site/hot-tub-dealers.html");
const html = readFileSync(htmlPath, "utf8");
const routerSrc = readFileSync(join(root, "static-site/static-site-router.ts"), "utf8");
const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));

test("route, hero images, and 301 .html redirect are wired across router and vercel.json", () => {
  assert.ok(existsSync(join(root, "static-site/images/hot-tub-dealers-hero.webp")), "hero webp exists");
  assert.ok(existsSync(join(root, "static-site/images/hot-tub-dealers-hero.jpg")), "hero jpg exists");

  assert.match(routerSrc, /staticSiteRouter\.get\("\/hot-tub-dealers"/);
  assert.match(routerSrc, /staticSiteRouter\.get\("\/hot-tub-dealers\.html",\s*redirectClean\("\/hot-tub-dealers"\)/);
  assert.match(routerSrc, /staticSiteRouter\.get\("\/images\/hot-tub-dealers-hero\.webp"/);
  assert.match(routerSrc, /staticSiteRouter\.get\("\/images\/hot-tub-dealers-hero\.jpg"/);

  assert.ok(
    vercel.rewrites.some((r) => r.source === "/hot-tub-dealers" && r.destination === "/static-site/hot-tub-dealers.html"),
    "vercel rewrite serves /hot-tub-dealers"
  );
  assert.ok(
    vercel.redirects.some((r) => r.source === "/hot-tub-dealers.html" && r.destination === "/hot-tub-dealers" && r.statusCode === 301),
    "vercel redirects /hot-tub-dealers.html -> /hot-tub-dealers"
  );
});

test("booking flow wires both Formspree/lead.js UTM capture and direct Calendly link", () => {
  assert.match(html, /action="https:\/\/formspree\.io\/f\/mgobgrlr"/);
  assert.match(html, /data-ps-lead="ajax"/);
  assert.match(html, /data-ps-form-id="hot-tub-dealers"/);
  assert.match(html, /<script type="module" src="\/lead\.js"><\/script>/);

  for (const field of [
    "form_id",
    "page",
    "town",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "gclid",
    "fbclid",
    "landing_page",
    "referrer",
  ]) {
    assert.match(html, new RegExp(`<input[^>]*name="${field}"`), `missing hidden field ${field}`);
  }

  const calendlyMatches = html.match(/https:\/\/calendly\.com\/hello-peaksignal\/30min/g) || [];
  assert.ok(calendlyMatches.length >= 2, "page exposes direct Calendly booking link in hero and booking section");
});

test("page includes approved proof stats, 3-tier pricing, demo phone, and reduced-motion steam", () => {
  assert.match(html, /\+633%/);
  assert.match(html, /\+272%/);
  assert.match(html, /August 2026 vs\. July 2026/);
  assert.match(html, /Google Business Profile performance report/);
  assert.match(html, /a hot tub retailer we've worked with/);
  assert.match(html, /\(970\) 660-5088/);
  assert.match(html, /tel:\+19706605088/);

  for (const price of ["$2,500", "$1,000", "$5,000", "$2,000", "$10,000"]) {
    assert.ok(html.includes(price), `missing approved tier price ${price}`);
  }

  assert.match(html, /@keyframes spa-steam-rise/);
  assert.match(html, /@media \(prefers-reduced-motion: reduce\)/);
});

test("strict copy guardrails: unnamed client and zero banned terms", () => {
  const banned = [
    /Colorado Hot Tub/i,
    /\bCHT\b/,
    /\bPax8\b/i,
    /\bloc8\b/i,
    /\bLocate\b/i,
    /\bCableFinder\b/i,
    /\bAvant\b/i,
    /\bInnovative\b/i,
    /owner-run/i,
    /free assessment/i,
    /\bcertified\b/i,
    /\bBrian\b/i,
    /Grok Bot/i,
    /businesses in Evergreen and across Colorado/i,
  ];
  for (const rx of banned) {
    assert.doesNotMatch(html, rx, `forbidden copy matched: ${rx}`);
  }
});
