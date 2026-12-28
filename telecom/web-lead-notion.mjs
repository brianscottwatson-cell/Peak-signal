/**
 * Website and quote-form leads -> Notion ("Peak Leads" database).
 *
 * Same secrets as the phone agent, read on each submission:
 *   NOTION_TOKEN     integration secret, shared with the Peak Leads database
 *   NOTION_LEADS_DB  database id
 * Missing either one skips the Notion write. A Notion error is logged and never thrown.
 *
 * POST /api/web-lead is the primary destination for website forms. A 200 means
 * the lead was stored in Notion, or Formspree accepted it after Notion missed.
 * Formspree is the fallback only. A successful Notion write never posts there.
 *
 * Attribution properties are rich text on Peak Leads:
 *   UTM source, UTM medium, UTM campaign, UTM content, UTM term,
 *   GCLID, FBCLID, Landing page, Referrer.
 * The create sends them. If Notion rejects the page because a property
 * is missing, one retry writes the same lead without them and keeps the
 * values in Summary, which already exists.
 *
 * /business-internet-quote has no name or phone. That form still saves:
 * title is the email, or the business address when the email is missing,
 * Need is "Business internet quote", and the address is in Summary.
 * Other forms keep the same identity check as before.
 */
import { clip, validEmail, validPhone } from "../static-site/contact-rules.mjs";

/** Last-resort inbox when Notion does not store the lead. Public form id, not a secret. */
export const FORMSPREE_FALLBACK = "https://formspree.io/f/mgobgrlr";

const NOTION_API = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";
/** Same outbound header as voice/brotli-guard.ts SAFE_ACCEPT_ENCODING. */
const SAFE_ACCEPT_ENCODING = "gzip, identity";
const TEXT_LIMIT = 2000;
const TIMEOUT_MS = 8000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 20;

/** Form field -> Peak Leads rich text property. */
export const ATTRIBUTION_PROPERTIES = [
  ["utm_source", "UTM source"],
  ["utm_medium", "UTM medium"],
  ["utm_campaign", "UTM campaign"],
  ["utm_content", "UTM content"],
  ["utm_term", "UTM term"],
  ["gclid", "GCLID"],
  ["fbclid", "FBCLID"],
  ["landing_page", "Landing page"],
  ["referrer", "Referrer"],
];

const ATTR_LIMIT = {
  gclid: 500,
  fbclid: 500,
  referrer: 500,
  landing_page: 200,
};

const hits = new Map();

function richText(value) {
  const content = clip(value, TEXT_LIMIT);
  if (!content) return null;
  return { rich_text: [{ type: "text", text: { content } }] };
}

function normalizeWebsite(raw) {
  let s = clip(raw, 200);
  if (!s || /\s/.test(s) || s.includes("@")) return "";
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {
    if (!/^[^\s@]+\.[^\s@]+$/.test(s)) return "";
    s = `https://${s}`;
  }
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname)) return "";
    return s.length <= TEXT_LIMIT ? s : "";
  } catch {
    return "";
  }
}

function serviceAddress(fields) {
  const formatted = clip(fields.service_address || fields.business_address || fields.formatted, 300);
  if (formatted) return formatted;
  return [fields.street, fields.city, fields.region, fields.postal]
    .map((part) => clip(part, 80))
    .filter(Boolean)
    .join(", ");
}

