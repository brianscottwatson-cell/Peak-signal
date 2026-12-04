/**
 * /openapi.json may not be a public un-gated route.
 *
 * Vercel has no intake-flag gate, so any rewrite or redirect that would
 * answer GET /openapi.json (other than the www→apex host redirect) fails.
 * A router handler is allowed only when it 404s unless the intake flag
 * (or formAvailable, which includes that flag) is on.
 *
 *   node --test scripts/openapi-route.test.mjs
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");

const PUBLIC_ROUTERS = [
  "static-site/static-site-router.ts",
  "seo/seo-landers-router.ts",
  "static-site/www-apex-redirect.ts",
];

const PATH = "/openapi.json";

/** One message per exposure of /openapi.json without the intake flag gate. */
export function openApiExposureFailures(root) {
  return [...vercelExposures(root), ...routerExposures(root)];
}

function vercelExposures(root) {
  const file = join(root, "vercel.json");
  if (!existsSync(file)) return [];
  let json;
  try {
    json = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return [`vercel.json [config] is not valid JSON`];
  }
  const failures = [];
  for (const kind of ["rewrites", "redirects"]) {
    for (const rule of json[kind] ?? []) {
      if (isWwwApexRedirect(rule)) continue;
      if (!sourceMatchesPath(rule.source, PATH)) continue;
      failures.push(
        `vercel.json [${kind}] ${rule.source} -> ${rule.destination} exposes ${PATH} without the intake flag`,
      );
    }
  }
  return failures;
}

function isWwwApexRedirect(rule) {
  if (rule.statusCode !== 301) return false;
  const hosts = (rule.has ?? []).filter((item) => item.type === "host").map((item) => item.value);
  return hosts.includes("www.getpeaksignal.com") && /https:\/\/getpeaksignal\.com\//.test(rule.destination);
}

function sourceMatchesPath(source, path) {
  if (typeof source !== "string") return false;
  if (source === path) return true;
  let re = "^";
  for (let i = 0; i < source.length; ) {
    if (source[i] === ":") {
      i += 1;
      while (i < source.length && /[A-Za-z0-9_]/.test(source[i])) i += 1;
      if (source[i] === "*") {
        re += ".*";
        i += 1;
      } else {
        re += "[^/]+";
      }
      continue;
    }
    if (source[i] === "(") {
      const close = source.indexOf(")", i);
      if (close < 0) return false;
      re += source.slice(i, close + 1);
      i = close + 1;
      continue;
    }
    if ("\\^$+{}[]|?.*".includes(source[i])) {
      re += `\\${source[i]}`;
      i += 1;
      continue;
    }
    re += source[i];
    i += 1;
  }
  re += "$";
  try {
    return new RegExp(re).test(path);
  } catch {
    return false;
  }
}

function routerExposures(root) {
  const failures = [];
  for (const rel of PUBLIC_ROUTERS) {
    const abs = join(root, rel);
    if (!existsSync(abs)) continue;
    const text = readFileSync(abs, "utf8");
    for (const handler of routeHandlers(text, PATH)) {
      if (handlerIsIntakeGated(handler)) continue;
      failures.push(`${rel} serves ${PATH} without the intake flag gate`);
    }
  }
  return failures;
}

function routeHandlers(text, path) {
  const lit = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startRe = new RegExp(`\\.\\s*(?:get|post|put|patch|delete|all|use)\\(\\s*(['"\`])${lit}\\1`, "g");
  const handlers = [];
  let match;
  while ((match = startRe.exec(text))) {
    const open = text.indexOf("(", match.index);
    if (open < 0) continue;
    const close = matchingParen(text, open);
    if (close < 0) continue;
    handlers.push(text.slice(open, close + 1));
  }
  return handlers;
}

function matchingParen(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (c === "'" || c === '"' || c === "`") {
      const q = c;
      i += 1;
      while (i < text.length && text[i] !== q) {
        if (text[i] === "\\") i += 1;
        i += 1;
      }
      continue;
    }
    if (c === "(") depth += 1;
    else if (c === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function handlerIsIntakeGated(handler) {
  const checksFlag = /\b(formAvailable|intakeEnabled)\s*\(|PEAK_TELECOM_INTAKE_ENABLED/.test(handler);
  const rejectsWhenOff = /\bstatus\s*\(\s*404\s*\)|\.statusCode\s*=\s*404/.test(handler);
  return checksFlag && rejectsWhenOff;
}

test("this repo does not expose /openapi.json without the intake flag gate", () => {
  assert.deepEqual(openApiExposureFailures(repo), []);
});

test("a Vercel rewrite of /openapi.json fails, even when the router is gated", () => {
  const root = seedVercel({
    rewrites: [{ source: "/openapi.json", destination: "/telecom/openapi.json" }],
  });
  try {
    assert.deepEqual(openApiExposureFailures(root), [
      "vercel.json [rewrites] /openapi.json -> /telecom/openapi.json exposes /openapi.json without the intake flag",
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a Vercel path pattern that would serve /openapi.json fails", () => {
  const root = seedVercel({
    rewrites: [{ source: "/:file.json", destination: "/telecom/:file.json" }],
  });
  try {
    assert.deepEqual(openApiExposureFailures(root), [
      "vercel.json [rewrites] /:file.json -> /telecom/:file.json exposes /openapi.json without the intake flag",
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an un-gated router handler for /openapi.json fails, and a gated one passes", () => {
  const open = seedRouter(`staticSiteRouter.get("/openapi.json", (_req, res) => {
  res.type("application/json").send(readTelecomAsset("openapi.json"));
});
`);
  const gated = seedRouter(`staticSiteRouter.get("/openapi.json", (_req, res) => {
  if (!formAvailable()) {
    res.status(404).json({ ok: false, error: "disabled" });
    return;
  }
  const body = readTelecomAsset("openapi.json");
  res.type("application/json").send(body);
});
`);
  try {
    assert.deepEqual(openApiExposureFailures(open), [
      "static-site/static-site-router.ts serves /openapi.json without the intake flag gate",
    ]);
    assert.deepEqual(openApiExposureFailures(gated), []);
  } finally {
    rmSync(open, { recursive: true, force: true });
    rmSync(gated, { recursive: true, force: true });
  }
});

function seedRoot() {
  const root = mkdtempSync(join(tmpdir(), "openapi-route-"));
  writeFileSync(join(root, "vercel.json"), readFileSync(join(repo, "vercel.json")));
  mkdirSync(join(root, "static-site"), { recursive: true });
  return root;
}

function seedVercel(patch) {
  const root = seedRoot();
  const json = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  json.rewrites = [...(json.rewrites ?? []), ...(patch.rewrites ?? [])];
  json.redirects = [...(json.redirects ?? []), ...(patch.redirects ?? [])];
  writeFileSync(join(root, "vercel.json"), `${JSON.stringify(json, null, 2)}\n`);
  return root;
}

function seedRouter(handler) {
  const root = seedRoot();
  writeFileSync(join(root, "static-site/static-site-router.ts"), handler, { flag: "w" });
  return root;
}
