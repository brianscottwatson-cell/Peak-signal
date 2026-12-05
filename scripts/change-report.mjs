#!/usr/bin/env node
/**
 * Per-change report: does it touch files Replit serves, and does it change
 * public text, metadata or JSON-LD?
 *
 *   node scripts/change-report.mjs                      origin/main...HEAD
 *   node scripts/change-report.mjs --base <ref> --head <ref>
 *   node scripts/change-report.mjs --commit <sha>       <sha>^ vs <sha>
 *   node scripts/change-report.mjs --json
 *
 * Report only: always exits 0. Served = the publish list in
 * replit-publish-manifest.mjs. Inline <script> bodies are not compared
 * (inspectHtml omits them), so a script-only change shows served files
 * changed but no copy change.
 */
import { execFileSync } from "node:child_process";
import { dirname, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inspectHtml, normalizeLabel } from "./public-html.mjs";
import { NEVER_PUBLISH, PUBLISH_DIRS, PUBLISH_FILES, SERVER_SOURCES } from "./replit-publish-manifest.mjs";

/** Files that decide what passes CI. Editing one can weaken a guard, so a change must say so. */
const GUARD_FILES = /^(\.github\/workflows\/.+|scripts\/(check-[^/]+\.mjs|[^/]+\.test\.mjs|guardrails\.config\.json|seo\.config\.json|allowlist-approvals\.mjs|replit-publish-manifest\.mjs|public-html\.mjs|telecom-agent\.mjs)|(telecom|voice|ops)\/.+\.test\.(mjs|ts))$/;
const VERCEL_ONLY = new Set(["vercel.json", ".vercelignore"]);
/** Served non-HTML files that carry public wording. */
const PUBLIC_TEXT = /^(static-site\/(agents\.md|llms\.txt|llms-full\.txt|telecom-visitor-copy\.mjs|telecom\/catalog\.json)|seo\/robots\.txt)$/;

export function isServed(rel) {
  if (NEVER_PUBLISH.some((re) => re.test(rel))) return false;
  if (PUBLISH_FILES.includes(rel) || SERVER_SOURCES.includes(rel)) return true;
  const dir = posix.dirname(rel);
  const name = posix.basename(rel);
  return PUBLISH_DIRS.some((d) => d.dir === dir && d.pattern.test(name));
}

function git(root, args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}

function show(root, ref, rel) {
  try {
    return git(root, ["show", `${ref}:${rel}`]);
  } catch {
    return null;
  }
}

function jsonldKey(text) {
  try {
    return JSON.stringify(JSON.parse(text));
  } catch {
    return normalizeLabel(text);
  }
}

function regionStrings(html) {
  const out = { text: [], metadata: [], jsonld: [] };
  if (html == null) return out;
  for (const r of inspectHtml(html).regions) {
    if (r.kind === "jsonld") out.jsonld.push(jsonldKey(r.text));
    else if (r.kind === "meta") out.metadata.push(normalizeLabel(r.text));
    else {
      const t = normalizeLabel(r.text);
      if (t) out.text.push(t);
    }
  }
  return out;
}

function diffStrings(before, after) {
  const count = (list) => list.reduce((m, s) => m.set(s, (m.get(s) || 0) + 1), new Map());
  const b = count(before);
  const a = count(after);
  const added = [];
  const removed = [];
  for (const [s, n] of a) for (let i = 0; i < n - (b.get(s) || 0); i++) added.push(s);
  for (const [s, n] of b) for (let i = 0; i < n - (a.get(s) || 0); i++) removed.push(s);
  return { added, removed };
}

export function buildReport(root, base, head) {
  const changes = git(root, ["diff", "--name-status", "--no-renames", `${base}`, `${head}`])
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status, ...rest] = line.split("\t");
      return { status, file: rest.join("\t") };
    });
  const served = changes.filter((c) => isServed(c.file)).map((c) => c.file);
  const vercelOnly = changes.filter((c) => VERCEL_ONLY.has(c.file)).map((c) => c.file);
  const copy = [];
  for (const { file } of changes) {
    const html = file.endsWith(".html") && /^(static-site|seo)\//.test(file) && !file.endsWith("google166e848c42566a74.html");
    if (html) {
      const before = regionStrings(show(root, base, file));
      const after = regionStrings(show(root, head, file));
      for (const [kind, label] of [["text", "visible text"], ["metadata", "metadata"], ["jsonld", "JSON-LD"]]) {
        const d = diffStrings(before[kind], after[kind]);
        if (d.added.length || d.removed.length) copy.push({ file, kind: label, added: d.added, removed: d.removed });
      }
    } else if (PUBLIC_TEXT.test(file)) {
      copy.push({ file, kind: "public text file", added: [], removed: [] });
    }
  }
  const guards = changes.filter((c) => GUARD_FILES.test(c.file)).map((c) => `${c.file} (${{ A: "added", M: "modified", D: "deleted" }[c.status] || c.status})`);
  return { base, head, guardsChanged: guards.length > 0, guards, servedChanged: served.length > 0, served, vercelOnly, copyChanged: copy.length > 0, copy };
}

const clip = (s) => (s.length > 90 ? `${s.slice(0, 87)}...` : s);

export function formatReport(r) {
  const lines = [];
  lines.push(`Served files changed: ${r.servedChanged ? "yes (Replit needs a manual publish)" : "no"}`);
  for (const f of r.served) lines.push(`  - ${f}`);
  if (r.vercelOnly.length) lines.push(`Vercel-only files changed: ${r.vercelOnly.join(", ")}`);
  lines.push(`Public copy changed (visible text, metadata or JSON-LD): ${r.copyChanged ? "yes (needs Brian's approved wording)" : "no"}`);
  for (const c of r.copy) {
    lines.push(`  - ${c.file}: ${c.kind} (+${c.added.length} -${c.removed.length})`);
    for (const s of c.added.slice(0, 3)) lines.push(`      + ${clip(s)}`);
    for (const s of c.removed.slice(0, 3)) lines.push(`      - ${clip(s)}`);
  }
  lines.push(`Guard tests, check scripts or config changed: ${r.guardsChanged ? "yes (review the diff: a guard may be weakened)" : "no"}`);
  for (const g of r.guards) lines.push(`  - ${g}`);
  return lines.join("\n");
}

function main(argv) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const arg = (name) => {
    const i = argv.indexOf(name);
    return i === -1 ? null : argv[i + 1];
  };
  let base = arg("--base");
  let head = arg("--head") || "HEAD";
  const commit = arg("--commit");
  if (commit) {
    base = `${commit}^`;
    head = commit;
  }
  if (!base) {
    const ref = ["origin/main", "main"].find((r) => {
      try {
        git(root, ["rev-parse", "--verify", "-q", r]);
        return true;
      } catch {
        return false;
      }
    });
    base = ref ? git(root, ["merge-base", ref, head]).trim() : `${head}^`;
  }
  const report = buildReport(root, base, head);
  console.log(argv.includes("--json") ? JSON.stringify(report, null, 2) : formatReport(report));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
