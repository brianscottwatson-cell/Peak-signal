import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { listPublicRoutes } from "./public-html.mjs";

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const repo = join(scriptsDir, "..");
const CLI = join(scriptsDir, "replit-publish-manifest.mjs");

function cli(args, root = repo) {
  const res = spawnSync(process.execPath, [CLI, ...args, root], { encoding: "utf8" });
  return { status: res.status, stdout: res.stdout ?? "", output: `${res.stdout ?? ""}${res.stderr ?? ""}` };
}

/** "src/<rel> -> dist/<rel>" lines from --list, as repo paths. */
function listedCopies(root = repo) {
  const res = cli(["--list"], root);
  assert.equal(res.status, 0, res.output);
  return res.stdout
    .split("\n")
    .filter((line) => line.startsWith("src/"))
    .map((line) => {
      const match = /^src\/(\S+) -> dist\/(\S+)$/.exec(line);
      assert.ok(match, `bad --list line: ${line}`);
      assert.equal(match[1], match[2], line);
      return match[1];
    });
}

function listedSources(root = repo) {
  return cli(["--list"], root)
    .stdout.split("\n")
    .filter((line) => line && !line.startsWith("src/"))
    .map((line) => {
      const match = /^(\S+) -> src\/(\S+)$/.exec(line);
      assert.ok(match, `bad --list line: ${line}`);
      assert.equal(match[1], match[2], line);
      return match[1];
    });
}

function walk(root, rel) {
  const abs = join(root, rel);
  if (!statSync(abs).isDirectory()) return [rel];
  return readdirSync(abs).flatMap((name) => walk(root, `${rel}/${name}`));
}

// Router source and operator runbooks live next to the served files but are not served.
const NOT_SERVED = /\.ts$|(^|\/)(README|REPLIT-[A-Z-]+)\.md$/;

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "publish-manifest-"));
  for (const dir of ["static-site", "seo", "telecom", "ops"]) cpSync(join(repo, dir), join(root, dir), { recursive: true });
  mkdirSync(join(root, "voice"), { recursive: true });
  cpSync(join(repo, "voice/brotli-guard.ts"), join(root, "voice/brotli-guard.ts"));
  cpSync(join(repo, "vercel.json"), join(root, "vercel.json"));
  return root;
}