/** Plain lead fields from either a short form or a telecom quote body. */
export function normalizeLead(fields) {
  const src = fields && typeof fields === "object" ? fields : {};
  const joined = `${clip(src.firstName, 60)} ${clip(src.lastName, 60)}`.trim();
  const name = clip(src.name || joined, 120);
  const business = clip(src.business_name || src.business || src.company, 160);
  const email = clip(src.email, 120);
  const phone = clip(src.phone, 40);
  const formId = clip(src.form_id, 80);
  let need = clip(src.help_with || src.path || src.interest, 200);
  if (!need && formId === "business-internet-quote") need = "Business internet quote";
  const note = clip(src.message || src.notes || src.problem || src.help, 1800);
  const address = serviceAddress(src);
  const moveInDate = clip(src.move_in_date, 80);
  const attribution = {};
  for (const [key] of ATTRIBUTION_PROPERTIES) {
    attribution[key] = clip(src[key], ATTR_LIMIT[key] || 200);
  }
  return {
    name,
    business,
    email: validEmail(email) ? email : "",
    phone: validPhone(phone) ? phone : "",
    website: normalizeWebsite(src.website),
    need,
    note,
    address,
    moveInDate,
    formId,
    page: clip(src.page, 200),
    town: clip(src.town, 80),
    attribution,
    honeypot: clip(src._gotcha, 200),
  };
}

function attributionLines(lead) {
  return ATTRIBUTION_PROPERTIES
    .map(([key, label]) => (lead.attribution[key] ? `${label}: ${lead.attribution[key]}` : ""))
    .filter(Boolean);
}

function summaryText(lead, includeAttribution) {
  const lines = [];
  if (lead.formId) lines.push(`Form: ${lead.formId}`);
  if (lead.page) lines.push(`Page: ${lead.page}`);
  if (lead.town) lines.push(`Town: ${lead.town}`);
  if (lead.address) lines.push(`Service address: ${lead.address}`);
  if (lead.moveInDate) lines.push(`Move-in date: ${lead.moveInDate}`);
  if (lead.note) lines.push(lead.note);
  if (includeAttribution) lines.push(...attributionLines(lead));
  return clip(lines.join("\n"), TEXT_LIMIT);
}

function pageProperties(lead, includeAttribution) {
  const title = lead.name || lead.business || lead.email || lead.phone || lead.address || "Website lead";
  const props = {
    Name: { title: [{ type: "text", text: { content: clip(title, TEXT_LIMIT) } }] },
    Source: { select: { name: "Web form" } },
    Status: { select: { name: "Needs follow-up" } },
    "Call time": { date: { start: new Date().toISOString() } },
  };
  const text = (key, value) => {
    const block = richText(value);
    if (block) props[key] = block;
  };
  text("Business", lead.business);
  text("Need", lead.need);
  // Summary already exists. Attribution stays here when the rich text
  // columns are not on the database yet (the retry omits those columns).
  text("Summary", summaryText(lead, true));
  if (lead.phone) props.Phone = { phone_number: lead.phone };
  if (lead.email) props.Email = { email: lead.email };
  if (lead.website) props.Website = { url: lead.website };
  if (includeAttribution) {
    for (const [key, label] of ATTRIBUTION_PROPERTIES) text(label, lead.attribution[key]);
  }
  return props;
}

function pageChildren(lead) {
  const lines = attributionLines(lead);
  const text = lines.length ? lines.join("\n") : "Website form";
  const block = richText(text);
  return block ? [{ object: "block", type: "paragraph", paragraph: block }] : [];
}

function hasIdentity(lead) {
  return Boolean(lead.name || lead.business || lead.email || lead.phone);
}

async function errorCode(res) {
  try {
    const body = await res.json();
    return typeof body?.code === "string" && /^[a-z_]{1,64}$/.test(body.code) ? body.code : "-";
  } catch {
    return "-";
  }
}

