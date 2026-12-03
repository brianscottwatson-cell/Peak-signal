#!/usr/bin/env node
/**
 * Content guardrail for public HTML pages.
 *
 * Fails if a public page contains a banned term or retired product name,
 * a price that is not on the allowlist, more or fewer than one <h1>,
 * an empty title, or a missing meta description.
 * Also fails on a case-insensitive "Brian" in public HTML, llms files,
 * the catalog JSON, agents.md, and served JSON-LD. The one exact string in
 * brianAllowlist, "Brian at Peak Signal", is allowed only as the texting
 * from-line in privacy.html and terms.html. A separate, narrow exception
 * allows only "Brian Watson", "Pax8", and "loc8" inside the
 * "## About the owner" section of static-site/agents.md and
 * static-site/llms-full.txt. Those words in any other section or file
 * (including llms.txt), "Locate" anywhere, or any other Brian wording
 * still fail. In that owner section, "certified", "partner", "endorsed",
 * or "official" in the same sentence as Pax8 also fails, and Locate
 * still fails. Public HTML also fails on loc8, Locate, Avant,
 * SpaceX, SpaceXSI, and the retired number 970-201-1236 (including
 * common punctuated forms). SpaceX and SpaceXSI are exempted only on
 * static-site/grok.html, where existing body copy names SpaceXSI.
 * Public copy also fails if it calls the assessment free or paid, or
 * calls an engagement paid ("free assessment", "assessment is free",
 * "assessment itself is free", "paid assessment", "assessment is paid",
 * "paid engagement"), including when the words are split by a line
 * break, &nbsp;, or other whitespace. "Free scoping call" is allowed.
 * llms files, catalog.json, the sitemap, and static-site HTML also fail
 * when they name /openapi.json, /telecom/quote, or /api/telecom/quote-request
 * before that exact route is served, or when they contain "may not be live yet"
 * or "separate change".
 *
 * Each failure is one line:
 *   <file>:<line> [rule-id] message
 *
 * Usage:
 *   node scripts/check-guardrails.mjs [root]
 *
 * Prices: any "$" followed by a digit fails unless that exact token
 * ($52, $1,200, $49.00) is listed in scripts/guardrails.config.json
 * under priceAllowlist. An empty list allows nothing. A missing config
 * file is treated as an empty list. pagePriceAllowlist maps one page file
 * (repo path) to tokens allowed on that page only.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentFiles, formatFailures, inspectHtml, listPublicRoutes, loadPriceAllowlist } from "./public-html.mjs";

const root = process.argv[2]
  ? resolve(process.argv[2])
  : join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Edit this list. Both groups use rule id banned-term.
 *
 * bannedTerms: case-insensitive whole phrases, in visible text and in head
 * metadata (title, meta, Open Graph, Twitter) and JSON-LD.
 * Vendor-name and writer-note hits use a generic message.
 * retiredOffers: capitalized standalone words, also matched in form option
 * labels and values. Lowercase verbs ("answers", "keeps") do not match.
 * Inside FAQPage JSON-LD, schema.org "@type": "Answer" and the
 * acceptedAnswer key do not match.
 *
 * Inline <script> bodies are ignored for these checks, except JSON-LD.
 * The Cloudflare Web Analytics beacon is ignored.
 */
const CONTENT_RULES = {
  bannedTerms: [
    { term: "Skimmer", message: "'Skimmer' is a banned term" },
    { term: "Watson", message: "'Watson' is a banned term" },
    { term: "AI receptionist", message: "'AI receptionist' is a banned term" },
    { term: "Signal Site", message: "'Signal Site' is a retired product name" },
    { term: "Voice Signal", message: "'Voice Signal' is a retired product name" },
    { term: "Loop Signal", message: "'Loop Signal' is a retired product name" },
    { term: "Pax8", message: "banned vendor name" },
    { term: "loc8", message: "banned vendor name" },
    { term: "Locate", message: "banned vendor name" },
    { term: "Avant", message: "banned vendor name" },
    { term: "SpaceX", message: "banned vendor name" },
    { term: "SpaceXSI", message: "banned vendor name" },
    { term: "No invented", message: "writer-note phrase" },
    { term: "No fake", message: "writer-note phrase" },
    { term: "Realistic flows only", message: "writer-note phrase" },
    { term: "invented package prices", message: "writer-note phrase" },
    { term: "fake case-study", message: "writer-note phrase" },
    { term: "ai education", message: "writer-note phrase" },
    { term: "never answer the phone", message: "writer-note phrase" },
  ],
  retiredOffers: [
    { term: "Capture", message: "'Capture' is a retired product name" },
    { term: "Answer", message: "'Answer' is a retired product name" },
    { term: "Keep", message: "'Keep' is a retired product name" },
  ],
};

