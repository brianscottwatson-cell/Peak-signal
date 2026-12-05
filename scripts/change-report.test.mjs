import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { buildReport, formatReport, isServed } from "./change-report.mjs";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), "change-report-"));
  const git = (...args) => execFileSync("git", args, { cwd: dir, stdio: "pipe" });
  git("init", "-q");
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "t");
  const write = (map) => {
    for (const [rel, text] of Object.entries(map)) {
      mkdirSync(join(dir, rel, ".."), { recursive: true });
      writeFileSync(join(dir, rel), text);
    }
  };
  write(files);
  git("add", "-A");
  git("commit", "-q", "-m", "base");
  return {
    dir,
    commit(map) {
      write(map);
      git("add", "-A");
      git("commit", "-q", "-m", "change");
    },
  };
}

const page = (body, head = "") =>
  `<!doctype html><html><head><title>T | Peak Signal</title>${head}</head><body><h1>Hi</h1>${body}</body></html>`;

test("isServed follows the publish list", () => {
  assert.equal(isServed("static-site/grok.html"), true);
  assert.equal(isServed("telecom/telecom-chat.mjs"), true);
  assert.equal(isServed("static-site/images/telecom/new-logo.png"), true);
  assert.equal(isServed("scripts/check-seo.mjs"), false);
  assert.equal(isServed("voice/peak/notion-lead.ts"), false);
  assert.equal(isServed("data/telecom-vendor-knowledge.json"), false);
});

test("a change to a served page reports served files and the copy that changed", () => {
  const f = fixture({ "static-site/grok.html": page("<p>One</p>"), "README.md": "a" });
  try {
    f.commit({ "static-site/grok.html": page('<p>One</p><label>Business website (optional)</label><input placeholder="yourbusiness.com">') });
    const r = buildReport(f.dir, "HEAD^", "HEAD");
    assert.equal(r.servedChanged, true);
    assert.deepEqual(r.served, ["static-site/grok.html"]);
    assert.equal(r.copyChanged, true);
    const text = formatReport(r);
    assert.match(text, /Served files changed: yes/);
    assert.match(text, /visible text/);
    assert.match(text, /Business website \(optional\)/);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("metadata and JSON-LD changes are reported separately; formatting-only edits are not", () => {
  const ld = (name) => `<script type="application/ld+json">{"@type":"Organization","name":"${name}"}</script>`;
  const f = fixture({ "static-site/about.html": page("<p>x</p>", `<meta name="description" content="Old">${ld("A")}`) });
  try {
    f.commit({ "static-site/about.html": `\n${page("<p>x</p>", `<meta name="description" content="Old">${ld("A").replace(",", ",\n  ")}`)}` });
    assert.equal(buildReport(f.dir, "HEAD^", "HEAD").copyChanged, false);
    f.commit({ "static-site/about.html": page("<p>x</p>", `<meta name="description" content="New">${ld("B")}`) });
    const kinds = buildReport(f.dir, "HEAD^", "HEAD").copy.map((c) => c.kind).sort();
    assert.deepEqual(kinds, ["JSON-LD", "metadata"]);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("a change to unserved files reports no served files and no copy change", () => {
  const f = fixture({ "scripts/a.mjs": "1", "static-site/grok.html": page("<p>One</p>") });
  try {
    f.commit({ "scripts/a.mjs": "2" });
    const r = buildReport(f.dir, "HEAD^", "HEAD");
    assert.equal(r.servedChanged, false);
    assert.equal(r.copyChanged, false);
    assert.match(formatReport(r), /Served files changed: no\n/);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

// Past mistake: 138e3c6 (#78) added a form field to two served pages and nothing said so.
// CI checkouts are shallow, so this runs only where that commit exists.
const hasHistory = spawnSync("git", ["cat-file", "-e", "138e3c6"], { cwd: repoRoot }).status === 0;
test("the report flags 138e3c6 (website field added to contact and grok)", { skip: !hasHistory }, () => {
  const r = buildReport(repoRoot, "138e3c6^", "138e3c6");
  assert.deepEqual(r.served, ["static-site/contact.html", "static-site/grok.html"]);
  assert.equal(r.copyChanged, true);
  assert.ok(r.copy.some((c) => c.file === "static-site/grok.html" && c.added.includes("Business website (optional)")));
});

test("changes to guard tests, check scripts and config are flagged with their status", () => {
  const f = fixture({
    "scripts/town-pages.test.mjs": "a",
    "scripts/check-seo.mjs": "a",
    "scripts/guardrails.config.json": "{}",
    "scripts/change-report.mjs": "x",
    "README.md": "a",
  });
  try {
    f.commit({ "scripts/town-pages.test.mjs": "b", "scripts/guardrails.config.json": '{"a":1}', "scripts/check-seo.mjs": "b", "scripts/change-report.mjs": "y", "README.md": "b" });
    const r = buildReport(f.dir, "HEAD^", "HEAD");
    assert.equal(r.guardsChanged, true);
    assert.deepEqual(r.guards, [
      "scripts/check-seo.mjs (modified)",
      "scripts/guardrails.config.json (modified)",
      "scripts/town-pages.test.mjs (modified)",
    ]);
    assert.match(formatReport(r), /Guard tests, check scripts or config changed: yes/);
  } finally {
    rmSync(f.dir, { recursive: true, force: true });
  }
});

// Past mistake: audit task T5 (docs/agent-text-audit.md) rewrote town-pages.test.mjs so its change would pass.
const hasT5History = spawnSync("git", ["cat-file", "-e", "d781b22"], { cwd: repoRoot }).status === 0;
test("the report flags #76 (d781b22), which edited guard tests and check scripts", { skip: !hasT5History }, () => {
  const r = buildReport(repoRoot, "d781b22^", "d781b22");
  assert.ok(r.guards.includes("scripts/town-pages.test.mjs (modified)"));
  assert.ok(r.guards.includes("scripts/check-guardrails.mjs (modified)"));
});
