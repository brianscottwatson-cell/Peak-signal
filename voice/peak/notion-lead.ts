/**
 * Peak phone leads -> Notion ("Peak Leads" database).
 *
 * One page per call SID, written at hangup. Never throws into the call flow.
 * Configuration comes from the environment only, read at call time:
 *   NOTION_TOKEN       Notion integration secret (must be shared with the database)
 *   NOTION_LEADS_DB    id of the Peak Leads database
 *   PEAK_TEST_NUMBERS  optional comma list of test numbers; those calls skip this write only
 * Missing token or database id is a clean no-op with one log line.
 *
 * Property types (confirmed by Brian): Name title; Business, Need, Business type,
 * Timeline, Summary, Call SID rich_text; Phone phone_number; Email email; Website url;
 * Source, Status, Booking select; Call time date. The Client relation is never set.
 */
import { SAFE_ACCEPT_ENCODING } from "../brotli-guard";

export const NOTION_VERSION = "2022-06-28";
const NOTION_API = "https://api.notion.com/v1";
/** Notion's limit for one rich_text content string. */
export const NOTION_TEXT_LIMIT = 2000;
/** Transcript paragraphs stay under the limit with room to spare. */
export const TRANSCRIPT_CHUNK = 1900;
/** Notion accepts at most 100 children per request. */
export const NOTION_MAX_CHILDREN = 100;
const DEFAULT_TIMEOUT_MS = 8000;

export type NotionLeadState = {
  name: string;
  business: string;
  businessType: string;
  site: string;
  need: string;
  timeline: string;
  email: string;
  summary: string;
  /** Caller asked to book; the team emails a link after Brian approves. */
  bookingRequested?: boolean;
  /** Read-back-confirmed email for that link. */
  bookingEmail?: string;
  outcome: string;
  from: string;
  startedAt?: number;
  turns: { role: "agent" | "caller"; text: string }[];
  notionSaved?: boolean;
  notionSending?: boolean;
};

export type NotionLeadExtras = {
  /** Clean summary text. Defaults to st.summary. */
  summary?: string;
  /** Full transcript text, paragraphs separated by a blank line. Defaults to st.turns. */
  transcript?: string;
  timeoutMs?: number;
};

function clip(text: string, limit: number): string {
  const chars = Array.from(String(text ?? ""));
  return chars.length <= limit ? chars.join("") : chars.slice(0, limit).join("");
}

/**
 * Accepts a bare domain ("example.com"), a www form, or a full http(s) URL.
 * Returns a normalized https/http URL, or "" when the value is not a website.
 */
export function normalizeWebsite(raw: string): string {
  let s = String(raw ?? "").trim();
  if (!s || /\s/.test(s) || s.includes("@")) return "";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {
    if (!/^https?:\/\//i.test(s)) return "";
  } else {
    s = "https://" + s.replace(/^\/\//, "");
  }
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname)) return "";
    const rest = `${u.pathname === "/" ? "" : u.pathname}${u.search}${u.hash}`;
    const out = `${u.protocol}//${u.host}${rest}`;
    return out.length <= NOTION_TEXT_LIMIT ? out : "";
  } catch {
    return "";
  }
}

function digitsOnly(raw: string): string {
  return String(raw ?? "").replace(/\D/g, "");
}

function comparable(raw: string): string {
  const d = digitsOnly(raw);
  return d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
}

/** True when the number is in PEAK_TEST_NUMBERS (digits only, +1 optional). */
export function isTestNumber(raw: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const want = comparable(raw);
  if (!want) return false;
  return String(env.PEAK_TEST_NUMBERS || "")
    .split(",")
    .map((n) => comparable(n))
    .some((n) => n && n === want);
}

function dialable(raw: string): string {
  const value = String(raw ?? "").trim();
  const d = digitsOnly(value);
  return d.length >= 8 && d.length <= 15 ? value : "";
}

