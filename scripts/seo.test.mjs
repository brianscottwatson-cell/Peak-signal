import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

const scriptsDir = dirname(fileURLToPath(import.meta.url));

function page({
  h1 = "Hello",
  title,
  description = "A fine page.",
  canonical = "https://getpeaksignal.com/",
  ogTitle,
  twitterTitle,
  body = "",
} = {}) {
  if (title === undefined) title = `${h1 == null ? "Hello" : h1} | Peak Signal`;
  const og = ogTitle === undefined ? title : ogTitle;
  const twitter = twitterTitle === undefined ? title : twitterTitle;
  const titleTag = title == null ? "" : `<title>${title}</title>`;
  const descriptionTag = description == null ? "" : `<meta name="description" content="${description}">`;
  const canonicalTag = canonical == null ? "" : `<link rel="canonical" href="${canonical}">`;
  const ogTag = og == null ? "" : `<meta property="og:title" content="${og}">`;
  const twitterTag = twitter == null ? "" : `<meta name="twitter:title" content="${twitter}">`;
  const h1Tag = h1 == null ? "" : `<h1>${h1}</h1>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${titleTag}
${descriptionTag}
${canonicalTag}
${ogTag}
${twitterTag}
</head>
<body>
${h1Tag}
${body}
</body>
</html>
`;
}

const homeSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://getpeaksignal.com/</loc></url>
</urlset>
`;

function writeSite({ files, sitemap = homeSitemap, config = null }) {
  const root = mkdtempSync(join(tmpdir(), "seo-check-"));
  for (const [rel, body] of Object.entries(files)) {
    const abs = join(root, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, body);
  }
  if (sitemap != null) {
    mkdirSync(join(root, "seo"), { recursive: true });
    writeFileSync(join(root, "seo/sitemap.xml"), sitemap);
  }
  if (config != null) {
    mkdirSync(join(root, "scripts"), { recursive: true });
    writeFileSync(join(root, "scripts/seo.config.json"), config);
  }
  return root;
}

function run(root) {
  const res = spawnSync(process.execPath, [join(scriptsDir, "check-seo.mjs"), root], { encoding: "utf8" });
  return {
    status: res.status,
    output: `${res.stdout ?? ""}${res.stderr ?? ""}`,
  };
}

function cleanup(root) {
  rmSync(root, { recursive: true, force: true });
}

test("title equals the h1 plus Peak Signal after entity and whitespace normalization", () => {
  const html = page({
    h1: "Fish &#38; Chips",
    title: "\n  Fish &amp; Chips | Peak Signal\n",
  });
  const root = writeSite({ files: { "static-site/index.html": html } });
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /OK:/);
    assert.doesNotMatch(result.output, /\[title\]/);
  } finally {
    cleanup(root);
  }
});

test("a title that is not the h1 pattern fails", () => {
  const html = page({ title: "Something else" });
  const root = writeSite({ files: { "static-site/index.html": html } });
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[title\] title is "Something else" but expected "Hello \| Peak Signal"/);
    assert.doesNotMatch(result.output, /\[h1-count\]|\[meta-description\]|\[canonical\]|\[social-title\]|\[sitemap\]/);
  } finally {
    cleanup(root);
  }
});

test("a commented title allowlist permits a different title", () => {
  const html = page({ title: "Peak Signal • Hello" });
  const config = `{
  "titleAllowlist": {
    // Homepage leads with the brand.
    "static-site/index.html": "Peak Signal • Hello"
  }
}
`;
  const root = writeSite({ files: { "static-site/index.html": html }, config });
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.output);
    assert.doesNotMatch(result.output, /\[title\]/);
  } finally {
    cleanup(root);
  }
});

test("an allowlist entry without a comment fails", () => {
  const html = page({ title: "Peak Signal • Hello" });
  const config = `{
  "titleAllowlist": {
    "static-site/index.html": "Peak Signal • Hello"
  }
}
`;
  const root = writeSite({ files: { "static-site/index.html": html }, config });
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[config\] titleAllowlist entry "static-site\/index\.html" needs a comment/);
  } finally {
    cleanup(root);
  }
});

test("one h1 passes", () => {
  const root = writeSite({ files: { "static-site/index.html": page() } });
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.output);
    assert.doesNotMatch(result.output, /\[h1-count\]/);
  } finally {
    cleanup(root);
  }
});

test("zero h1s fails h1-count", () => {
  const root = writeSite({ files: { "static-site/index.html": page({ h1: null }) } });
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[h1-count\] expected exactly one <h1>, found 0/);
    assert.doesNotMatch(result.output, /\[title\]|\[meta-description\]|\[canonical\]|\[social-title\]|\[sitemap\]/);
  } finally {
    cleanup(root);
  }
});

test("two h1s fails h1-count", () => {
  const html = page({ body: "<h1>Second</h1>" });
  const root = writeSite({ files: { "static-site/index.html": html } });
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[h1-count\] expected exactly one <h1>, found 2/);
    assert.doesNotMatch(result.output, /\[title\]|\[meta-description\]|\[canonical\]|\[social-title\]|\[sitemap\]/);
  } finally {
    cleanup(root);
  }
});

test("a meta description and a canonical pass", () => {
  const root = writeSite({ files: { "static-site/index.html": page() } });
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.output);
    assert.doesNotMatch(result.output, /\[meta-description\]|\[canonical\]/);
  } finally {
    cleanup(root);
  }
});

test("a missing meta description and canonical fail", () => {
  const html = page({ description: null, canonical: null });
  const root = writeSite({ files: { "static-site/index.html": html } });
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[meta-description\] missing <meta name="description">/);
    assert.match(result.output, /\[canonical\] missing <link rel="canonical">/);
    assert.doesNotMatch(result.output, /\[title\]|\[h1-count\]|\[social-title\]|\[sitemap\]/);
  } finally {
    cleanup(root);
  }
});

test("og:title and twitter:title match the title after whitespace normalization", () => {
  const html = page({
    ogTitle: "Hello   |   Peak Signal",
    twitterTitle: "Hello | Peak Signal",
  });
  const root = writeSite({ files: { "static-site/index.html": html } });
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.output);
    assert.doesNotMatch(result.output, /\[social-title\]/);
  } finally {
    cleanup(root);
  }
});

test("og:title and twitter:title that do not match the title fail", () => {
  const html = page({ ogTitle: null, twitterTitle: "Other title" });
  const root = writeSite({ files: { "static-site/index.html": html } });
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[social-title\] missing og:title/);
    assert.match(result.output, /\[social-title\] twitter:title is "Other title" but <title> is "Hello \| Peak Signal"/);
    assert.doesNotMatch(result.output, /\[title\]|\[h1-count\]|\[meta-description\]|\[canonical\]|\[sitemap\]/);
  } finally {
    cleanup(root);
  }
});

test("a sitemap URL that maps to a page passes", () => {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://getpeaksignal.com/</loc></url>
  <url><loc>https://getpeaksignal.com/ai-example/</loc></url>
</urlset>
`;
  const root = writeSite({
    files: {
      "static-site/index.html": page(),
      "seo/landers/ai-example.html": page({
        h1: "Example",
        canonical: "https://getpeaksignal.com/ai-example",
      }),
    },
    sitemap,
  });
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /2 indexed pages, 2 sitemap URLs/);
    assert.doesNotMatch(result.output, /\[sitemap\]/);
  } finally {
    cleanup(root);
  }
});

test("a sitemap URL that does not map to a file fails", () => {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://getpeaksignal.com/</loc></url>
  <url><loc>https://getpeaksignal.com/missing-page</loc></url>
</urlset>
`;
  const root = writeSite({ files: { "static-site/index.html": page() }, sitemap });
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /seo\/sitemap\.xml:\d+ \[sitemap\] sitemap URL https:\/\/getpeaksignal\.com\/missing-page does not map to a file/);
    assert.doesNotMatch(result.output, /sitemap URL https:\/\/getpeaksignal\.com\/ does not map/);
    assert.doesNotMatch(result.output, /\[title\]|\[h1-count\]|\[meta-description\]|\[canonical\]|\[social-title\]/);
  } finally {
    cleanup(root);
  }
});

test("committed town pages match the shared town template and data", () => {
  const res = spawnSync(process.execPath, [join(scriptsDir, "town-pages", "build.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr + res.stdout);
});

const repoRoot = join(scriptsDir, "..");

function pageHtml(rel) {
  return readFileSync(join(repoRoot, rel), "utf8");
}

function jsonLdBlocks(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function metaContent(html, attr, name) {
  const re = new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`, "i");
  const match = re.exec(html);
  return match ? match[1] : null;
}

