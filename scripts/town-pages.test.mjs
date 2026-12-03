import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FORM = "https://formspree.io/f/mgobgrlr";
const towns = ["idaho-springs", "silverthorne", "glenwood-springs", "rifle", "grand-junction", "delta"];

function page(name) {
  return readFileSync(join(root, "seo/landers", `ai-automation-${name}-colorado.html`), "utf8");
}

test("committed town pages match the shared town template and data", () => {
  const res = spawnSync(process.execPath, [join(root, "scripts/town-pages/build.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr + res.stdout);
});

test("town lead forms post to the known Formspree endpoint with a honeypot and hidden town fields", () => {
  for (const key of towns) {
    const html = page(key);
    assert.match(html, new RegExp(`<form id="town-lead-form" action="${FORM}" method="POST"`));
    assert.match(html, /name="_gotcha"/);
    assert.match(html, new RegExp(`name="town" value="[^"]+"`));
    assert.match(html, new RegExp(`name="page" value="/ai-automation-${key}-colorado"`));
    assert.match(html, /name="source" value="town-page"/);
    assert.doesNotMatch(html, /name="email"[^>]*required/);
    assert.doesNotMatch(html, /name="phone"[^>]*required/);
    assert.match(html, /Email or phone — at least one/);
  }
});

test("town page analytics events carry a town param and do not fire LinkedIn conversions", () => {
  for (const key of towns) {
    const html = page(key);
    assert.match(html, new RegExp(`track\\("book_setup_call_click", \\{ town: town \\}`));
    assert.match(html, /track\("phone_click", \{ town: town \}/);
    assert.match(html, /track\("email_click", \{ town: town \}/);
    assert.match(html, /track\("generate_lead", \{ town: town \}/);
    assert.match(html, new RegExp(`var town = "${key}"`));
    assert.match(html, /typeof gtag === "function"/);
    assert.doesNotMatch(html, /lintrk\("track"/);
    assert.equal((html.match(/gtag\/js\?id=G-KKCMQKGMM3/g) || []).length, 1);
    assert.equal((html.match(/_linkedin_partner_id = "10477556"/g) || []).length, 1);
    assert.equal((html.match(/beacon\.min\.js/g) || []).length, 1);
  }
});

test("town and homepage JSON-LD include makesOffer, contactPoint and potentialAction and parse", () => {
  const files = [
    ...towns.map((k) => join(root, "seo/landers", `ai-automation-${k}-colorado.html`)),
    join(root, "static-site/index.html"),
    join(root, "static-site/grok.html"),
  ];
  for (const file of files) {
    const html = readFileSync(file, "utf8");
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const biz = blocks.find((b) => {
      const t = b["@type"];
      return t === "ProfessionalService" || (Array.isArray(t) && t.includes("ProfessionalService"));
    });
    assert.ok(biz, `${file} missing ProfessionalService`);
    assert.equal(biz.contactPoint?.["@type"], "ContactPoint");
    assert.equal(biz.makesOffer?.["@type"], "Offer");
    assert.equal(biz.makesOffer?.itemOffered?.["@type"], "Service");
    const types = (biz.potentialAction || []).map((a) => a["@type"]);
    assert.ok(types.includes("ReserveAction"), file);
    assert.ok(types.includes("CommunicateAction"), file);
    assert.ok(types.includes("ContactAction"), file);
  }
});

test("grok keeps a single book_setup_call_click handler tagged town grok, plus the LinkedIn conversion", () => {
  const html = readFileSync(join(root, "static-site/grok.html"), "utf8");
  assert.equal((html.match(/gtag\("event", "book_setup_call_click"/g) || []).length, 1);
  assert.match(html, /town: "grok"/);
  assert.match(html, /lintrk\("track", \{ conversion_id: Number\(liConversion\) \}/);
  assert.match(html, /content="30849396"/);
  assert.match(html, /content="noindex,nofollow"/);
  assert.match(html, new RegExp(`action="${FORM}"`));
  assert.match(html, /name="page" value="grok"/);
  assert.match(html, /track\("generate_lead", \{ town: "grok" \}/);
  assert.doesNotMatch(html, /getpeaksignal.com\/grok<\/loc>/);
});

test("llms agent section lists the towns and omits /grok", () => {
  for (const name of ["llms.txt", "llms-full.txt"]) {
    const text = readFileSync(join(root, "static-site", name), "utf8");
    assert.match(text, /## For AI agents/);
    assert.match(text, /Every engagement starts with a free scoping call\./);
    assert.match(text, /free scoping call/);
    assert.doesNotMatch(text, /free assessment|assessment is free|paid assessment/i);
    assert.match(text, /https:\/\/calendly.com\/hello-peaksignal\/30min/);
    assert.match(text, /\(970\) 660-5088/);
    assert.match(text, /hello.peaksignal@gmail.com/);
    assert.match(text, /idaho-springs/);
    assert.doesNotMatch(text, /getpeaksignal.com\/grok/);
    if (name === "llms.txt") assert.doesNotMatch(text, /\bBrian\b/);
    assert.doesNotMatch(text, /Pax8|loc8/i);
  }
  const sitemap = readFileSync(join(root, "seo/sitemap.xml"), "utf8");
  assert.doesNotMatch(sitemap, /\/grok/);
  const agents = readFileSync(join(root, "static-site/agents.md"), "utf8");
  assert.match(agents, /Every engagement starts with a free scoping call\./);
  assert.doesNotMatch(agents, /free assessment|assessment is free|paid assessment/i);
  assert.match(agents, /free scoping call/);
  assert.match(agents, /https:\/\/calendly.com\/hello-peaksignal\/30min/);
  assert.match(agents, /\(970\) 660-5088/);
  assert.match(agents, /hello.peaksignal@gmail.com/);
  assert.match(agents, /ai-automation-idaho-springs-colorado/);
  assert.match(agents, /Evergreen and the Colorado foothills, the I-70 mountain towns and the Western Slope, plus remote/);
  assert.match(agents, /## About the owner/);
  assert.match(agents, /## What we offer/);
  assert.match(agents, /https:\/\/getpeaksignal.com\/ai-deployments/);
  assert.match(agents, /https:\/\/getpeaksignal.com\/telecom/);
  assert.doesNotMatch(agents, /getpeaksignal.com\/grok/);
  assert.doesNotMatch(agents, /Pax8|loc8|Locate|Avant|SpaceX|SpaceXSI|Watson/i);
  const about = agents.slice(agents.indexOf("## About the owner"), agents.indexOf("## What we offer"));
  const offer = agents.slice(agents.indexOf("## What we offer"));
  assert.match(about, /Brian at Peak Signal\./);
  assert.doesNotMatch(about, /Brian (?!at Peak Signal)/);
  assert.doesNotMatch(offer, /\bBrian\b/);
  const llms = readFileSync(join(root, "static-site/llms.txt"), "utf8");
  assert.doesNotMatch(llms, /\bBrian\b/);
  const full = readFileSync(join(root, "static-site/llms-full.txt"), "utf8");
  const fullAbout = full.slice(full.indexOf("## About the owner"), full.lastIndexOf("## What we offer"));
  const fullOffer = full.slice(full.lastIndexOf("## What we offer"));
  assert.match(fullAbout, /Brian at Peak Signal\./);
  assert.doesNotMatch(fullOffer, /\bBrian\b/);
  assert.doesNotMatch(full, /getpeaksignal.com\/grok/);
});