function validEmail(raw: string): string {
  const value = String(raw ?? "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : "";
}

/**
 * Booking select. The inbound agent no longer offers or sends links, so the
 * value is the follow-up request: "email" when the caller asked to book and
 * confirmed an email for the link, otherwise "none" once a caller spoke.
 * "text" and "speak" are no longer produced.
 */
function bookingOption(st: NotionLeadState): "email" | "none" | "" {
  if (st.bookingRequested && validEmail(st.bookingEmail || "")) return "email";
  return (st.turns || []).some((t) => t.role === "caller" && t.text.trim()) ? "none" : "";
}

type RichText = { type: "text"; text: { content: string } };

function richText(text: string): RichText[] {
  return [{ type: "text", text: { content: clip(text, NOTION_TEXT_LIMIT) } }];
}

function splitParagraph(text: string, limit: number): string[] {
  const out: string[] = [];
  let rest = Array.from(text);
  while (rest.length > limit) {
    let cut = limit;
    for (let i = limit; i > limit * 0.6; i--) {
      if (/\s/.test(rest[i - 1])) {
        cut = i;
        break;
      }
    }
    out.push(rest.slice(0, cut).join(""));
    rest = rest.slice(cut);
  }
  if (rest.length) out.push(rest.join(""));
  return out;
}

/** Transcript text -> paragraph blocks, each under the Notion text limit. */
export function transcriptBlocks(transcript: string): object[] {
  const text = String(transcript ?? "").trim() || "(no dual-speaker turns captured)";
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const blocks: object[] = [];
  for (const p of paragraphs) {
    for (const piece of splitParagraph(p, TRANSCRIPT_CHUNK)) {
      if (!piece.trim()) continue;
      blocks.push({ object: "block", type: "paragraph", paragraph: { rich_text: richText(piece) } });
    }
  }
  return blocks;
}

function defaultTranscript(st: NotionLeadState): string {
  const lines: string[] = [];
  let last = "";
  for (const t of st.turns || []) {
    const line = `[${t.role === "agent" ? "Agent" : "Caller"}]: ${t.text.trim()}`;
    if (line === last) continue;
    lines.push(line);
    last = line;
  }
  return lines.join("\n\n");
}

function buildProperties(st: NotionLeadState, from: string, sid: string, summary: string): Record<string, unknown> {
  const phone = dialable(from) || dialable(st.from);
  const title = (st.name || "").trim() || (st.business || "").trim() || phone || "Unknown caller";
  const props: Record<string, unknown> = {
    Name: { title: richText(title) },
    Source: { select: { name: "Phone agent" } },
    Status: { select: { name: "Needs follow-up" } },
    "Call time": { date: { start: new Date(st.startedAt || Date.now()).toISOString() } },
    "Call SID": { rich_text: richText(sid) },
  };
  const text = (key: string, value: string) => {
    if ((value || "").trim()) props[key] = { rich_text: richText(value.trim()) };
  };
  text("Business", st.business);
  text("Business type", st.businessType);
  text("Need", st.need);
  text("Timeline", st.timeline);
  text("Summary", summary);
  if (phone) props.Phone = { phone_number: phone };
  const email = validEmail(st.email) || (st.bookingRequested ? validEmail(st.bookingEmail || "") : "");
  if (email) props.Email = { email };
  const site = normalizeWebsite(st.site);
  if (site) props.Website = { url: site };
  const booking = bookingOption(st);
  if (booking) props.Booking = { select: { name: booking } };
  return props;
}

class DeadlineError extends Error {
  constructor() {
    super("timeout");
    this.name = "AbortError";
  }
}

/** Settles with p, or rejects once the deadline signal fires. Covers fetch and body reads alike. */
function beforeDeadline<T>(p: Promise<T>, deadline: AbortSignal): Promise<T> {
  if (deadline.aborted) return Promise.reject(new DeadlineError());
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DeadlineError());
    deadline.addEventListener("abort", onAbort, { once: true });
    p.then(
      (v) => {
        deadline.removeEventListener("abort", onAbort);
        resolve(v);
      },
      (e) => {
        deadline.removeEventListener("abort", onAbort);
        reject(e);
      },
    );
  });
}

