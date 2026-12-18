import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "static-site/coworking.html"), "utf8");
const router = readFileSync(join(root, "static-site/static-site-router.ts"), "utf8");
const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));

test("/coworking route and image routes are wired in Express router and vercel.json", () => {
  assert.match(router, /staticSiteRouter\.get\("\/coworking",/);
  assert.match(router, /staticSiteRouter\.get\("\/coworking\.html",\s*redirectClean\("\/coworking"\)\)/);
  assert.match(router, /staticSiteRouter\.get\("\/images\/coworking\/:file",/);

  assert.ok(
    vercel.rewrites.some((r) => r.source === "/coworking" && r.destination === "/static-site/coworking.html"),
    "vercel.json rewrites /coworking to /static-site/coworking.html"
  );
  assert.ok(
    vercel.redirects.some((r) => r.source === "/coworking.html" && r.destination === "/coworking" && r.statusCode === 301),
    "vercel.json 301 redirects /coworking.html to /coworking"
  );
});

test("/coworking highlights required operator integrations, 3-tier packages, and core message", () => {
  assert.match(html, /Grow your revenue\. Gain efficiencies\. Increase traffic, bookings, and tours\./);
  for (const integration of ["Proximity", "Cobot", "Nexudus", "Hardware Access Controls"]) {
    assert.ok(html.includes(integration), `missing required integration: ${integration}`);
  }
  for (const tier of ["Coworking Starter", "Coworking Operations", "Multi-Location"]) {
    assert.ok(html.includes(tier), `missing package tier: ${tier}`);
  }
  for (const price of ["$2,500", "$1,000", "$5,000", "$2,000", "$10,000"]) {
    assert.ok(html.includes(price), `missing package price: ${price}`);
  }
});

test("/coworking includes both the on-page UTM lead form (lead.js + Formspree) and direct Calendly link", () => {
  assert.match(html, /<form[^>]*id="ps-lead-coworking"[^>]*class="ps-lead-form"[^>]*action="https:\/\/formspree\.io\/f\/mgobgrlr"[^>]*method="POST"[^>]*data-ps-lead="ajax"[^>]*data-ps-form-id="coworking"/);
  assert.match(html, /<script type="module" src="\/lead\.js"><\/script>/);

  for (const hiddenField of [
    "form_id",
    "page",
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
    const re = new RegExp(`<input[^>]*type="hidden"[^>]*name="${hiddenField}"`);
    assert.match(html, re, `missing hidden attribution field: ${hiddenField}`);
  }

  const calendlyMatches = html.match(/href="https:\/\/calendly\.com\/hello-peaksignal\/30min"/g) || [];
  assert.ok(calendlyMatches.length >= 2, `expected direct Calendly booking links, found ${calendlyMatches.length}`);
});

test("/coworking enforces copy guardrails and cross-industry proof disclaimer", () => {
  const banned = [
    /\bPax8\b/i,
    /\bloc8\b/i,
    /\bLocate\b/i,
    /\bCableFinder\b/i,
    /\bAvant\b/i,
    /\bInnovative\b/i,
    /Colorado Hot Tub/i,
    /owner[\s-]+run/i,
    /free\s+assessment/i,
    /\bcertified\b/i,
    /\bpartnership\b/i,
    /Grok Bot/i,
    /AI receptionist/i,
    /\bBrian\b/i,
  ];
  for (const re of banned) {
    assert.doesNotMatch(html, re, `forbidden string matched: ${re}`);
  }

  assert.match(html, /\+633%/);
  assert.match(html, /\+272%/);
  assert.match(html, /Colorado business in another industry/i);
  assert.match(html, /Results vary by business\./);
});
