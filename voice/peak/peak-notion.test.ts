/**
 * Notion lead capture and website capture.
 * Fetch is mocked: no request leaves this process. Tokens and ids here are fake.
 *
 * Run from the repo root:
 *   node --experimental-strip-types voice/peak/peak-notion.test.ts
 */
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
for (const k of ["PEAK_VOICE_MODE", "PEAK_VOICE", "PEAK_FORWARD_TO", "NOTION_TOKEN", "NOTION_LEADS_DB", "PEAK_TEST_NUMBERS"]) {
  delete process.env[k];
}

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

await register(new URL("../cht/esm-resolve-ts.mjs", import.meta.url));
const { default: express } = await import("express");
const { voiceAraRouter, applyVoiceTool, recordCallerUtterance } = await import("../voice-ara.ts");
const { createNotionLead, normalizeWebsite, NOTION_TEXT_LIMIT, NOTION_MAX_CHILDREN } = await import("./notion-lead.ts");
const { PEAK_INSTRUCTIONS } = await import("./peak-prompt.ts");

const CALLER = "+15551234567";
const OTHER = "+15557654321";
const FORWARD_TO = "+15555550100";
const PEAK_NUMBER = "+19706605088";
const TOKEN = "test-token-not-real";
const DB = "test-db-id-not-real";

type Hit = { url: string; method: string; headers: Record<string, string>; body: any };
const notionHits: Hit[] = [];
const emails: { message: string }[] = [];
let mailStatus = 200;
let notionCreateStatus = 200;
let notionAppendStatus = 200;
let notionThrows = false;