function notionRequest(
  method: "POST" | "PATCH",
  url: string,
  token: string,
  body: unknown,
  deadline: AbortSignal,
): Promise<Response> {
  return beforeDeadline(
    fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
        Accept: "application/json",
        "Accept-Encoding": SAFE_ACCEPT_ENCODING,
      },
      body: JSON.stringify(body),
      signal: deadline,
    }),
    deadline,
  );
}

/** Notion's error code field only. The reply body text is never logged. */
async function notionErrorCode(res: Response, deadline: AbortSignal): Promise<string> {
  try {
    const j = (await beforeDeadline(res.json(), deadline)) as { code?: unknown };
    return typeof j?.code === "string" && /^[a-z_]{1,64}$/.test(j.code) ? j.code : "-";
  } catch {
    return "-";
  }
}

/**
 * Write one Notion page for this call. At most one page per call SID:
 * st.notionSaved is set once the page exists, and st.notionSending blocks a
 * second write that starts while the first is in flight. Resolves true only
 * when the page was created. Never throws.
 */
export async function createNotionLead(
  st: NotionLeadState,
  from: string,
  sid: string,
  extras: NotionLeadExtras = {},
): Promise<boolean> {
  if (st.notionSaved) return true;
  if (st.notionSending) return false;
  try {
    const token = String(process.env.NOTION_TOKEN || "").trim();
    const db = String(process.env.NOTION_LEADS_DB || "").trim();
    if (!token || !db) {
      console.log("notion lead skipped — NOTION_TOKEN or NOTION_LEADS_DB not set", sid);
      return false;
    }
    if (isTestNumber(from) || isTestNumber(st.from)) {
      console.log("notion lead skipped — test number", sid);
      return false;
    }
    st.notionSending = true;
    // One deadline for the whole write: the create, its body read, and every append.
    const deadline = AbortSignal.timeout(extras.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    const summary = extras.summary ?? st.summary ?? "";
    const blocks = transcriptBlocks(extras.transcript ?? defaultTranscript(st));
    const res = await notionRequest(
      "POST",
      `${NOTION_API}/pages`,
      token,
      {
        parent: { database_id: db },
        properties: buildProperties(st, from, sid, summary),
        children: blocks.slice(0, NOTION_MAX_CHILDREN),
      },
      deadline,
    );
    if (!res.ok) {
      console.error("notion lead failed", sid, res.status, await notionErrorCode(res, deadline));
      return false;
    }
    st.notionSaved = true;
    console.log("notion lead saved", sid);
    try {
      const pageId = String(((await beforeDeadline(res.json(), deadline)) as { id?: string })?.id || "");
      for (let i = NOTION_MAX_CHILDREN; pageId && i < blocks.length; i += NOTION_MAX_CHILDREN) {
        const more = await notionRequest(
          "PATCH",
          `${NOTION_API}/blocks/${encodeURIComponent(pageId)}/children`,
          token,
          { children: blocks.slice(i, i + NOTION_MAX_CHILDREN) },
          deadline,
        );
        if (!more.ok) {
          console.error("notion transcript append failed", sid, more.status, await notionErrorCode(more, deadline));
          break;
        }
      }
    } catch (e: any) {
      // The page exists. Only the rest of the transcript is missing.
      console.error("notion transcript append failed", sid, e?.name === "AbortError" || e?.name === "TimeoutError" ? "timeout" : "error");
    }
    return true;
  } catch (e: any) {
    console.error("notion lead failed", sid, e?.name === "AbortError" || e?.name === "TimeoutError" ? "timeout" : "error");
    return false;
  } finally {
    st.notionSending = false;
  }
}