test("homepage, Evergreen agents, and Evergreen websites publish the approved titles and descriptions", () => {
  const pages = [
    {
      file: "static-site/index.html",
      title: "AI Consultant &amp; Web Design in Evergreen, CO | Peak Signal",
      description: "Peak Signal helps Evergreen and Colorado small businesses with AI consulting, websites, voice agents, follow-up, and business internet. Free scoping call.",
    },
    {
      file: "seo/landers/ai-agents-small-business-evergreen.html",
      title: "AI Automation for Small Businesses in Evergreen, CO | Peak Signal",
      description: "Hands-on AI automation, voice agents, and email follow-up for small businesses in Evergreen, CO and across Colorado. Start with a free scoping call.",
    },
    {
      file: "seo/landers/ai-websites-evergreen-co.html",
      title: "Web Design in Evergreen, CO | Peak Signal",
      description: "Web design and local SEO for Evergreen, CO and Colorado small businesses. Fast updates, clear structure, and ongoing search optimization. Free scoping call.",
    },
  ];

  for (const page of pages) {
    const html = pageHtml(page.file);
    assert.match(html, new RegExp(`<title>${page.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</title>`), page.file);
    assert.equal(metaContent(html, "name", "description"), page.description, page.file);
    assert.equal(metaContent(html, "property", "og:title"), page.title, page.file);
    assert.equal(metaContent(html, "property", "og:description"), page.description, page.file);
    assert.equal(metaContent(html, "name", "twitter:title"), page.title, page.file);
    assert.equal(metaContent(html, "name", "twitter:description"), page.description, page.file);
  }
});

test("homepage Businesses across Colorado section links to the Evergreen agents and websites pages", () => {
  const html = pageHtml("static-site/index.html");
  const start = html.indexOf("Businesses across Colorado");
  const end = html.indexOf("</section>", start);
  assert.ok(start >= 0 && end > start, "homepage is missing the Businesses across Colorado section");
  const section = html.slice(start, end);
  assert.match(section, /<a href="\/ai-automation-evergreen-colorado"[^>]*>Evergreen<\/a>/);
  assert.match(section, /<a href="\/ai-agents-small-business-evergreen"[^>]*>AI automation and voice agents in Evergreen, CO<\/a>/);
  assert.match(section, /<a href="\/ai-websites-evergreen-co"[^>]*>Web design and local SEO in Evergreen, CO<\/a>/);
});

test("homepage business JSON-LD lists sameAs, a locality-only address, and weekday hours", () => {
  const html = pageHtml("static-site/index.html");
  const business = jsonLdBlocks(html).find((block) => block["@id"] === "https://getpeaksignal.com/#business" && block.name === "Peak Signal");
  assert.ok(business, "homepage is missing the Peak Signal business JSON-LD");
  assert.deepEqual(business.sameAs, [
    "https://share.google/tvRWiu740mnfh2UmQ",
    "https://clutch.co/profile/peak-signal",
  ]);
  assert.deepEqual(business.address, {
    "@type": "PostalAddress",
    addressLocality: "Evergreen",
    addressRegion: "CO",
    addressCountry: "US",
  });
  assert.equal(business.openingHours, "Mo-Fr 09:00-17:00");
  assert.equal(Object.hasOwn(business.address, "streetAddress"), false);
  assert.equal(Object.hasOwn(business.address, "postalCode"), false);
  assert.doesNotMatch(html, /"streetAddress"|"postalCode"/);
});