async function postPage(fetchImpl, token, db, properties, children, deadline) {
  return fetchImpl(`${NOTION_API}/pages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
      Accept: "application/json",
      "Accept-Encoding": SAFE_ACCEPT_ENCODING,
    },
    body: JSON.stringify({
      parent: { database_id: db },
      properties,
      children,
    }),
    signal: deadline,
  });
}

/**
 * Create one Peak Leads page. Resolves true only when Notion accepts the page.
 * Never throws.
 */
export async function createWebNotionLead(fields, options = {}) {
  const lead = normalizeLead(fields);
  if (lead.honeypot) return false;
  if (lead.formId === "business-internet-quote") {
    if (!lead.email || !lead.address) return false;
  } else if (!hasIdentity(lead)) return false;
  const env = options.env || process.env;
  const token = String(env.NOTION_TOKEN || "").trim();
  const db = String(env.NOTION_LEADS_DB || "").trim();
  if (!token || !db) {
    console.log("notion web lead skipped — NOTION_TOKEN or NOTION_LEADS_DB not set");
    return false;
  }
  const fetchImpl = options.fetch || globalThis.fetch;
  const deadline = AbortSignal.timeout(options.timeoutMs ?? TIMEOUT_MS);
  try {
    const children = pageChildren(lead);
    let res = await postPage(fetchImpl, token, db, pageProperties(lead, true), children, deadline);
    if (!res.ok && (await errorCode(res)) === "validation_error") {
      console.log("notion web lead retried without attribution properties");
      res = await postPage(fetchImpl, token, db, pageProperties(lead, false), children, deadline);
    }
    if (!res.ok) {
      console.error("notion web lead failed", res.status, await errorCode(res));
      return false;
    }
    console.log("notion web lead saved");
    return true;
  } catch (err) {
    const name = err && err.name;
    console.error("notion web lead failed", name === "AbortError" || name === "TimeoutError" ? "timeout" : "error");
    return false;
  }
}

/** Quote record plus the posted body, for the telecom form. */
export function quoteLeadFields(body, record) {
  const src = body && typeof body === "object" ? body : {};
  const row = record && typeof record === "object" ? record : {};
  return {
    ...src,
    form_id: "telecom-quote",
    page: src.page || "/telecom",
    name: row.contactName || src.name || "",
    business_name: row.company || src.business || src.business_name || "",
    email: row.contactEmail || src.email || "",
    phone: row.contactPhone || src.phone || "",
    website: row.website || src.website || "",
    help_with: row.path || src.path || src.help_with || "",
    message: row.notes || src.notes || src.message || "",
    service_address: row.formatted || src.service_address || "",
  };
}

function allow(ip, now) {
  const key = String(ip || "unknown");
  const recent = (hits.get(key) || []).filter((at) => now - at < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    const oldest = hits.keys().next().value;
    hits.delete(oldest);
  }
  return true;
}

function leadAccepted(lead) {
  if (lead.formId === "business-internet-quote") return Boolean(lead.email && lead.address);
  return hasIdentity(lead);
}

async function postFormspreeFallback(fields, options = {}) {
  const fetchImpl = options.fetch || globalThis.fetch;
  const src = fields && typeof fields === "object" ? fields : {};
  const payload = {};
  for (const [key, value] of Object.entries(src)) {
    if (value == null || key === "_gotcha") continue;
    payload[key] = typeof value === "object" ? JSON.stringify(value) : String(value);
  }
  if (!payload._subject) payload._subject = "Peak Signal website lead";
  try {
    const res = await fetchImpl(FORMSPREE_FALLBACK, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res && res.ok) {
      console.log("web lead saved via formspree fallback");
      return true;
    }
    console.error("web lead formspree fallback failed", res ? res.status : "error");
    return false;
  } catch {
    console.error("web lead formspree fallback failed", "error");
    return false;
  }
}

/**
 * HTTP result for POST /api/web-lead.
 * 200 only when Notion stored the lead, or Formspree accepted the fallback.
 * A Notion miss with a failed fallback is 502 so the form can retry.
 */
export async function saveWebLead(fields, options = {}) {
  const lead = normalizeLead(fields);
  if (lead.honeypot) return { status: 200, body: { ok: true } };
  if (!allow(options.ip, options.now || Date.now())) return { status: 429, body: { ok: false } };
  if (!leadAccepted(lead)) return { status: 400, body: { ok: false } };
  if (await createWebNotionLead(fields, options)) return { status: 200, body: { ok: true } };
  if (await postFormspreeFallback(fields, options)) return { status: 200, body: { ok: true } };
  return { status: 502, body: { ok: false } };
}