test("every file served from static-site/ and seo/ is in the copy list", () => {
  const copies = new Set(listedCopies());
  const fromDisk = [...walk(repo, "static-site"), ...walk(repo, "seo")].filter((rel) => !NOT_SERVED.test(rel));
  const fromRoutes = listPublicRoutes(repo)
    .flatMap((route) => route.files)
    .filter((rel) => rel.startsWith("static-site/") || rel.startsWith("seo/"));
  const router = readFileSync(join(repo, "static-site/static-site-router.ts"), "utf8");
  const fromRouter = [...router.matchAll(/load(?:Buffer)?\("([^"`]+)"\)/g)].map((m) => `static-site/${m[1]}`);

  assert.ok(fromDisk.length > 100 && fromRoutes.length > 20 && fromRouter.length > 15);
  for (const rel of [...fromDisk, ...fromRoutes, ...fromRouter]) {
    assert.ok(copies.has(rel), `${rel} is served but not in the copy list`);
  }
  assert.ok(copies.has("telecom/openapi.json"));
});

test("every listed file and server source exists on disk", () => {
  const copies = listedCopies();
  const sources = listedSources();
  assert.ok(sources.includes("static-site/static-site-router.ts"));
  assert.ok(sources.includes("seo/seo-landers-router.ts"));
  assert.ok(sources.includes("static-site/www-apex-redirect.ts"));
  for (const rel of [...copies, ...sources]) assert.ok(existsSync(join(repo, rel)), `${rel} is listed but missing`);
});

test("--check passes on this repo", () => {
  const res = cli(["--check"]);
  assert.equal(res.status, 0, res.output);
  assert.match(res.stdout, /^OK: \d+ publish files, \d+ server sources, every served file listed\.$/m);
});

test("loc8.png is never in the copy list, even when present on disk", () => {
  assert.ok(!listedCopies().some((rel) => /loc8/i.test(rel)));
  const root = fixture();
  try {
    writeFileSync(join(root, "static-site/images/telecom/loc8.png"), "png");
    const copies = listedCopies(root);
    assert.ok(copies.includes("static-site/images/telecom/ringcentral.png"));
    assert.ok(!copies.some((rel) => /loc8/i.test(rel)), copies.join("\n"));
    const check = cli(["--check"], root);
    assert.equal(check.status, 0, check.output);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a manifest that would overwrite the Replit app's CHT voice code fails --check", () => {
  const root = fixture();
  try {
    mkdirSync(join(root, "scripts"), { recursive: true });
    mkdirSync(join(root, "cht"), { recursive: true });
    writeFileSync(join(root, "cht/cht-voice.ts"), "export {};\n");
    writeFileSync(join(root, "cht/cht-closure.ts"), "export {};\n");
    const src = readFileSync(CLI, "utf8").replace(
      "export const SERVER_SOURCES = [\n",
      'export const SERVER_SOURCES = [\n  "cht/cht-voice.ts",\n  "cht/cht-closure.ts",\n',
    );
    writeFileSync(join(root, "scripts/replit-publish-manifest.mjs"), src);
    const res = spawnSync(process.execPath, [join(root, "scripts/replit-publish-manifest.mjs"), "--check", root], { encoding: "utf8" });
    assert.equal(res.status, 1, res.stdout + res.stderr);
    assert.deepEqual(res.stderr.trim().split("\n"), [
      "cht/cht-closure.ts [never-publish] must not be in scripts/replit-publish-manifest.mjs",
      "cht/cht-voice.ts [never-publish] must not be in scripts/replit-publish-manifest.mjs",
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a new page that is not in the manifest fails --check", () => {
  const root = fixture();
  try {
    writeFileSync(join(root, "static-site/new-page.html"), "<!DOCTYPE html><html><head><title>x</title></head></html>");
    writeFileSync(join(root, "seo/landers/ai-automation-new-town-colorado.html"), "<!DOCTYPE html><html></html>");
    const res = cli(["--check"], root);
    assert.equal(res.status, 1, res.output);
    const lines = res.output.trim().split("\n");
    assert.deepEqual(lines, [
      "seo/landers/ai-automation-new-town-colorado.html [unlisted] served file is not in scripts/replit-publish-manifest.mjs",
      "static-site/new-page.html [unlisted] served file is not in scripts/replit-publish-manifest.mjs",
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a listed file that was deleted, or a router import that is not listed, fails --check", () => {
  const root = fixture();
  try {
    rmSync(join(root, "static-site/guides/how-a-telecom-agent-gets-paid.html"));
    writeFileSync(join(root, "telecom/extra-helper.mjs"), "export const x = 1;\n");
    const chat = join(root, "telecom/telecom-chat.mjs");
    writeFileSync(chat, `import { x } from "./extra-helper.mjs";\n${readFileSync(chat, "utf8")}`);
    const res = cli(["--check"], root);
    assert.equal(res.status, 1, res.output);
    const lines = res.output.trim().split("\n");
    assert.deepEqual(lines, [
      "static-site/guides/how-a-telecom-agent-gets-paid.html [missing] listed in scripts/replit-publish-manifest.mjs but not on disk",
      "telecom/extra-helper.mjs [unlisted-import] imported by telecom/telecom-chat.mjs but not in scripts/replit-publish-manifest.mjs",
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the default output is a build.mjs snippet with one quoted line per copied file", () => {
  const res = cli([]);
  assert.equal(res.status, 0, res.output);
  const lines = res.stdout.split("\n");
  assert.ok(lines.includes("const peakPublishFiles = ["));
  assert.ok(lines.includes('  "static-site/about.html",'));
  assert.ok(lines.includes('  "static-site/561e3578a4683d5290c4773ae1de5a76.txt",'));
  assert.ok(lines.includes('  "static-site/telecom/catalog.json",'));
  assert.ok(lines.includes('  "seo/sitemap.xml",'));
  assert.ok(lines.includes("  copyFileSync(join(srcRoot, rel), join(distRoot, rel));"));
  assert.ok(lines.includes("//   static-site/static-site-router.ts"));
  const quoted = lines.filter((line) => /^ {2}"[^"]+",$/.test(line)).map((line) => line.slice(3, -2));
  assert.deepEqual(quoted, listedCopies());
});