const PRICE = /\$\d[\d,]*(?:\.\d+)?/g;
const BRIAN = /\bBrian\b/gi;
const FROM_LINE = "Brian at Peak Signal";
const FROM_LINE_FILES = new Set([
  "static-site/privacy.html",
  "static-site/terms.html",
]);
// Narrow exception, Brian-approved: "Brian Watson", "Pax8", and "loc8"
// only in this section of these two public files. See isAllowedBrian()
// and checkBioTerms(). Locate is never allowed. Claim words next to
// Pax8 (certified, partner, endorsed, official) also fail.
const SPACEX_EXEMPT_FILES = new Set(["static-site/grok.html"]);
const RETIRED_PHONE = /(?:\+1[\s.-]*)?(?:\(?970\)?[\s.-]*)201[\s.-]*1236/g;
const PAX8_CLAIM_WORDS = /\b(endors\w*|certif\w*|partner\w*|official\w*|sponsor\w*|approv\w*|accredit\w*|affiliat\w*|backed)\b/gi;
const OWNER_SECTION_HEADING = "About the owner";
const OWNER_SECTION_FILES = new Set([
  "static-site/agents.md",
  "static-site/llms-full.txt",
]);

const ABSENT_ROUTES = [
  { path: "/openapi.json", re: /\/openapi\.json(?![\w])/gi },
  { path: "/telecom/quote", re: /\/telecom\/quote(?![\w/-])/gi },
  { path: "/api/telecom/quote-request", re: /\/api\/telecom\/quote-request(?![\w/-])/gi },
];

const WRITER_NOTES = [
  { phrase: "may not be live yet", re: /may not be live yet/gi },
  { phrase: "separate change", re: /separate change/gi },
];

// Newlines and &nbsp; count as whitespace: the text is normalized first,
// then this pattern is applied. "Free scoping call" does not match.
const ASSESSMENT_CLAIM = /free\s+assessment|assessment\s+(itself\s+)?is\s+(free|paid)|paid\s+(assessment|engagement)/gi;

function main() {
  const allow = new Set(loadPriceAllowlist(root));
  const pageAllow = loadPagePriceAllowlist(root);
  const brianAllow = loadBrianAllowlist(root);
  const files = contentFiles(listPublicRoutes(root));
  const failures = [];

  for (const file of files) {
    const html = readFileSync(join(root, file), "utf8");
    checkFile(file, html, new Set([...allow, ...(pageAllow[file] ?? [])]), failures);
    checkBrian(file, html, brianAllow, failures);
    checkAssessmentClaims(file, html, failures);
  }

  for (const file of extraPublicFiles(root)) {
    const text = readFileSync(join(root, file), "utf8");
    checkBrian(file, text, brianAllow, failures);
    checkBioTerms(file, text, failures);
    checkOwnerPax8Claims(file, text, failures);
    checkRetiredPhone(file, text, failures);
    checkAssessmentClaims(file, text, failures);
  }

  const served = servedRoutes(root);
  for (const file of agentPublicFiles(root)) {
    checkAbsentCopy(file, readFileSync(join(root, file), "utf8"), served, failures);
  }

  if (failures.length) {
    for (const line of formatFailures(failures)) console.error(line);
    process.exitCode = 1;
    return;
  }

  console.log(`OK: ${files.length} public HTML files, price allowlist ${allow.size}.`);
}

function checkFile(file, html, allow, failures) {
  const doc = inspectHtml(html);
  const fail = (line, rule, message) => failures.push({ file, line, rule, message });

  if (!doc.titles.some((title) => title.text.trim())) {
    const empty = doc.titles[0];
    fail(empty?.line || headLine(html), "title", empty ? "empty <title>" : "missing <title>");
  }

  if (!doc.descriptions.some((meta) => meta.text.trim())) {
    const empty = doc.descriptions[0];
    fail(
      empty?.line || headLine(html),
      "meta-description",
      empty ? "empty <meta name=\"description\">" : "missing <meta name=\"description\">",
    );
  }

  if (doc.h1s.length !== 1) {
    const line = doc.h1s.length > 1 ? doc.h1s[1].line : headLine(html);
    fail(line, "h1-count", `expected exactly one <h1>, found ${doc.h1s.length}`);
  }

  for (const region of doc.regions) {
    const haystack = region.kind === "jsonld" ? maskFaqSchema(region.text) : region.text;
    for (const rule of CONTENT_RULES.bannedTerms) {
      if (isExemptSpaceXTerm(file, rule.term)) continue;
      for (const hit of findAll(region.text, phrasePattern(rule.term, true))) {
        fail(doc.lineOf(region.index + hit.index), "banned-term", rule.message);
      }
    }
    for (const rule of CONTENT_RULES.retiredOffers) {
      for (const hit of findAll(haystack, phrasePattern(rule.term, false))) {
        fail(doc.lineOf(region.index + hit.index), "banned-term", rule.message);
      }
    }
    for (const hit of findAll(region.text, PRICE)) {
      if (allow.has(hit.match)) continue;
      fail(doc.lineOf(region.index + hit.index), "price", `'${hit.match}' is not on the price allowlist`);
    }
  }

  checkRetiredPhone(file, html, failures);
}