const realFetch = globalThis.fetch;
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  if (url.includes("formspree.io")) throw new Error(`formspree ${url}`);
  if (url.includes("api.resend.com")) {
    const payload = JSON.parse(String(init?.body || "{}")) as { text?: string };
    if (mailStatus >= 200 && mailStatus < 300) emails.push({ message: String(payload.text || "") });
    return new Response("{}", { status: mailStatus, headers: { "Content-Type": "application/json" } });
  }
  if (url.startsWith("https://api.notion.com/")) {
    const headers = Object.fromEntries(Object.entries((init?.headers || {}) as Record<string, string>));
    notionHits.push({ url, method: String(init?.method), headers, body: JSON.parse(String(init?.body || "{}")) });
    if (notionThrows) throw new Error("network down");
    const status = init?.method === "PATCH" ? notionAppendStatus : notionCreateStatus;
    const fail = { object: "error", status, code: "validation_error", message: "REPLY-BODY-TEXT-MUST-NOT-BE-LOGGED" };
    return new Response(JSON.stringify(status < 300 ? { id: "page-123" } : fail), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }
  return realFetch(input, init);
};

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use("/api/voice", voiceAraRouter);
const server = await new Promise<import("node:http").Server>((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const addr = server.address();
const port = typeof addr === "object" && addr ? addr.port : 0;

async function post(path: string, params: Record<string, string>): Promise<string> {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const text = await res.text();
  assert(res.status === 200, `${path} status ${res.status} ${text}`);
  return text;
}

const hangup = (sid: string, from = CALLER) => post("/api/voice/status", { CallSid: sid, From: from, CallStatus: "completed" });
const pages = () => notionHits.filter((h) => h.method === "POST" && h.url === "https://api.notion.com/v1/pages");
const appends = () => notionHits.filter((h) => h.method === "PATCH");

function reset() {
  notionHits.length = 0;
  emails.length = 0;
  mailStatus = 200;
  notionCreateStatus = 200;
  notionAppendStatus = 200;
  notionThrows = false;
}

function enableNotion() {
  process.env.NOTION_TOKEN = TOKEN;
  process.env.NOTION_LEADS_DB = DB;
}

function disableNotion() {
  delete process.env.NOTION_TOKEN;
  delete process.env.NOTION_LEADS_DB;
}

/** A real lead: the caller spoke and the agent logged and confirmed the details. */
function realCall(sid: string, extra: Record<string, unknown> = {}) {
  process.env.PEAK_VOICE_MODE = "agent";
  post("/api/voice", { CallSid: sid, From: CALLER, To: PEAK_NUMBER, Called: PEAK_NUMBER });
  recordCallerUtterance(sid, "We need a site for the shop.");
  applyVoiceTool(sid, "log_qualification", {
    name: "Ada Example",
    business: "Example Plumbing",
    business_type: "Plumbing",
    need: "A new website",
    timeline: "This month",
    ...extra,
  });
}

// 1. Without NOTION_TOKEN / NOTION_LEADS_DB the call flow is untouched.
{
  reset();
  disableNotion();
  const logs: string[] = [];
  const realLog = console.log;
  console.log = (...a: unknown[]) => { logs.push(a.join(" ")); };
  realCall("CAnoenv");
  await hangup("CAnoenv");
  console.log = realLog;
  assert(notionHits.length === 0, `notion called without env: ${notionHits.length}`);
  assert(emails.length === 1, `email still sends without notion env: ${emails.length}`);
  assert(logs.filter((l) => l.includes("notion lead skipped")).length === 1, "expected exactly one skip log line");
  process.env.NOTION_TOKEN = TOKEN; // only one of the two set is still a no-op
  reset();
  realCall("CAhalfenv");
  await hangup("CAhalfenv");
  assert(notionHits.length === 0, "notion called with only the token set");
  assert(emails.length === 1, "email with half env");
  disableNotion();
}

// 2. Payload shape for a confirmed lead with a website, a booking request, and a summary.
{
  reset();
  enableNotion();
  const sid = "CApayload";
  realCall(sid, { website: "ExamplePlumbing.com" });
  applyVoiceTool(sid, "note_booking_request", { email: "ada@example.com", read_back_confirmed: true });
  applyVoiceTool(sid, "confirm_lead", { summary: "Ada runs Example Plumbing and wants a new website this month.", email: "ada@example.com" });
  await hangup(sid);
  assert(pages().length === 1, `pages created ${pages().length}`);
  const hit = pages()[0];
  assert(hit.headers.Authorization === `Bearer ${TOKEN}`, "auth header");
  assert(/^\d{4}-\d{2}-\d{2}$/.test(hit.headers["Notion-Version"]), "Notion-Version header");
  assert(hit.body.parent.database_id === DB, "parent database");
  const p = hit.body.properties;
  const text = (key: string) => p[key]?.rich_text?.map((r: any) => r.text.content).join("");
  assert(p.Name.title[0].text.content === "Ada Example", "Name");
  assert(text("Business") === "Example Plumbing", "Business");
  assert(text("Business type") === "Plumbing", "Business type");
  assert(text("Need") === "A new website", "Need");
  assert(text("Timeline") === "This month", "Timeline");
  assert(text("Summary") === "Ada runs Example Plumbing and wants a new website this month.", "Summary");
  assert(text("Call SID") === sid, "Call SID");
  assert(p.Phone.phone_number === CALLER, "Phone");
  assert(p.Email.email === "ada@example.com", "Email");
  assert(p.Website.url === "https://exampleplumbing.com", `Website ${p.Website?.url}`);
  assert(p.Source.select.name === "Phone agent", "Source");
  assert(p.Status.select.name === "Needs follow-up", "Status");
  assert(p.Booking.select.name === "email", "Booking");
  assert(!Number.isNaN(Date.parse(p["Call time"].date.start)), "Call time is an ISO date");
  assert(!("Client" in p), "Client relation must never be set");
  assert(Array.isArray(hit.body.children) && hit.body.children.length >= 1, "transcript in page body");
  const body = hit.body.children.map((c: any) => c.paragraph.rich_text[0].text.content).join("\n");
  assert(body.includes("We need a site for the shop."), "transcript text in page body");
  assert(emails.length === 1, "email also sent");
}

// 3. Properties: a long summary is cut to Notion's limit, unknown values are omitted, not blanked.
{
  reset();
  enableNotion();
  const sid = "CAlongsummary";
  process.env.PEAK_VOICE_MODE = "agent";
  recordCallerUtterance(sid, "Hello there.");
  const long = "S".repeat(3000);
  applyVoiceTool(sid, "confirm_lead", { name: "Bo", need: "x", summary: long });
  await hangup(sid, "anonymous");
  const p = pages()[0].body.properties;
  const summary = p.Summary.rich_text.map((r: any) => r.text.content).join("");
  assert(summary === long.slice(0, NOTION_TEXT_LIMIT), `summary length ${summary.length}`);
  assert(!("Phone" in p), "private caller id must not become a phone value");
  assert(!("Website" in p) && !("Email" in p) && !("Business" in p), "empty fields are omitted");
  assert(!("Booking" in p) || p.Booking.select.name === "none", "booking unknown/none");
}

// 3b. Booking select and Email come from the booking request state.
{
  reset();
  enableNotion();
  const asked = "CAbookonly";
  realCall(asked, {});
  applyVoiceTool(asked, "note_booking_request", { email: "book@example.com", read_back_confirmed: true });
  await hangup(asked);
  let p = pages()[0].body.properties;
  assert(p.Booking?.select?.name === "email", `booking request -> ${JSON.stringify(p.Booking)}`);
  assert(p.Email?.email === "book@example.com", `booking email -> ${JSON.stringify(p.Email)}`);

  reset();
  enableNotion();
  const plain = "CAnobooking";
  realCall(plain, {});
  await hangup(plain);
  p = pages()[0].body.properties;
  assert(p.Booking?.select?.name === "none", `no request -> ${JSON.stringify(p.Booking)}`);
  assert(!("Email" in p), "no email without one given");

  reset();
  enableNotion();
  const unread = "CAunreadbooking";
  realCall(unread, {});
  applyVoiceTool(unread, "note_booking_request", { email: "book@example.com", read_back_confirmed: false });
  await hangup(unread);
  p = pages()[0].body.properties;
  assert(p.Booking?.select?.name === "none", `unconfirmed -> ${JSON.stringify(p.Booking)}`);
  assert(!("Email" in p), "unconfirmed booking email saved");
}

// 4. Website capture: tool args normalize into the call summary; junk never overwrites.
{
  assert(normalizeWebsite("example.com") === "https://example.com", "bare domain");
  assert(normalizeWebsite("www.Example.com/shop?a=1") === "https://www.example.com/shop?a=1", "www + path");
  assert(normalizeWebsite("HTTP://Example.com") === "http://example.com", "http kept");
  for (const junk of ["", "no website", "javascript:alert(1)", "ftp://example.com", "localhost", "a@b.com", "https://nodot"]) {
    assert(normalizeWebsite(junk) === "", `junk accepted: ${junk}`);
  }
  assert(PEAK_INSTRUCTIONS.includes("Does the business have a website? If so, what's the address?"), "agent question wording");
  assert(PEAK_INSTRUCTIONS.includes("Business website, if they have one"), "collect list item");

  reset();
  disableNotion();
  realCall("CAsite", { website: "acme-plumbing.com" });
  applyVoiceTool("CAsite", "log_qualification", { website: "not a website" });
  await hangup("CAsite");
  assert(emails[0].message.includes("Website: https://acme-plumbing.com"), emails[0].message);

  reset();
  realCall("CAnosite");
  await hangup("CAnosite");
  assert(emails[0].message.includes("Website: (not given)"), emails[0].message);
}

// 5. Test numbers skip the Notion write only.
{
  reset();
  enableNotion();
  process.env.PEAK_TEST_NUMBERS = " (555) 123-4567 , 555-000-0000";
  realCall("CAtest");
  await hangup("CAtest", CALLER);
  assert(pages().length === 0, "test number wrote to notion");
  assert(emails.length === 1, "test number email must still send");
  const before = pages().length;
  process.env.PEAK_VOICE_MODE = "agent";
  realCall("CAreal");
  await hangup("CAreal", OTHER);
  assert(pages().length === before + 1, "a non-test number must still write");
  delete process.env.PEAK_TEST_NUMBERS;
}

// 6. Idempotent: email fails first so a second hangup retries it, but Notion is written once.
{
  reset();
  enableNotion();
  process.env.PEAK_VOICE_MODE = "agent";
  realCall("CAonce");
  mailStatus = 500;
  await hangup("CAonce");
  assert(pages().length === 1, "first hangup wrote the page");
  mailStatus = 200;
  await hangup("CAonce");
  assert(emails.length === 1, "email retried on the second hangup");
  await hangup("CAonce");
  assert(pages().length === 1, `notion written ${pages().length} times for one call SID`);
}

// 7. A Notion 4xx, 5xx, network error, or timeout never breaks the call.
{
  for (const [label, setup] of [
    ["400", () => { notionCreateStatus = 400; }],
    ["500", () => { notionCreateStatus = 500; }],
    ["network", () => { notionThrows = true; }],
  ] as const) {
    reset();
    enableNotion();
    setup();
    const sid = `CAfail${label}`;
    realCall(sid);
    await hangup(sid); // post() asserts a 200 TwiML response
    assert(emails.length === 1, `${label}: email must still send`);
    assert(pages().length === 1, `${label}: one attempt`);
  }
  reset();
  enableNotion();
  realCall("CArecover");
  await hangup("CArecover");
  assert(pages().length === 1 && emails.length === 1, "next call after failures still works");

  // A failed write logs the status and Notion's error code, never the reply body text.
  {
    reset();
    enableNotion();
    notionCreateStatus = 400;
    const errors: string[] = [];
    const realError = console.error;
    console.error = (...a: unknown[]) => { errors.push(a.map(String).join(" ")); };
    realCall("CAlogged");
    await hangup("CAlogged");
    console.error = realError;
    const line = errors.find((l) => l.includes("notion lead failed")) || "";
    assert(line.includes("400") && line.includes("validation_error"), `failure log: ${line}`);
    assert(!errors.some((l) => l.includes("REPLY-BODY-TEXT")), "reply body text was logged");
  }
}

// 7b. One deadline covers the whole write: a hung fetch, a stalled reply body, a stalled append.
{
  const blank = (): any => ({ name: "T", business: "", businessType: "", site: "", need: "", timeline: "", email: "", summary: "", bookingRequested: false, bookingEmail: "", outcome: "", from: CALLER, turns: [] });
  const stalledBody = (status: number) =>
    new Response(new ReadableStream({ start() { /* headers arrive, the body never finishes */ } }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  const realFetchNow = globalThis.fetch;
  const LIMIT = 100;
  async function within(label: string, run: () => Promise<boolean>, expect: boolean, st: any) {
    const started = Date.now();
    let guard: ReturnType<typeof setTimeout> | undefined;
    const ok = await Promise.race([
      run(),
      new Promise<never>((_r, reject) => {
        guard = setTimeout(() => reject(new Error(`${label}: still running after the deadline`)), LIMIT + 1500);
      }),
    ]).finally(() => clearTimeout(guard));
    const took = Date.now() - started;
    assert(ok === expect, `${label}: result ${ok}`);
    assert(took < LIMIT + 1500, `${label}: took ${took} ms`);
    assert(st.notionSending === false, `${label}: notionSending left set`);
  }
  enableNotion();

  // fetch never resolves (and ignores the abort signal)
  globalThis.fetch = () => new Promise<Response>(() => {});
  const hung = blank();
  await within("hung fetch", () => createNotionLead(hung, CALLER, "CAhung1", { timeoutMs: LIMIT }), false, hung);
  assert(hung.notionSaved !== true, "hung fetch is not saved");

  // error status whose body never finishes: the error-code read must not hang
  globalThis.fetch = async () => stalledBody(500);
  const stalledError = blank();
  await within("stalled error body", () => createNotionLead(stalledError, CALLER, "CAstall1", { timeoutMs: LIMIT }), false, stalledError);

  // page created, but the reply body (page id) never finishes: the page exists, nothing hangs
  globalThis.fetch = async () => stalledBody(200);
  const stalledOk = blank();
  await within("stalled success body", () => createNotionLead(stalledOk, CALLER, "CAstall2", { timeoutMs: LIMIT }), true, stalledOk);
  assert(stalledOk.notionSaved === true, "a created page counts as saved");

  // long transcript: create answers, the first append never answers
  globalThis.fetch = async (_u: RequestInfo | URL, init?: RequestInit) =>
    init?.method === "PATCH" ? new Promise<Response>(() => {}) : new Response(JSON.stringify({ id: "page-9" }), { status: 200 });
  const stalledAppend = blank();
  const long = Array.from({ length: 150 }, (_, i) => `[Caller]: line ${i}`).join("\n\n");
  await within("stalled append", () => createNotionLead(stalledAppend, CALLER, "CAstall3", { timeoutMs: LIMIT, transcript: long }), true, stalledAppend);

  // the flag clears, so a later write for a new call is not blocked
  globalThis.fetch = realFetchNow;
  reset();
  const after = blank();
  assert((await createNotionLead(after, CALLER, "CAafter", { timeoutMs: LIMIT })) === true, "write after timeouts");
  assert(pages().length === 1, "write after timeouts reached Notion");
}

// 8. Transcript chunking: blocks stay under the text limit, 100 children per request, nothing lost.
{
  reset();
  enableNotion();
  const sid = "CAchunks";
  process.env.PEAK_VOICE_MODE = "agent";
  const utterances: string[] = [];
  for (let i = 0; i < 130; i++) utterances.push(`turn${i} ` + "word ".repeat(300).trim());
  utterances.push(("long " + "sentence ").repeat(143).trim().slice(0, 2000)); // one 2000-character turn (the call state caps a turn at 2000)
  for (const u of utterances) recordCallerUtterance(sid, u);
  applyVoiceTool(sid, "log_qualification", { name: "Chunky", business: "Chunk Co", need: "n" });
  await hangup(sid);
  assert(pages().length === 1, "one page");
  assert(appends().length >= 1, "overflow children are appended");
  const requests = [...pages(), ...appends()];
  for (const r of requests) {
    assert(r.body.children.length <= NOTION_MAX_CHILDREN, `children per request ${r.body.children.length}`);
  }
  const allBlocks = requests.flatMap((r) => r.body.children);
  for (const b of allBlocks) {
    const len = b.paragraph.rich_text.map((x: any) => x.text.content).join("").length;
    assert(len < NOTION_TEXT_LIMIT, `block of ${len} characters`);
  }
  const strip = (s: string) => s.replace(/\s+/g, "");
  const got = strip(allBlocks.map((b: any) => b.paragraph.rich_text[0].text.content).join(""));
  const want = strip(utterances.map((u) => `[Caller]: ${u}`).join(""));
  assert(got === want, `transcript text lost or reordered (${got.length} vs ${want.length})`);
  assert(appends().every((a) => a.url === "https://api.notion.com/v1/blocks/page-123/children"), "append url");

  // an append failure keeps the page and the call
  reset();
  enableNotion();
  notionAppendStatus = 500;
  for (const u of utterances) recordCallerUtterance("CAchunks2", u);
  applyVoiceTool("CAchunks2", "log_qualification", { name: "Chunky", business: "Chunk Co", need: "n" });
  await hangup("CAchunks2");
  assert(pages().length === 1 && emails.length === 1, "append failure must not break the call");
}

// 9. forward_then_agent: hung-up and no-answer callers are leads once, Brian answering is not.
{
  process.env.PEAK_VOICE_MODE = "forward_then_agent";
  process.env.PEAK_FORWARD_TO = FORWARD_TO;
  const dial = (sid: string, from: string) => post("/api/voice", { CallSid: sid, From: from, To: PEAK_NUMBER, Called: PEAK_NUMBER });

  reset();
  enableNotion();
  await dial("CAhung", CALLER);
  await post("/api/voice/after-dial", { CallSid: "CAhung", From: CALLER, DialCallStatus: "canceled" });
  assert(pages().length === 1, "caller who hung up while ringing is a lead");
  await hangup("CAhung");
  assert(pages().length === 1, "status after hangup must not write again");

  reset();
  await dial("CAnoans", OTHER);
  await post("/api/voice/after-dial", { CallSid: "CAnoans", From: OTHER, DialCallStatus: "no-answer" });
  await hangup("CAnoans", OTHER);
  assert(pages().length === 1, "no-answer caller with a known number is a lead, once");
  assert(pages()[0].body.properties.Phone.phone_number === OTHER, "phone of the no-answer caller");

  reset();
  await dial("CAbrian", CALLER);
  await post("/api/voice/screen?parent=CAbrian&gather=1", { Digits: "1" });
  await post("/api/voice/after-dial", { CallSid: "CAbrian", From: CALLER, DialCallStatus: "completed" });
  await hangup("CAbrian");
  assert(pages().length === 0, "a call Brian answered is not a lead");

  reset();
  await dial("CAprivate", "anonymous");
  await post("/api/voice/after-dial", { CallSid: "CAprivate", From: "anonymous", DialCallStatus: "canceled" });
  await hangup("CAprivate", "anonymous");
  assert(pages().length === 0, "a private caller who said nothing is not a lead");
  delete process.env.PEAK_FORWARD_TO;
}

server.close();
console.log("peak-notion.test.ts ok");
