/**
 * Inbound booking requests. The agent never offers booking, never reads a
 * link, and never sends one. If the caller asks, it confirms an email and
 * says one exact sentence. The hangup summary carries booking_requested and
 * the email so the team can send the link after Brian approves.
 *
 * Run from the repo root:
 *   node --experimental-strip-types voice/peak/peak-booking.test.ts
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { chdir } from "node:process";
import { fileURLToPath } from "node:url";
import { register } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
chdir(join(here, "../.."));

process.env.HOSTNAME = "voice-test.example";
process.env.XAI_API_KEY = "test-not-a-real-key";
process.env.RESEND_API_KEY = "test-resend-key";
process.env.PEAK_INTAKE_TO = "ops@example.com";
delete process.env.PEAK_VOICE_MODE;
delete process.env.PEAK_VOICE;
delete process.env.PEAK_FORWARD_TO;
delete process.env.GITHUB_TOKEN;

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

const CALLER = "+15555550124";
const BOOK_EMAIL = "book@example.com";
const SENTENCE = "We'll email you a link to book a time.";
// The one line allowed to mention booking. Kept narrow: it only fires when the caller asks.
const ALLOWED =
  `If they ask to book a meeting or set something up, ask for their email, read it back to confirm, call note_booking_request with it, then say exactly: "${SENTENCE}" Never offer this on your own, never read a link aloud for it, and never set a time on the call.`;
const BANNED = /calendly|\bbook|booking|schedul|30[- ]?minute/i;

await register(new URL("../cht/esm-resolve-ts.mjs", import.meta.url));
const { default: express } = await import("express");
const { voiceAraRouter, applyVoiceTool, recordCallerUtterance, inboundTools } = await import("../voice-ara.ts");
const { PEAK_INSTRUCTIONS, PEAK_GREETING } = await import("./peak-prompt.ts");
const araPrompt = readFileSync(join(here, "../ara-prompt.md"), "utf8");

// 1. Prompts: the exact sentence, only behind the caller-asks condition. Nothing else about booking.
for (const [label, text] of [["peak-prompt.ts", PEAK_INSTRUCTIONS], ["ara-prompt.md", araPrompt]] as const) {
  assert(text.split(ALLOWED).length === 2, `${label} must have the booking line exactly once`);
  assert(text.split(SENTENCE).length === 2, `${label} must say the booking sentence only in that line`);
  const rest = text.replace(ALLOWED, "");
  assert(!BANNED.test(rest), `${label} still mentions booking: ${rest.match(BANNED)?.[0]}`);
  assert(!/https?:\/\/\S*calendly/i.test(text), `${label} has a Calendly link`);
}
assert(!BANNED.test(PEAK_GREETING), "greeting mentions booking");

const ASSESSMENT = /one-page Peak Signal recap|coloradahottubllc|movingmountainsdogtraining|web_search|note_site_lookup|five questions in order|Question three is the baseline|I'll turn this into a one-page/i;
for (const [label, text] of [["peak-prompt.ts", PEAK_INSTRUCTIONS], ["ara-prompt.md", araPrompt]] as const) {
  assert(!ASSESSMENT.test(text), `${label} still has assessment or recap wording: ${text.match(ASSESSMENT)?.[0]}`);
}
const gone = ["web_search", "note_site_lookup", "send_contact", "book_intro", "send_booking_link"];
for (const peak of [false, true]) {
  const list = inboundTools(peak) as { name?: string; type?: string }[];
  const names = list.map((t) => t.name);
  const label = peak ? "peak" : "legacy";
  for (const name of gone) assert(!names.includes(name), `${label} still exposes ${name}`);
  // Built-in tools such as {type:"web_search"} have no name. Check type too.
  assert(!list.some((t) => t.type === "web_search"), `${label} still exposes a web_search tool`);
}

// 2. Tools exposed to the inbound agent: no booking or link tools, no Calendly.
for (const peak of [false, true]) {
  const list = inboundTools(peak) as { name?: string; description?: string }[];
  const names = list.map((t) => t.name).filter(Boolean);
  assert(names.includes("note_booking_request"), `${peak ? "peak" : "legacy"} missing note_booking_request`);
  for (const gone of ["book_intro", "send_booking_link"]) {
    assert(!names.includes(gone), `${peak ? "peak" : "legacy"} still exposes ${gone}`);
  }
  assert(!/calendly/i.test(JSON.stringify(list)), `${peak ? "peak" : "legacy"} tools mention Calendly`);
}
assert(JSON.parse(applyVoiceTool("CAold", "send_booking_link", { channel: "speak" })).error, "send_booking_link still works");
assert(JSON.parse(applyVoiceTool("CAold", "book_intro", {})).error, "book_intro still works");

// 3. Summary payload. Every outbound fetch is captured; Formspree fails the test.
type Payload = Record<string, string>;
const posts: Payload[] = [];
const LEAD_EMAIL = "lead@example.com";
// The caller is never a recipient, in any mode, before or after confirm_lead.
const callerCopies: Payload[] = [];
function copiesCaller(p: Payload): boolean {
  const to = [...String(p._cc || "").split(","), p.email, p._replyto].map((s) => String(s || "").trim());
  return to.includes(BOOK_EMAIL) || to.includes(LEAD_EMAIL);
}
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  if (url.startsWith("http://127.0.0.1:")) return realFetch(input, init);
  if (url.includes("formspree.io")) throw new Error(`formspree ${url}`);
  if (url.includes("api.resend.com")) {
    const raw = JSON.parse(String(init?.body || "{}")) as { text?: string; to?: string[]; cc?: string[]; subject?: string };
    const p = { message: String(raw.text || ""), email: String((raw.to || [])[0] || ""), _cc: (raw.cc || []).join(","), _subject: String(raw.subject || "") };
    posts.push(p);
    if (copiesCaller(p)) callerCopies.push(p);
    return new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } });
  }
  throw new Error(`unexpected outbound fetch ${url}`);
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
  assert(!/<Sms|<Message/i.test(text), `${path} sends a text: ${text}`);
  return text;
}

function toCaller(p: Payload): boolean {
  const cc = String(p._cc || "").split(",").map((s) => s.trim());
  return cc.includes(BOOK_EMAIL) || p.email === BOOK_EMAIL || p._replyto === BOOK_EMAIL;
}

async function call(sid: string, mode: string | undefined, steps: (sid: string) => void): Promise<Payload> {
  if (mode === undefined) delete process.env.PEAK_VOICE_MODE;
  else process.env.PEAK_VOICE_MODE = mode;
  await post("/api/voice", { CallSid: sid, From: CALLER, To: "+15555550100", Called: "+15555550100" });
  applyVoiceTool(sid, "log_qualification", { name: "Ada", business: "Example Shop", need: "AI help" });
  steps(sid);
  recordCallerUtterance(sid, "Thanks.");
  const before = posts.length;
  await post("/api/voice/status", { CallSid: sid, From: CALLER, CallStatus: "completed" });
  assert(posts.length === before + 1, `${sid} summary count ${posts.length - before}`);
  return posts[posts.length - 1];
}

for (const mode of [undefined, "agent"]) {
  const tag = mode ?? "legacy";

  // Caller never asked: booking_requested no, no email.
  const plain = await call(`CAplain${tag}`, mode, () => {});
  assert(plain.message.includes("Booking requested: no"), `${tag} plain body`);
  assert(plain.message.includes("Booking email: (none)"), `${tag} plain body email`);

  // Not read back yet: refused, nothing recorded.
  const unread = await call(`CAunread${tag}`, mode, (sid) => {
    const r = JSON.parse(applyVoiceTool(sid, "note_booking_request", { email: BOOK_EMAIL, read_back_confirmed: false }));
    assert(r.ok === false, `${tag} accepted an unconfirmed email`);
    const bad = JSON.parse(applyVoiceTool(sid, "note_booking_request", { email: "not-an-email", read_back_confirmed: true }));
    assert(bad.ok === false, `${tag} accepted a bad email`);
  });
  assert(unread.message.includes("Booking requested: no"), `${tag} unread booking_requested`);

  // Caller asked and confirmed the email, then confirmed the lead.
  const asked = await call(`CAasked${tag}`, mode, (sid) => {
    const r = JSON.parse(applyVoiceTool(sid, "note_booking_request", { email: BOOK_EMAIL, read_back_confirmed: true }));
    assert(r.ok === true && r.sent_to_caller === false, `${tag} ${JSON.stringify(r)}`);
    assert(r.say === SENTENCE, `${tag} tool sentence ${r.say}`);
    assert(!/calendly|https?:/i.test(JSON.stringify(r)), `${tag} tool returned a link`);
    applyVoiceTool(sid, "confirm_lead", { name: "Ada", business: "Example Shop", need: "AI help", summary: "Ada wants AI help." });
  });
  assert(asked.message.includes("Booking requested: yes"), `${tag} body: ${asked.message}`);
  assert(asked.message.includes(`Booking email: ${BOOK_EMAIL}`), `${tag} body email`);
  assert(!toCaller(asked), `${tag} summary went to the caller ${JSON.stringify({ cc: asked._cc, email: asked.email, replyto: asked._replyto })}`);
  assert(asked.email === "ops@example.com" && !asked._replyto, `${tag} payload still addresses the caller`);
  assert(!/calendly/i.test(JSON.stringify(asked)), `${tag} summary carries a Calendly link`);
}

// 4. note_booking_request itself never posts a summary (or anywhere), and the caller is never
// a recipient before or after confirm_lead, even when their email is already known.
const tick = () => new Promise((r) => setTimeout(r, 50));
for (const mode of [undefined, "agent"]) {
  const tag = mode ?? "legacy";
  if (mode === undefined) delete process.env.PEAK_VOICE_MODE;
  else process.env.PEAK_VOICE_MODE = mode;
  const sid = `CAnopost${tag}`;
  await post("/api/voice", { CallSid: sid, From: CALLER, To: "+15555550100", Called: "+15555550100" });
  applyVoiceTool(sid, "log_qualification", { name: "Ada", business: "Example Shop", need: "AI help", email: LEAD_EMAIL });
  recordCallerUtterance(sid, "Can we set up a meeting?");
  const before = posts.length;
  const r = JSON.parse(applyVoiceTool(sid, "note_booking_request", { email: LEAD_EMAIL, read_back_confirmed: true }));
  assert(r.ok === true, `${tag} ${JSON.stringify(r)}`);
  await tick();
  assert(posts.length === before, `${tag} note_booking_request posted ${posts.length - before} time(s)`);
  assert(callerCopies.length === 0, `${tag} caller copied: ${JSON.stringify(callerCopies[0])}`);
  applyVoiceTool(sid, "confirm_lead", { name: "Ada", business: "Example Shop", need: "AI help", summary: "Ada wants AI help.", email: LEAD_EMAIL });
  await post("/api/voice/status", { CallSid: sid, From: CALLER, CallStatus: "completed" });
  assert(posts.length === before + 1, `${tag} summary count ${posts.length - before}`);
  const last = posts[posts.length - 1];
  assert(!/calendly/i.test(JSON.stringify(last)), `${tag} summary has a Calendly link`);
  assert(!copiesCaller(last), `${tag} confirmed summary copied the caller ${JSON.stringify({ cc: last._cc, email: last.email })}`);
}
assert(callerCopies.length === 0, `caller was a recipient: ${JSON.stringify(callerCopies[0])}`);

server.close();
console.log("peak-booking.test.ts ok");