function isExemptSpaceXTerm(file, term) {
  return SPACEX_EXEMPT_FILES.has(file) && /^spacex(?:si)?$/i.test(term);
}

function checkRetiredPhone(file, text, failures) {
  for (const hit of findAll(text, RETIRED_PHONE)) {
    failures.push({
      file,
      line: lineAt(text, hit.index),
      rule: "banned-term",
      message: "retired phone number '970-201-1236'",
    });
  }
}

function sentenceContaining(text, index) {
  let start = 0;
  for (let i = index - 1; i >= 0; i--) {
    if (/[.!?]/.test(text[i]) && (text[i + 1] == null || /\s/.test(text[i + 1]))) {
      start = i + 1;
      break;
    }
  }
  while (start < text.length && /\s/.test(text[start])) start += 1;
  let end = text.length;
  for (let i = index; i < text.length; i++) {
    if (/[.!?]/.test(text[i]) && (i + 1 >= text.length || /\s/.test(text[i + 1]))) {
      end = i + 1;
      break;
    }
  }
  return { start, text: text.slice(start, end) };
}

function checkOwnerPax8Claims(file, text, failures) {
  if (!OWNER_SECTION_FILES.has(file)) return;
  for (const hit of findAll(text, /Pax8/gi)) {
    if (!inAboutTheOwnerSection(text, hit.index)) continue;
    const sentence = sentenceContaining(text, hit.index);
    for (const claim of findAll(sentence.text, PAX8_CLAIM_WORDS)) {
      failures.push({
        file,
        line: lineAt(text, sentence.start + claim.index),
        rule: "banned-term",
        message: `'${claim.match}' next to Pax8 is not allowed in the owner section`,
      });
    }
  }
}

function maskFaqSchema(json) {
  if (!/"@type"\s*:\s*"FAQPage"/.test(json)) return json;
  return json
    .replace(/"@type"\s*:\s*"Answer"/g, (match) => " ".repeat(match.length))
    .replace(/"acceptedAnswer"/g, (match) => " ".repeat(match.length));
}

