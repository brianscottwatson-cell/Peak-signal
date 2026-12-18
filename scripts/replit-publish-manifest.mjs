#!/usr/bin/env node
/**
 * What the Replit app must copy at publish. The tests are the spec.
 *
 *   node scripts/replit-publish-manifest.mjs           build.mjs snippet to paste
 *   node scripts/replit-publish-manifest.mjs --list    one "src -> dest" line per file
 *   node scripts/replit-publish-manifest.mjs --check   fail on drift (CI)
 *
 * An optional last argument is the repo root (tests pass a fixture).
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** build.mjs copies each of these from src/<path> to dist/<path>. */
export const PUBLISH_FILES = [
  "seo/google166e848c42566a74.html",
  "seo/landers/ai-agents-small-business-evergreen.html",
  "seo/landers/ai-automation-delta-colorado.html",
  "seo/landers/ai-automation-evergreen-colorado.html",
  "seo/landers/ai-automation-glenwood-springs-colorado.html",
  "seo/landers/ai-automation-grand-junction-colorado.html",
  "seo/landers/ai-automation-idaho-springs-colorado.html",
  "seo/landers/ai-automation-rifle-colorado.html",
  "seo/landers/ai-automation-silverthorne-colorado.html",
  "seo/landers/ai-websites-evergreen-co.html",
  "seo/robots.txt",
  "seo/sitemap.xml",
  "static-site/561e3578a4683d5290c4773ae1de5a76.txt",
  "static-site/about.html",
  "static-site/agents.md",
  "static-site/ai-deployments.html",
  "static-site/contact.html",
  "static-site/coworking.html",
  "static-site/google166e848c42566a74.html",
  "static-site/grok.html",
  "static-site/hot-tub-dealers.html",
  "static-site/guides/how-a-telecom-agent-gets-paid.html",
  "static-site/guides/rural-mountain-business-internet-colorado.html",
  "static-site/guides/ucaas-vs-traditional-business-phone-line.html",
  "static-site/guides/what-an-ai-deployment-looks-like.html",
  "static-site/images/cht-before-after.webp",
  "static-site/images/coworking/hero.webp",
  "static-site/images/coworking/lounge.webp",
  "static-site/images/grok/GrokBot-Wordmark-Wht.png",
  "static-site/images/hot-tub-dealers-hero.jpg",
  "static-site/images/hot-tub-dealers-hero.webp",
  "static-site/images/peak-signal-logo.svg",
  "static-site/index.html",
  "static-site/lead.js",
  "static-site/llms-full.txt",
  "static-site/llms.txt",
  "static-site/privacy.html",
  "static-site/rebuild/ai-services.html",
  "static-site/rebuild/ai-services/ai-receptionist.html",
  "static-site/rebuild/ai-services/enterprise.html",
  "static-site/rebuild/ai-services/website-builds.html",
  "static-site/rebuild/ai-services/workflow-automation.html",
  "static-site/rebuild/colorado.html",
  "static-site/rebuild/free-scoping-call.html",
  "static-site/rebuild/guides.html",
  "static-site/rebuild/pricing.html",
  "static-site/rebuild/proof.html",
  "static-site/rebuild/proof/colorado-hot-tub.html",
  "static-site/rebuild/business-internet-quote.html",
  "static-site/rebuild/technology-advisor.html",
  "static-site/rebuild/technology-advisor/business-internet.html",
  "static-site/rebuild/technology-advisor/business-phone.html",
  "static-site/rebuild/technology-advisor/cloud.html",
  "static-site/rebuild/thank-you.html",
  "static-site/robots.txt",
  "static-site/tailwind.css",
  "static-site/contact-rules.mjs",
  "static-site/telecom-carrier-rules.mjs",
  "static-site/telecom-chat.js",
  "static-site/telecom-visitor-copy.mjs",
  "static-site/telecom.html",
  "static-site/telecom/catalog.json",
  "static-site/terms.html",
  "telecom/openapi.json",
];

/** Directories copied file by file: every name matching the router's own pattern. */
export const PUBLISH_DIRS = [
  { dir: "static-site/images/telecom", pattern: /^[a-z0-9-]+\.(png|webp)$/ },
  { dir: "static-site/assets/logos", pattern: /^[a-z0-9-]+\.(png|svg)$/ },
];

/**
 * Never published, even when present on disk. The cht entries protect the
 * Replit app's own Colorado Hot Tub voice code, which this repo must not overwrite.
 */
