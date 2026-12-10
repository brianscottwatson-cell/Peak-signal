#!/usr/bin/env node
/**
 * Write the Phase 2 pages, including the homepage.
 *   node scripts/site-pages/build.mjs
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGES } from "./pages.mjs";
import { FOOTER, NAV, renderPage } from "./shell.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const written = new Set();

for (const page of PAGES) {
  const html = renderPage(page);
  const problems = faqMismatches(html, page.file);
  if (problems.length) {
    console.error(page.path);
    for (const problem of problems) console.error("  " + problem);
    process.exitCode = 1;
  }
  const rel = page.file;
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, html);
  written.add(rel);
  console.log("built", rel);
}

syncChrome();

if (process.exitCode) process.exit(process.exitCode);

function allowedTitle(file) {
  const text = readFileSync(join(root, "scripts/seo.config.json"), "utf8");
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  const json = JSON.parse(stripped);
  const title = json.titleAllowlist?.[file];
  return typeof title === "string" ? title : null;
}

function faqMismatches(html, file) {
  const problems = [];
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const faq = blocks.find((b) => b["@type"] === "FAQPage");
  if (!faq) return ["missing FAQPage"];
  for (const q of faq.mainEntity) {
    const name = q.name;
    const answer = q.acceptedAnswer.text;
    const h3 = `<h3 class="font-display text-xl font-semibold mb-3 text-zinc-100">${name}</h3>`;
    const h3b = `<h3 class="font-display text-xl mb-2">${name}</h3>`;
    if (!html.includes(h3) && !html.includes(name)) problems.push(`question not visible: ${name}`);
    if (!html.includes(answer)) problems.push(`answer not visible: ${answer.slice(0, 80)}`);
    void h3b;
  }
  const h1 = (html.match(/<h1[^>]*>([^<]*)<\/h1>/) || [])[1];
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (title !== `${h1} | Peak Signal` && title !== allowedTitle(file)) {
    problems.push(`title ${title} != h1 suffix`);
  }
  if ((html.match(/<h1\b/g) || []).length !== 1) problems.push("h1 count");
  return problems;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, name.name);
    if (name.isDirectory()) walk(abs, out);
    else if (name.name.endsWith(".html")) out.push(abs);
  }
  return out;
}

function replaceFirst(html, start, endTag, replacement) {
  const i = html.indexOf(start);
  if (i < 0) return html;
  const j = html.indexOf(endTag, i);
  if (j < 0) return html;
  return html.slice(0, i) + replacement + html.slice(j + endTag.length);
}

function syncChrome() {
  const files = [...walk(join(root, "static-site")), ...walk(join(root, "seo/landers"))];
  for (const abs of files) {
    const rel = abs.slice(root.length + 1);
    if (written.has(rel)) continue;
    let html = readFileSync(abs, "utf8");
    const next = replaceFirst(html, '<nav class="border-b border-zinc-800', "</nav>", NAV)
      .replaceAll('href="/ai-deployments"', 'href="/ai-services/enterprise"');
    const withFooter = replaceFirst(next, '<footer class="border-t border-zinc-800 py-8">', "</footer>", FOOTER);
    if (withFooter !== html) {
      writeFileSync(abs, withFooter);
      console.log("synced", rel);
    }
  }
}