function phrasePattern(term, caseInsensitive) {
  const body = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${body}\\b`, caseInsensitive ? "gi" : "g");
}

function findAll(text, re) {
  const copy = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
  const hits = [];
  let match;
  while ((match = copy.exec(text))) {
    hits.push({ index: match.index, match: match[0] });
    if (match[0].length === 0) copy.lastIndex += 1;
  }
  return hits;
}

function agentPublicFiles(dir) {
  const files = [];
  function add(rel) {
    if (!files.includes(rel) && existsSync(join(dir, rel))) files.push(rel);
  }

  const staticDir = join(dir, "static-site");
  if (existsSync(staticDir)) {
    for (const name of readdirSync(staticDir).sort()) {
      if (name.endsWith(".html") || /^llms/i.test(name) || name === "agents.md") add(`static-site/${name}`);
    }
  }
  const guideDir = join(dir, "static-site", "guides");
  if (existsSync(guideDir)) {
    for (const name of readdirSync(guideDir).sort()) {
      if (name.endsWith(".html")) add(`static-site/guides/${name}`);
    }
  }
  add("static-site/telecom/catalog.json");
  add("static-site/sitemap.xml");
  add("seo/sitemap.xml");

  const seoDir = join(dir, "seo");
  if (existsSync(seoDir)) {
    for (const name of readdirSync(seoDir).sort()) {
      if (/^llms/i.test(name)) add(`seo/${name}`);
    }
  }
  return files;
}

function servedRoutes(dir) {
  const served = new Set();
  for (const route of ABSENT_ROUTES) {
    if (routeIsServed(dir, route.path)) served.add(route.path);
  }
  return served;
}

function routeIsServed(dir, routePath) {
  return vercelServes(dir, routePath) || routerServes(dir, routePath);
}

function vercelServes(dir, routePath) {
  const path = join(dir, "vercel.json");
  if (!existsSync(path)) return false;
  let json;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return false;
  }
  const rules = [...(json.rewrites ?? []), ...(json.redirects ?? [])];
  return rules.some((rule) => ruleServes(dir, rule, routePath));
}

function ruleServes(dir, rule, routePath) {
  if (!rule || rule.source !== routePath) return false;
  const dest = rule.destination;
  if (typeof dest !== "string" || dest.length === 0) return false;
  if (/[()*:]/.test(dest)) return false;
  if (rule.statusCode) return true;
  if (/^https?:\/\//i.test(dest)) return true;
  return existsSync(join(dir, dest.replace(/^\//, "")));
}

function routerServes(dir, routePath) {
  const routers = [
    "static-site/static-site-router.ts",
    "seo/seo-landers-router.ts",
  ];
  const needles = [`.get("${routePath}"`, `.get('${routePath}'`];
  for (const rel of routers) {
    const abs = join(dir, rel);
    if (!existsSync(abs)) continue;
    const text = readFileSync(abs, "utf8");
    if (needles.some((needle) => text.includes(needle))) return true;
  }
  return apiRouterServes(dir, routePath);
}

/**
 * API routes are proxied by Vercel ("/api/(.*)"), so vercel.json cannot show
 * them. A route counts only when its router file defines it with no flag check
 * in front: the handler line must be marked "Always answered".
 */
const API_ROUTERS = [{ file: "telecom/telecom-chat-router.ts", mount: "/api/telecom" }];

function apiRouterServes(dir, routePath) {
  for (const { file, mount } of API_ROUTERS) {
    if (!routePath.startsWith(`${mount}/`)) continue;
    const abs = join(dir, file);
    if (!existsSync(abs)) continue;
    const sub = routePath.slice(mount.length);
    const text = readFileSync(abs, "utf8");
    const at = text.search(new RegExp(`\\.(?:get|post)\\(["']${sub.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`));
    if (at === -1) continue;
    const before = text.slice(Math.max(0, at - 400), at);
    if (/Always answered/.test(before)) return true;
  }
  return false;
}

function checkAbsentCopy(file, text, served, failures) {
  for (const route of ABSENT_ROUTES) {
    if (served.has(route.path)) continue;
    for (const hit of findAll(text, route.re)) {
      failures.push({
        file,
        line: lineAt(text, hit.index),
        rule: "absent-url",
        message: `'${route.path}' is not a live route`,
      });
    }
  }
  for (const note of WRITER_NOTES) {
    for (const hit of findAll(text, note.re)) {
      failures.push({
        file,
        line: lineAt(text, hit.index),
        rule: "writer-note",
        message: `'${note.phrase}' is not public copy`,
      });
    }
  }
}

function normalizeAssessmentText(text) {
  return text.replace(/&nbsp;|&#160;|&#x0*a0;/gi, " ").replace(/\u00a0/g, " ");
}

function checkAssessmentClaims(file, text, failures) {
  const normalized = normalizeAssessmentText(text);
  for (const hit of findAll(normalized, ASSESSMENT_CLAIM)) {
    const shown = hit.match.replace(/\s+/g, " ").trim();
    failures.push({
      file,
      line: lineAt(normalized, hit.index),
      rule: "assessment-claim",
      message: `'${shown}' is not public copy; the scoping call is free, and the assessment is neither free nor paid`,
    });
  }
}

function extraPublicFiles(dir) {

  const extras = [
    "static-site/llms.txt",
    "static-site/llms-full.txt",
    "static-site/agents.md",
    "static-site/telecom/catalog.json",
    "static-site/robots.txt",
    "seo/robots.txt",
    "seo/sitemap.xml",
  ];
  return extras.filter((file) => existsSync(join(dir, file)));
}

function loadPagePriceAllowlist(dir) {
  const rel = "scripts/guardrails.config.json";
  const path = join(dir, rel);
  if (!existsSync(path)) return {};
  const map = JSON.parse(readFileSync(path, "utf8")).pagePriceAllowlist ?? {};
  const ok = map && typeof map === "object" && !Array.isArray(map) &&
    Object.values(map).every((list) => Array.isArray(list) && list.every((item) => typeof item === "string"));
  if (!ok) {
    const error = new Error(`${rel} pagePriceAllowlist must map a page file to an array of strings`);
    error.rule = "config";
    throw error;
  }
  return map;
}

function loadBrianAllowlist(dir) {
  const rel = "scripts/guardrails.config.json";
  const path = join(dir, rel);
  if (!existsSync(path)) return [FROM_LINE];
  let json;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    const error = new Error(`${rel} is not valid JSON (${err.message})`);
    error.rule = "config";
    throw error;
  }
  if (!Object.hasOwn(json, "brianAllowlist")) return [FROM_LINE];
  const list = json.brianAllowlist;
  if (!Array.isArray(list) || list.some((item) => typeof item !== "string") || list.length !== 1) {
    const error = new Error(`${rel} brianAllowlist must be one exact string`);
    error.rule = "config";
    throw error;
  }
  return list;
}

function checkBrian(file, text, allow, failures) {
  const copy = new RegExp(BRIAN.source, "gi");
  let match;
  while ((match = copy.exec(text))) {
    if (isAllowedBrian(file, text, match.index, allow)) continue;
    failures.push({
      file,
      line: lineAt(text, match.index),
      rule: "brian",
      message: "personal name is not public copy",
    });
    if (match[0].length === 0) copy.lastIndex += 1;
  }
}

function isExactAllowedPhrase(text, index, allow) {
  return allow.some((phrase) => {
    if (!text.startsWith(phrase, index)) return false;
    const next = text[index + phrase.length];
    return next == null || !/[A-Za-z0-9\s]/.test(next);
  });
}

function inAboutTheOwnerSection(text, index) {
  const headingRe = /^##[ \t]+(.+?)[ \t]*$/gm;
  const headings = [];
  let match;
  while ((match = headingRe.exec(text))) {
    headings.push({
      title: match[1],
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  for (let i = 0; i < headings.length; i++) {
    const sectionEnd = i + 1 < headings.length ? headings[i + 1].start : text.length;
    if (
      headings[i].title === OWNER_SECTION_HEADING &&
      index >= headings[i].end &&
      index < sectionEnd
    ) {
      return true;
    }
  }
  return false;
}

function isBrianWatsonAt(text, index) {
  if (!text.startsWith("Brian Watson", index)) return false;
  const next = text[index + "Brian Watson".length];
  return next == null || !/[A-Za-z0-9]/.test(next);
}

function isAllowedBrian(file, text, index, allow) {
  if (FROM_LINE_FILES.has(file) && isExactAllowedPhrase(text, index, allow)) return true;
  if (OWNER_SECTION_FILES.has(file) && inAboutTheOwnerSection(text, index) && isBrianWatsonAt(text, index)) {
    return true;
  }
  return false;
}

function isWatsonInBrianWatson(text, index) {
  return index >= 6 && isBrianWatsonAt(text, index - 6);
}

function checkBioTerms(file, text, failures) {
  const rules = [
    { re: /\bWatson\b/gi, allow: (i) => OWNER_SECTION_FILES.has(file) && inAboutTheOwnerSection(text, i) && isWatsonInBrianWatson(text, i), message: "'Watson' is a banned term" },
    { re: /Pax8/gi, allow: (i) => OWNER_SECTION_FILES.has(file) && inAboutTheOwnerSection(text, i), message: "banned vendor name" },
    { re: /loc8/gi, allow: (i) => text.startsWith("loc8", i) && OWNER_SECTION_FILES.has(file) && inAboutTheOwnerSection(text, i), message: "banned vendor name" },
    { re: /\bLocate\b/g, allow: () => false, message: "banned vendor name" },
    { re: /\bAvant\b/gi, allow: () => false, message: "banned vendor name" },
    { re: /\bSpaceXSI\b/gi, allow: () => false, message: "banned vendor name" },
    { re: /\bSpaceX\b/gi, allow: () => false, message: "banned vendor name" },
  ];
  for (const rule of rules) {
    for (const hit of findAll(text, rule.re)) {
      if (rule.allow(hit.index)) continue;
      failures.push({
        file,
        line: lineAt(text, hit.index),
        rule: "banned-term",
        message: rule.message,
      });
    }
  }
}

function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) if (text[i] === "\n") line += 1;
  return line;
}

function headLine(html) {
  const match = /<head\b/i.exec(html);
  if (!match) return 1;
  let line = 1;
  for (let i = 0; i < match.index; i++) if (html[i] === "\n") line += 1;
  return line;
}

try {
  main();
} catch (err) {
  const rule = err.rule || "config";
  console.error(`scripts/guardrails.config.json:1 [${rule}] ${err.message}`);
  process.exitCode = 1;
}