export const NEVER_PUBLISH = [/(^|\/)loc8\.png$/i, /^data\//, /^cht\//, /(^|\/)cht-voice\.ts$/, /(^|\/)cht-closure\.ts$/];

/** Copied into artifacts/api-server/src/<path>: the routers and everything they import. */
export const SERVER_SOURCES = [
  "ops/cht.html",
  "ops/ops-router.ts",
  "ops/ops.html",
  "ops/telecom.html",
  "seo/seo-landers-router.ts",
  "static-site/static-site-router.ts",
  "telecom/web-lead-notion.mjs",
  "static-site/www-apex-redirect.ts",
  "telecom/intake/business-quote.mjs",
  "telecom/intake/notify-peak.mjs",
  "telecom/intake/opportunity-schema.mjs",
  "telecom/queue/durable-queue.mjs",
  "telecom/telecom-chat-router.ts",
  "telecom/telecom-chat.mjs",
  "telecom/telecom-security.mjs",
  "voice/brotli-guard.ts",
];

/** Directories whose files the routers serve to the public. */
const SERVED_DIRS = ["static-site", "seo"];

const MANIFEST_FILE = "scripts/replit-publish-manifest.mjs";

const neverPublish = (rel) => NEVER_PUBLISH.some((re) => re.test(rel));

/** Expanded copy list for a root, sorted. */
export function publishFiles(root) {
  const files = new Set(PUBLISH_FILES);
  for (const { dir, pattern } of PUBLISH_DIRS) {
    const abs = join(root, dir);
    if (!existsSync(abs)) continue;
    for (const name of readdirSync(abs)) {
      const rel = `${dir}/${name}`;
      if (pattern.test(name) && !neverPublish(rel)) files.add(rel);
    }
  }
  return [...files].sort();
}

/** Files under static-site/ and seo/ that a visitor can fetch: everything but router source and operator docs. */
export function servedFiles(root) {
  const out = [];
  for (const dir of SERVED_DIRS) {
    for (const rel of walk(root, dir)) {
      const name = posix.basename(rel);
      if (name.endsWith(".ts")) continue;
      if (name.endsWith(".md") && name !== "agents.md") continue;
      if (neverPublish(rel)) continue;
      out.push(rel);
    }
  }
  return out.sort();
}

function walk(root, rel) {
  const abs = join(root, rel);
  if (!existsSync(abs)) return [];
  if (!statSync(abs).isDirectory()) return [rel];
  return readdirSync(abs).flatMap((name) => walk(root, `${rel}/${name}`));
}

function relativeImports(text) {
  const re = /\b(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g;
  return [...text.matchAll(re)].map((m) => m[1]);
}

function resolveImport(root, fromRel, spec) {
  const base = posix.normalize(posix.join(posix.dirname(fromRel), spec));
  for (const candidate of [base, `${base}.ts`, `${base}.mjs`, `${base}.js`]) {
    if (existsSync(join(root, candidate))) return candidate;
  }
  return base;
}

/** One failure per drift: "<file> [rule] message". */
export function checkManifest(root) {
  const failures = [];
  const copies = publishFiles(root);
  const listed = new Set(copies);
  const sources = new Set(SERVER_SOURCES);

  for (const rel of [...copies, ...SERVER_SOURCES]) {
    if (!existsSync(join(root, rel))) failures.push(`${rel} [missing] listed in ${MANIFEST_FILE} but not on disk`);
    if (neverPublish(rel)) failures.push(`${rel} [never-publish] must not be in ${MANIFEST_FILE}`);
  }
  for (const rel of servedFiles(root)) {
    if (!listed.has(rel)) failures.push(`${rel} [unlisted] served file is not in ${MANIFEST_FILE}`);
  }
  for (const rel of SERVER_SOURCES) {
    if (!/\.(ts|mjs|js)$/.test(rel) || !existsSync(join(root, rel))) continue;
    for (const spec of relativeImports(readFileSync(join(root, rel), "utf8"))) {
      const target = resolveImport(root, rel, spec);
      if (!sources.has(target) && !listed.has(target)) {
        failures.push(`${target} [unlisted-import] imported by ${rel} but not in ${MANIFEST_FILE}`);
      }
    }
  }
  return failures.sort();
}

export function buildSnippet(root) {
  const lines = [
    "// Generated by `node scripts/replit-publish-manifest.mjs`. Paste into artifacts/api-server/build.mjs.",
    "// srcRoot is artifacts/api-server/src, distRoot is artifacts/api-server/dist.",
    "// Needs copyFileSync and mkdirSync from node:fs, dirname and join from node:path.",
    "const peakPublishFiles = [",
    ...publishFiles(root).map((rel) => `  "${rel}",`),
    "];",
    "for (const rel of peakPublishFiles) {",
    "  mkdirSync(dirname(join(distRoot, rel)), { recursive: true });",
    "  copyFileSync(join(srcRoot, rel), join(distRoot, rel));",
    "}",
    "// Server sources: copy each from this repo to artifacts/api-server/src/<path>:",
    ...SERVER_SOURCES.map((rel) => `//   ${rel}`),
  ];
  return lines.join("\n");
}

function main(argv) {
  const flags = argv.filter((arg) => arg.startsWith("--"));
  const rest = argv.filter((arg) => !arg.startsWith("--"));
  const root = rest[0] ? resolve(rest[0]) : join(dirname(fileURLToPath(import.meta.url)), "..");

  if (flags.includes("--check")) {
    const failures = checkManifest(root);
    for (const line of failures) console.error(line);
    if (failures.length) {
      process.exitCode = 1;
      return;
    }
    console.log(`OK: ${publishFiles(root).length} publish files, ${SERVER_SOURCES.length} server sources, every served file listed.`);
    return;
  }
  if (flags.includes("--list")) {
    for (const rel of publishFiles(root)) console.log(`src/${rel} -> dist/${rel}`);
    for (const rel of SERVER_SOURCES) console.log(`${rel} -> src/${rel}`);
    return;
  }
  console.log(buildSnippet(root));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
