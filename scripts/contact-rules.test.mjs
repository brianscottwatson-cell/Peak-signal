import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";
import { clip, phoneDigits, validEmail, validPhone } from "../static-site/contact-rules.mjs";
import { acceptBusinessIntake } from "../telecom/intake/business-quote.mjs";
import { COPY } from "../static-site/telecom-visitor-copy.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");

/** Pages whose inline script defines hasEmail and hasPhone: grok.html, plus any seo/landers page that grows a form. The generated town pages have no form, so today this is grok.html only. */
const INLINE_PAGES = [
  "static-site/grok.html",
  ...readdirSync(join(root, "seo/landers"))
    .map((name) => `seo/landers/${name}`)
    .filter((rel) => readFileSync(join(root, rel), "utf8").includes("function hasPhone(")),
];

const EMAILS = ["a@b.co", "first.last@example.com", "a@b", "a b@c.co", "@b.co", "a@@b.co", "plain", ""];
const PHONES = ["9706605088", "(970) 660-5088", "+1 970 660 5088", "970-660-508", "1234567", "123456789012", "+44 20 7946 0958", "abc", ""];

test("the shared rule: email shape and length, phone is 10 or 11 digits, clip strips and cuts", () => {
  assert.equal(validEmail("a@b.co"), true);
  assert.equal(validEmail("a@b"), false);
  assert.equal(validEmail(`${"a".repeat(110)}@b.co`), true);
  assert.equal(validEmail(`${"a".repeat(120)}@b.co`), false);
  assert.deepEqual(PHONES.filter(validPhone), ["9706605088", "(970) 660-5088", "+1 970 660 5088"]);
  assert.equal(phoneDigits("(970) 660-5088"), "9706605088");
  assert.equal(clip("  a\u0000b   c  d ", 10), "ab c d");
  assert.equal(clip("abcdef", 3), "abc");
  assert.equal(clip(null, 3), "");
});

/** Source of `function name(...) { ... }` with balanced braces. */
function functionSource(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `function ${name} not found`);
  let i = source.indexOf("{", start);
  let depth = 0;
  for (; i < source.length; i++) {
    if (source[i] === "{") depth += 1;
    else if (source[i] === "}" && --depth === 0) break;
  }
  return source.slice(start, i + 1);
}

// Past mistake: the same contact rule lived in six places and they disagreed (10-15 digits in
// telecom-chat.mjs, 10-11 in business-quote.mjs and telecom.html, "10 or more" in grok.html and
// telecom-chat.js). #66 and #67 fixed some copies one at a time.
test("the server intake and the telecom.html script agree on every sample", () => {
  const script = functionSource(read("static-site/telecom.html"), "contactErrors");
  const env = { fields: {}, CONTACT: "contact", EMAIL: "email", PHONE: "phone" };
  vm.createContext(env);
  vm.runInContext(`${script}; function value(name) { return fields[name]; }`, env);
  for (const email of EMAILS) {
    for (const phone of PHONES) {
      env.fields = { email, phone };
      const browser = vm.runInContext("contactErrors()", env);
      const { errors } = acceptBusinessIntake({ email, phone }, { catalog: [] });
      const server = [];
      if (errors.includes(COPY.validation.contact)) server.push("contact");
      if (errors.includes(COPY.validation.email)) server.push("email");
      if (errors.includes(COPY.validation.phone)) server.push("phone");
      assert.deepEqual([...browser], server, `email ${JSON.stringify(email)} phone ${JSON.stringify(phone)}`);
    }
  }
});

test("the grok.html inline checks agree with the shared rule on every sample", () => {
  assert.ok(INLINE_PAGES.length >= 1, "expected grok.html");
  for (const rel of INLINE_PAGES) {
    const source = read(rel);
    const env = {};
    vm.createContext(env);
    vm.runInContext(`${functionSource(source, "hasEmail")}\n${functionSource(source, "hasPhone")}`, env);
    for (const email of EMAILS) assert.equal(env.hasEmail(email), validEmail(email), `${rel} email ${JSON.stringify(email)}`);
    for (const phone of PHONES) assert.equal(env.hasPhone(phone), validPhone(phone), `${rel} phone ${JSON.stringify(phone)}`);
  }
});

test("the telecom chat server and browser use the shared module", () => {
  assert.match(read("static-site/telecom-chat.js"), /from "\/contact-rules\.mjs"/);
  assert.match(read("static-site/telecom-carrier-rules.mjs"), /from "\.\/contact-rules\.mjs"/);
  assert.match(read("telecom/telecom-chat.mjs"), /from "\.\.\/static-site\/contact-rules\.mjs"/);
  assert.match(read("telecom/intake/business-quote.mjs"), /from "\.\.\/\.\.\/static-site\/contact-rules\.mjs"/);
});

const SHARED = "static-site/contact-rules.mjs";
const SHAPES = [
  { name: "email pattern", re: /\[\^\\s@\]\+@\[\^\\s@\]/g, use: "validEmail or EMAIL_PATTERN" },
  { name: "phone digits", re: /\.replace\(\/\\D\/g/g, use: "phoneDigits or validPhone" },
  { name: "control-character clip", re: /\[\\u0000-\\u001F\\u007F\]/g, use: "clip" },
];

/**
 * Files that still carry their own copy, and how many. A count that grows
 * fails; a count that shrinks fails too, so the entry gets deleted.
 * Inline page scripts cannot import a module without becoming one (grok.html
 * keeps its own copy), and voice/ is copied into
 * the Replit app without static-site/. The tests above check the inline
 * copies against the shared rule instead.
 */
const KNOWN_COPIES = {
  ...Object.fromEntries(INLINE_PAGES.filter((rel) => rel.startsWith("seo/")).map((rel) => [rel, { "email pattern": 1, "phone digits": 1 }])),
  "static-site/telecom.html": { "email pattern": 1, "phone digits": 1 },
  "static-site/grok.html": { "email pattern": 1, "phone digits": 1 },
  "voice/voice-ara.ts": { "email pattern": 1, "phone digits": 1 },
  "voice/peak/notion-lead.ts": { "email pattern": 1, "phone digits": 1 },
  "voice/peak/peak-forward.ts": { "phone digits": 1 },
  "voice/cht/cht-phone.ts": { "phone digits": 1 },
  "voice/cht/cht-voice.ts": { "phone digits": 1 },
};

function sourceFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) sourceFiles(abs, out);
    else if (/\.(mjs|js|ts|html)$/.test(name) && !/\.test\.(mjs|ts)$/.test(name)) out.push(relative(root, abs));
  }
  return out;
}

test("no source file outside the shared module defines its own email, phone or clip rule", () => {
  const found = {};
  for (const rel of sourceFiles(root)) {
    if (rel === SHARED) continue;
    const text = read(rel);
    for (const { name, re } of SHAPES) {
      const n = (text.match(re) || []).length;
      if (n) (found[rel] ||= {})[name] = n;
    }
  }
  const problems = [];
  for (const rel of new Set([...Object.keys(found), ...Object.keys(KNOWN_COPIES)])) {
    for (const { name, use } of SHAPES) {
      const have = found[rel]?.[name] || 0;
      const allowed = KNOWN_COPIES[rel]?.[name] || 0;
      if (have > allowed) problems.push(`${rel}: ${have} ${name} (allowed ${allowed}). Import ${use} from ${SHARED}.`);
      if (have < allowed) problems.push(`${rel}: ${name} copy is gone (found ${have}, listed ${allowed}). Lower it in KNOWN_COPIES in scripts/contact-rules.test.mjs.`);
    }
  }
  assert.deepEqual(problems, []);
});
