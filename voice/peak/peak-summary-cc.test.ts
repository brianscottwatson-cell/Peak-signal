/**
 * PEAK_SUMMARY_CC supplies extra summary copies. The caller is never a
 * recipient. Unset or invalid values send no extra copy.
 *
 * Run from the repo root:
 *   node --experimental-strip-types voice/peak/peak-summary-cc.test.ts
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { chdir } from "node:process";
import { fileURLToPath } from "node:url";
import { register } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
chdir(join(here, "../.."));

process.env.HOSTNAME = "voice-test.example";
process.env.XAI_API_KEY = "test-not-a-real-key";
process.env.RESEND_API_KEY = "test-resend-key";
process.env.PEAK_INTAKE_TO = "peak@example.com";
delete process.env.PEAK_VOICE_MODE;
delete process.env.PEAK_VOICE;
delete process.env.PEAK_FORWARD_TO;
delete process.env.GITHUB_TOKEN;
delete process.env.PEAK_SUMMARY_CC;

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

const CALLER = "+15555550124";
const LEAD = "lead@example.com";
const INTERNAL = "ops@example.com";
const OTHER = "desk@example.com";

await register(new URL("../cht/esm-resolve-ts.mjs", import.meta.url));
const { default: express } = await import("express");
const { voiceAraRouter, applyVoiceTool, recordCallerUtterance, peakSummaryCc } = await import("../voice-ara.ts");

assert(JSON.stringify(peakSummaryCc({})) === "[]", "unset env is not empty");
assert(JSON.stringify(peakSummaryCc({ PEAK_SUMMARY_CC: "" })) === "[]", "empty env");
assert(JSON.stringify(peakSummaryCc({ PEAK_SUMMARY_CC: "  , not-an-email, @x, " })) === "[]", "invalid entries kept");
assert(
  JSON.stringify(peakSummaryCc({ PEAK_SUMMARY_CC: ` ${INTERNAL}, ${OTHER}, ${INTERNAL}, not-an-email ` })) ===
    JSON.stringify([INTERNAL, OTHER]),
  "valid list not trimmed, deduped, or filtered",
);

type Payload = Record<string, string>;
const posts: Payload[] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  if (url.startsWith("http://127.0.0.1:")) return realFetch(input, init);
  if (url.includes("formspree.io")) throw new Error(`formspree ${url}`);
  if (url.includes("api.resend.com")) {
    const raw = JSON.parse(String(init?.body || "{}")) as { text?: string; to?: string[]; cc?: string[] };
    posts.push({ message: String(raw.text || ""), email: String((raw.to || [])[0] || ""), _cc: (raw.cc || []).join(",") });
    return new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } });
  }
  throw new Error(`unexpected fetch ${url}`);
}) as typeof fetch;

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use("/api/voice", voiceAraRouter);
const server = await new Promise<import("node:http").Server>((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const addr = server.address();
const port = typeof addr === "object" && addr ? addr.port : 0;

async function post(path: string, params: Record<string, string>) {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const text = await res.text();
  assert(res.status === 200, `${path} ${res.status} ${text}`);
  return text;
}

async function summary(sid: string, env: string | undefined): Promise<Payload> {
  if (env === undefined) delete process.env.PEAK_SUMMARY_CC;
  else process.env.PEAK_SUMMARY_CC = env;
  await post("/api/voice", { CallSid: sid, From: CALLER, To: "+15555550100", Called: "+15555550100" });
  applyVoiceTool(sid, "log_qualification", { name: "Ada", business: "Example Shop", need: "AI help", email: LEAD });
  applyVoiceTool(sid, "confirm_lead", { name: "Ada", business: "Example Shop", need: "AI help", summary: "Ada wants AI help.", email: LEAD });
  recordCallerUtterance(sid, "Thanks.");
  const before = posts.length;
  await post("/api/voice/status", { CallSid: sid, From: CALLER, CallStatus: "completed" });
  assert(posts.length === before + 1, `${sid} posts ${posts.length - before}`);
  return posts[posts.length - 1];
}

function recipients(p: Payload): string[] {
  return [...String(p._cc || "").split(","), p.email, p._replyto].map((s) => String(s || "").trim()).filter(Boolean);
}

const unset = await summary("CAccunset", undefined);
assert(!("_cc" in unset) || !unset._cc, `unset still has _cc ${unset._cc}`);
assert(!recipients(unset).includes(LEAD), "unset copied the caller");

const invalid = await summary("CAccbad", "not-an-email, , @x");
assert(!("_cc" in invalid) || !invalid._cc, `invalid still has _cc ${invalid._cc}`);

const set = await summary("CAccset", ` ${INTERNAL}, ${OTHER} ,not-an-email`);
assert(set._cc === `${INTERNAL},${OTHER}`, `set _cc ${set._cc}`);
assert(!recipients(set).includes(LEAD), "set copied the caller");

// Forward one-line summary also uses the same list, and never the caller.
delete process.env.PEAK_VOICE_MODE;
process.env.PEAK_VOICE_MODE = "forward_then_agent";
process.env.PEAK_FORWARD_TO = "+15555550100";
process.env.PEAK_SUMMARY_CC = INTERNAL;
await post("/api/voice/screen?parent=CAfwdcc&gather=1", { Digits: "1" });
const before = posts.length;
await post("/api/voice/after-dial", { CallSid: "CAfwdcc", From: CALLER, DialCallStatus: "completed" });
assert(posts.length === before + 1, "forward did not post");
assert(posts[posts.length - 1]._cc === INTERNAL, `forward _cc ${posts[posts.length - 1]._cc}`);
assert(!recipients(posts[posts.length - 1]).includes(LEAD), "forward copied the caller");

delete process.env.PEAK_SUMMARY_CC;
delete process.env.PEAK_VOICE_MODE;
delete process.env.PEAK_FORWARD_TO;

// The personal address must stay out of this branch's Peak inbound files.
// CHT is out of scope for this PR; the test still flags it if it appears under voice/voice-ara.ts or prompts/.
let tracked = "";
try {
  tracked = execFileSync("git", ["grep", "-l", "-i", "brianscottwatson" + "@gmail.com", "--", ".", ":!voice/cht", ":!**/node_modules/**"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
} catch (e: any) {
  if (e.status !== 1) throw e;
}
assert(!tracked, `address still in tracked files outside CHT:\n${tracked}`);

server.close();
console.log("peak-summary-cc.test.ts ok");
