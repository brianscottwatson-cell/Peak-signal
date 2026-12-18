import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FORM = "https://formspree.io/f/mgobgrlr";
// Every data file is a town; a new town is covered by every test below.
const towns = readdirSync(join(root, "scripts/town-pages/data"))
  .filter((n) => n.endsWith(".json"))
  .map((n) => n.slice(0, -".json".length));

test("the six launch towns are present", () => {
  for (const key of ["idaho-springs", "silverthorne", "glenwood-springs", "rifle", "grand-junction", "delta"]) {
    assert.ok(towns.includes(key), key);
  }
});

// Replaces the "then add the sitemap, vercel.json, router, ..." checklist that
// used to live in scripts/town-pages/build.mjs: a town is not done until each
// of these files names its route.
test("every town data file is wired into sitemap, router, vercel.json, links, feature map, llms and the publish manifest", () => {
  const files = {
    "seo/sitemap.xml": (r) => `https://getpeaksignal.com${r}</loc>`,
    "seo/seo-landers-router.ts": (r) => `"${r}"`,
    "vercel.json": (r) => `"source": "${r}.html", "destination": "${r}"`,
    "scripts/check-public-links.mjs": (r) => `"${r}"`,
    "FEATURE_MAP.md": (r) => `## ${r}\n`,
    "static-site/llms.txt": (r) => `https://getpeaksignal.com${r})`,
  };
  const missing = [];
  for (const key of towns) {
    const route = `/ai-automation-${key}-colorado`;
    for (const [file, needle] of Object.entries(files)) {
      if (!readFileSync(join(root, file), "utf8").includes(needle(route))) missing.push(`${file} lacks ${route}`);
    }
  }
  const list = spawnSync(process.execPath, [join(root, "scripts/replit-publish-manifest.mjs"), "--list"], { encoding: "utf8" }).stdout;
  for (const key of towns) {
    if (!list.includes(`seo/landers/ai-automation-${key}-colorado.html`)) missing.push(`publish manifest lacks ${key}`);
  }
  assert.deepEqual(missing, []);
});

function page(name) {
  return readFileSync(join(root, "seo/landers", `ai-automation-${name}-colorado.html`), "utf8");
}

