import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://getpeaksignal.com";
const BUSINESS_ID = `${SITE}/#business`;
const LOGO = `${SITE}/images/peak-signal-logo.svg`;
const ORG_TYPES = new Set(["Organization", "LocalBusiness", "ProfessionalService"]);

function htmlFiles() {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (entry.name.endsWith(".html")) out.push(rel);
    }
  };
  walk("static-site");
  walk("seo/landers");
  return out.sort();
}

function jsonLdBlocks(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
}

function orgNodes(value, found = []) {
  if (Array.isArray(value)) {
    for (const item of value) orgNodes(item, found);
  } else if (value && typeof value === "object") {
    const types = [].concat(value["@type"] ?? []);
    if (value.name === "Peak Signal" && types.some((t) => ORG_TYPES.has(t))) found.push(value);
    for (const child of Object.values(value)) orgNodes(child, found);
  }
  return found;
}

function businessNodesOn(file) {
  return jsonLdBlocks(readFileSync(join(root, file), "utf8")).flatMap((block) => orgNodes(block));
}

test("every Peak Signal business node uses the shared #business @id", () => {
  const missing = [];
  const wrong = [];
  for (const file of htmlFiles()) {
    for (const node of businessNodesOn(file)) {
      if (node["@id"] == null) missing.push(file);
      else if (node["@id"] !== BUSINESS_ID) wrong.push(`${file}: ${node["@id"]}`);
    }
  }
  assert.deepEqual(wrong, []);
  assert.deepEqual(missing, []);
  for (const file of ["static-site/telecom.html", "static-site/contact.html", "static-site/index.html"]) {
    const ids = businessNodesOn(file).map((node) => node["@id"]);
    assert.ok(ids.length >= 1, `${file} has no Peak Signal business node`);
    assert.deepEqual([...new Set(ids)], [BUSINESS_ID], file);
  }
});

test("/contact publishes the same business node as the rest of the site", () => {
  const nodes = businessNodesOn("static-site/contact.html");
  assert.equal(nodes.length, 1);
  assert.equal(nodes[0]["@id"], BUSINESS_ID);
  assert.equal(nodes[0].name, "Peak Signal");
});

test("every Peak Signal business node carries the verified logo and public city address", () => {
  assert.ok(existsSync(join(root, "static-site/images/peak-signal-logo.svg")), "logo file missing");
  let checked = 0;
  for (const file of htmlFiles()) {
    for (const node of businessNodesOn(file)) {
      checked += 1;
      assert.equal(node.logo, LOGO, `${file} logo`);
      assert.deepEqual(
        node.address,
        { "@type": "PostalAddress", addressLocality: "Evergreen", addressRegion: "CO", addressCountry: "US" },
        `${file} address`,
      );
    }
  }
  assert.ok(checked >= 30, `expected business nodes across the site, found ${checked}`);
});

test("no JSON-LD address exposes a street address", () => {
  for (const file of htmlFiles()) {
    for (const block of jsonLdBlocks(readFileSync(join(root, file), "utf8"))) {
      assert.doesNotMatch(JSON.stringify(block), /streetAddress|Skyline/i, file);
    }
  }
});

test("/thank-you is noindex and is not listed in the sitemap", () => {
  const html = readFileSync(join(root, "static-site/rebuild/thank-you.html"), "utf8");
  assert.match(html, /<meta name="robots" content="noindex, follow">/);
  assert.doesNotMatch(html, /<meta name="robots" content="index/);
  const sitemap = readFileSync(join(root, "seo/sitemap.xml"), "utf8");
  assert.doesNotMatch(sitemap, /getpeaksignal\.com\/thank-you</);
  assert.match(sitemap, /getpeaksignal\.com\/free-scoping-call</);
  const home = readFileSync(join(root, "static-site/index.html"), "utf8");
  assert.match(home, /<meta name="robots" content="index, follow">/);
});

test("llms.txt, llms-full.txt, and agents.md link AI deployments to /ai-services/enterprise", () => {
  for (const name of ["llms.txt", "llms-full.txt", "agents.md"]) {
    const text = readFileSync(join(root, "static-site", name), "utf8");
    assert.doesNotMatch(text, /getpeaksignal\.com\/ai-deployments(?![\w-])/, name);
    assert.match(text, /getpeaksignal\.com\/ai-services\/enterprise/, name);
    assert.match(text, /getpeaksignal\.com\/guides\/what-an-ai-deployment-looks-like/, name);
  }
});