test("committed town pages match the shared town template and data", () => {
  const res = spawnSync(process.execPath, [join(root, "scripts/town-pages/build.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr + res.stdout);
});

test("town pages have one short lead form and keep the existing schema blocks", () => {
  for (const key of towns) {
    const html = page(key);
    assert.equal((html.match(/<form\b/gi) || []).length, 1, key);
    assert.match(html, new RegExp(`action="${FORM}" method="POST"`), key);
    assert.match(html, new RegExp(`data-ps-form-id="town-${key}"`), key);
    assert.match(html, new RegExp(`name="town" value="${key}"`), key);
    assert.match(html, new RegExp(`name="page" value="/ai-automation-${key}-colorado"`), key);
    assert.match(html, /name="_gotcha"/, key);
    assert.match(html, /name="gclid"/, key);
    assert.match(html, /name="help_with"/, key);
    assert.equal((html.match(/src="\/lead\.js"/g) || []).length, 1, key);
    assert.doesNotMatch(html, /SMB Package/, key);
    assert.doesNotMatch(html, /cht-carousel/, key);
    assert.equal((html.match(/<script type="application\/ld\+json">/g) || []).length, 4, key);
    assert.match(html, /"@type": "BreadcrumbList"/, key);
    const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "").replace(/&amp;/g, "&");
    assert.ok(title.length > 0 && title.length <= 60, `${key}: title is ${title.length} chars`);
  }
});

test("town pages load the shared lead script and do not fire LinkedIn conversions", () => {
  for (const key of towns) {
    const html = page(key);
    assert.doesNotMatch(html, /book_setup_call_click/, key);
    assert.doesNotMatch(html, /phone_click/, key);
    assert.doesNotMatch(html, /lintrk\("track"/);
    assert.equal((html.match(/gtag\/js\?id=G-KKCMQKGMM3/g) || []).length, 1);
    assert.equal((html.match(/_linkedin_partner_id = "10477556"/g) || []).length, 1);
    assert.equal((html.match(/beacon\.min\.js/g) || []).length, 1);
  }
});

test("town and homepage JSON-LD include makesOffer, contactPoint and potentialAction and parse", () => {
  const townFiles = towns.map((k) => join(root, "seo/landers", `ai-automation-${k}-colorado.html`));
  const files = [...townFiles, join(root, "static-site/index.html"), join(root, "static-site/grok.html")];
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
    if (townFiles.includes(file)) {
      // The lead form is not added to schema. Booking stays the only action.
      assert.deepEqual(types, ["ReserveAction"], file);
      continue;
    }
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
  assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
  assert.match(html, new RegExp(`action="${FORM}"`));
  assert.match(html, /name="page" value="grok"/);
  assert.match(html, /track\("generate_lead", \{ town: "grok" \}/);
  assert.doesNotMatch(html, /getpeaksignal.com\/grok<\/loc>/);
});

test("llms agent section lists the towns and omits /grok", () => {
  function markdownSection(text, heading) {
    const start = text.indexOf(`## ${heading}`);
    if (start < 0) return "";
    const next = text.indexOf("\n## ", start + 1);
    return text.slice(start, next < 0 ? text.length : next);
  }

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
    assert.doesNotMatch(text, /Grok setup/);
    if (name === "llms.txt") {
      assert.doesNotMatch(text, /\bBrian\b|\bWatson\b|Pax8|loc8|Locate/i);
    }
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
  assert.match(agents, /serving the Colorado foothills, the I-70 mountain towns, the Western Slope, and remote clients/);
  assert.match(agents, /## About the owner/);
  assert.match(agents, /## What we offer/);
  assert.match(agents, /## Key pages/);
  assert.match(agents, /\*\*AI deployments for teams:\*\*/);
  assert.doesNotMatch(agents, /Grok setup/);
  assert.match(agents, /https:\/\/getpeaksignal.com\/ai-services\/enterprise/);
  assert.match(agents, /https:\/\/getpeaksignal.com\/telecom/);
  assert.doesNotMatch(agents, /getpeaksignal.com\/grok/);
  const about = markdownSection(agents, "About the owner");
  const offer = markdownSection(agents, "What we offer");
  const rest = agents.slice(0, agents.indexOf("## About the owner")) + agents.slice(agents.indexOf("## About the owner") + about.length);
  assert.match(about, /Brian Watson owns Peak Signal LLC\./);
  assert.match(about, /Pax8/);
  assert.match(about, /loc8/);
  assert.doesNotMatch(about, /Locate|Avant|SpaceX|SpaceXSI/i);
  assert.doesNotMatch(about, /Brian (?!Watson)/);
  assert.doesNotMatch(offer, /\bBrian\b|\bWatson\b|Pax8|loc8|Locate/i);
  assert.doesNotMatch(rest, /\bBrian\b|\bWatson\b|Pax8|loc8|Locate/i);
  const llms = readFileSync(join(root, "static-site/llms.txt"), "utf8");
  assert.doesNotMatch(llms, /\bBrian\b|\bWatson\b|Pax8|loc8|Locate/i);
  const full = readFileSync(join(root, "static-site/llms-full.txt"), "utf8");
  const fullAbout = markdownSection(full, "About the owner");
  const fullOffer = markdownSection(full, "What we offer");
  const fullRest = full.slice(0, full.indexOf("## About the owner")) + full.slice(full.indexOf("## About the owner") + fullAbout.length);
  assert.match(fullAbout, /Brian Watson owns Peak Signal LLC\./);
  assert.match(fullAbout, /Pax8/);
  assert.match(fullAbout, /loc8/);
  assert.doesNotMatch(fullOffer, /\bBrian\b|\bWatson\b|Pax8|loc8|Locate/i);
  assert.doesNotMatch(fullRest, /\bBrian\b|\bWatson\b|Pax8|loc8|Locate/i);
  assert.doesNotMatch(full, /getpeaksignal.com\/grok/);
  assert.doesNotMatch(full, /Grok setup/);
});
