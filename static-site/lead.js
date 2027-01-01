/**
 * Lead measurement for getpeaksignal.com.
 * Events (mark as key events in GA4 property 565908050, measurement ID G-KKCMQKGMM3):
 *   generate_lead, click_to_call, book_call
 * Parameters on every event: form_id, page, town, transport_type.
 * See docs/ga4-events.md.
 *
 * Add ?ps_debug=1 to print each event in the console and in a panel on the page.
 */
import { clip, validEmail, validPhone } from "./contact-rules.mjs";

export const ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
export const CONTEXT_KEYS = ["landing_page", "referrer"];
export const TRACK_KEYS = [...ATTR_KEYS, ...CONTEXT_KEYS];
export const WEB_LEAD_URL = "/api/web-lead";
const STORE = "ps_attr";
const ATTR_LIMIT = { gclid: 500, fbclid: 500, referrer: 500 };
const QUOTE_PAGE = "/business-internet-quote";
const QUOTE_VARIANT_CONTENT = new Set(["qp-b-compare", "qp-c-compare"]);
const QUOTE_C_BUTTON = "Email me a quick quote";
const QUOTE_C_SENDING = "Sending…";

export const MESSAGES = {
  name: "Enter your name.",
  business: "Enter the business name.",
  email: "Enter an email address.",
  phone: "Enter a phone number with at least 10 digits.",
  help: "Select what you want help with.",
  consent: "Check the box: Peak Signal may contact me about this request.",
  address: "Enter the business address.",
  sent: "Thanks. Peak Signal has your note.",
  failed: "We could not send that. Try again.",
};

export function pagePath(pathname) {
  let path = String(pathname || "/");
  try {
    path = decodeURIComponent(path);
  } catch {
    /* keep the raw path */
  }
  const query = path.indexOf("?");
  if (query >= 0) path = path.slice(0, query);
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (!path.startsWith("/")) path = `/${path}`;
  return path || "/";
}

export function townFromPath(pathname) {
  const path = pagePath(pathname);
  const town = /^\/ai-automation-([a-z0-9-]+)-colorado$/.exec(path);
  if (town) return town[1];
  if (path === "/") return "homepage";
  if (path === "/grok") return "grok";
  return "";
}

export function eventForHref(href) {
  const raw = String(href || "").trim();
  if (!raw) return null;
  if (/^tel:/i.test(raw)) return "click_to_call";
  try {
    const url = new URL(raw, "https://getpeaksignal.com");
    if (url.protocol === "tel:") return "click_to_call";
    const host = url.hostname.toLowerCase();
    if (host === "calendly.com" || host.endsWith(".calendly.com")) return "book_call";
  } catch {
    return null;
  }
  return null;
}

export function normalizeWebsite(value) {
  const v = String(value || "").trim();
  if (v && !/^[a-z][a-z0-9+.-]*:\/\//i.test(v) && /^[^\s@]+\.[^\s@]+$/.test(v)) return `https://${v}`;
  return v;
}

function clipAttr(key, value) {
  return String(value || "").trim().slice(0, ATTR_LIMIT[key] || 200);
}

function cleanReferrer(value) {
  const raw = clipAttr("referrer", value);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return raw;
  } catch {
    return "";
  }
}

/**
 * First-touch campaign values for this tab. A key already stored is kept.
 * landing_page and referrer are taken from the first page of the tab, so a
 * later click from the ad landing page to the form does not replace them.
 * context: { landingPage, referrer }.
 */
export function readAttribution(search, storedJson, context) {
  let stored = {};
  try {
    const parsed = JSON.parse(storedJson || "{}");
    if (parsed && typeof parsed === "object") stored = parsed;
  } catch {
    stored = {};
  }
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const ctx = context || {};
  const values = {};
  let changed = false;
  const touched = stored._touch === "1";
  for (const key of ATTR_KEYS) {
    const kept = typeof stored[key] === "string" ? stored[key] : "";
    const incoming = clipAttr(key, params.get(key) || "");
    const next = kept || incoming;
    if (next) values[key] = next;
    if (next !== kept) changed = true;
  }
  if (!touched) {
    const landing = clipAttr("landing_page", ctx.landingPage || "");
    const referrer = cleanReferrer(ctx.referrer || "");
    if (landing) values.landing_page = landing;
    if (referrer) values.referrer = referrer;
    changed = true;
  } else {
    for (const key of CONTEXT_KEYS) {
      const kept = typeof stored[key] === "string" ? stored[key] : "";
      if (kept) values[key] = kept;
    }
  }
  const saved = { _touch: "1" };
  for (const key of TRACK_KEYS) if (values[key]) saved[key] = values[key];
  return { values, changed: changed || !touched, json: JSON.stringify(saved) };
}

/**
 * On /business-internet-quote the page shown is keyed by the current URL.
 * A utm_content already stored in the tab must not hide that variant.
 * Other attribution keys stay first-touch.
 */
export function shownQuoteUtmContent(pathname, search, storedContent) {
  if (pagePath(pathname) !== QUOTE_PAGE) return storedContent || "";
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const incoming = clipAttr("utm_content", params.get("utm_content") || "");
  if (incoming) return incoming;
  const kept = String(storedContent || "");
  if (QUOTE_VARIANT_CONTENT.has(kept)) return "";
  return kept;
}

function applyShownQuoteContent(win, values) {
  const next = { ...values };
  const shown = shownQuoteUtmContent(
    win.location && win.location.pathname,
    win.location && win.location.search,
    next.utm_content || "",
  );
  if (shown) next.utm_content = shown;
  else delete next.utm_content;
  return next;
}

export function calendlyScheduled(origin, data) {
  let host = "";
  try {
    host = new URL(origin).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (host !== "calendly.com" && !host.endsWith(".calendly.com")) return null;
  let payload = data;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      return null;
    }
  }
  if (!payload || payload.event !== "calendly.event_scheduled") return null;
  const uri = payload.payload && payload.payload.event && payload.payload.event.uri;
  return { link_url: uri ? String(uri) : "" };
}

function named(form, name) {
  if (!form.elements || !form.elements.namedItem) return null;
  return form.elements.namedItem(name);
}

export function fieldProblems(form) {
  const field = (name) => named(form, name);
  const present = (name) => field(name) != null;
  const problems = [];
  // A control that is not on the form is not required. The short forms
  // still include name, business, phone, help, and consent, so those stay required.
  if (present("name") && !clip(field("name")?.value, 120)) problems.push(MESSAGES.name);
  if (present("business_name") && !clip(field("business_name")?.value, 160)) problems.push(MESSAGES.business);
  if (present("email") && !validEmail(clip(field("email")?.value, 120))) problems.push(MESSAGES.email);
  if (present("phone") && !validPhone(clip(field("phone")?.value, 32))) problems.push(MESSAGES.phone);
  if (present("help_with") && !clip(field("help_with")?.value, 80)) problems.push(MESSAGES.help);
  const consent = field("consent");
  if (consent && !consent.checked) problems.push(MESSAGES.consent);
  if (present("business_address") && !clip(field("business_address")?.value, 300)) problems.push(MESSAGES.address);
  return problems;
}

function debugOn(win) {
  try {
    const search = win.location && win.location.search ? win.location.search : "";
    if (/(?:^|[?&])ps_debug=1(?:&|$)/.test(search)) return true;
    return win.localStorage && win.localStorage.getItem("ps_debug") === "1";
  } catch {
    return false;
  }
}

function formatParams(params) {
  const parts = ["form_id", "page", "town"].map((key) => `${key}=${params[key] || ""}`);
  if (params.link_url) parts.push(`link_url=${params.link_url}`);
  if (params.booking_status) parts.push(`booking_status=${params.booking_status}`);
  parts.push(`transport_type=${params.transport_type || "beacon"}`);
  return parts.join(" ");
}

function remember(win, doc, name, params) {
  const list = (win.__PEAK_EVENTS = win.__PEAK_EVENTS || []);
  list.push({ event: name, params });
  if (!debugOn(win)) return;
  if (win.console && win.console.info) win.console.info("[peak-signal]", name, params);
  if (!doc || !doc.body || !doc.createElement) return;
  let panel = doc.getElementById && doc.getElementById("ps-debug-log");
  if (!panel) {
    panel = doc.createElement("pre");
    panel.id = "ps-debug-log";
    panel.setAttribute("aria-hidden", "true");
    panel.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;max-height:38vh;overflow:auto;z-index:9999;margin:0;background:#09090b;color:#e4e4e7;border:1px solid #3f3f46;border-radius:12px;padding:8px 12px;font:12px/1.45 ui-monospace,monospace;white-space:pre-wrap";
    doc.body.appendChild(panel);
  }
  panel.textContent += `${name} ${formatParams(params)}\n`;
}

function send(win, doc, name, extra) {
  const path = pagePath(win.location && win.location.pathname);
  const params = {
    form_id: extra && extra.form_id != null ? String(extra.form_id) : "",
    page: extra && extra.page != null ? String(extra.page) : path,
    town: extra && extra.town != null ? String(extra.town) : townFromPath(path),
    transport_type: "beacon",
  };
  if (extra && extra.link_url) params.link_url = String(extra.link_url);
  if (extra && extra.booking_status) params.booking_status = String(extra.booking_status);
  if (extra && extra.link_location) params.link_location = String(extra.link_location);
  if (extra && extra.tier) params.tier = String(extra.tier);
  remember(win, doc, name, params);
  if (typeof win.gtag === "function") {
    try {
      win.gtag("event", name, params);
    } catch {
      /* the debug log still has the event */
    }
  }
  // Meta Pixel (1819688889287989): standard Lead event beside GA4 generate_lead. No parameters, so no PII.
  if (name === "generate_lead" && typeof win.fbq === "function") {
    try {
      win.fbq("track", "Lead");
    } catch {
      /* the GA4 event above is unaffected */
    }
  }
}

function loadAttribution(win) {
  let raw = "{}";
  try {
    raw = (win.sessionStorage && win.sessionStorage.getItem(STORE)) || "{}";
  } catch {
    raw = "{}";
  }
  const doc = win.document;
  const attr = readAttribution(win.location && win.location.search, raw, {
    landingPage: pagePath(win.location && win.location.pathname),
    referrer: doc && doc.referrer ? doc.referrer : "",
  });
  if (attr.changed) {
    try {
      win.sessionStorage.setItem(STORE, attr.json);
    } catch {
      /* the hidden fields still get this page's URL params */
    }
  }
  return applyShownQuoteContent(win, attr.values);
}

function ensureHidden(doc, form) {
  if (!doc || !doc.createElement || !form.appendChild) return;
  for (const key of TRACK_KEYS) {
    if (named(form, key)) continue;
    const input = doc.createElement("input");
    input.setAttribute("type", "hidden");
    input.setAttribute("name", key);
    input.value = "";
    form.appendChild(input);
  }
}

function fillHidden(form, win, values) {
  const path = pagePath(win.location && win.location.pathname);
  const page = named(form, "page");
  const town = named(form, "town");
  if (page) page.value = path;
  if (town && !String(town.value || "").trim()) town.value = townFromPath(path);
  for (const key of TRACK_KEYS) {
    const input = named(form, key);
    if (!input) continue;
    if (key === "utm_content" && pagePath(win.location && win.location.pathname) === QUOTE_PAGE) {
      input.value = values[key] || "";
      continue;
    }
    if (!String(input.value || "").trim() && values[key]) input.value = values[key];
  }
}

function decorateCalendly(anchor, values) {
  try {
    const url = new URL(anchor.href);
    const host = url.hostname.toLowerCase();
    if (host !== "calendly.com" && !host.endsWith(".calendly.com")) return;
    for (const key of ATTR_KEYS) {
      if (values[key] && !url.searchParams.get(key)) url.searchParams.set(key, values[key]);
    }
    anchor.href = url.toString();
  } catch {
    /* leave the link unchanged */
  }
}

function show(el, on) {
  if (!el) return;
  el.hidden = !on;
  if (el.setAttribute) {
    if (on) el.removeAttribute("hidden");
    else el.setAttribute("hidden", "");
  }
}

function isQuoteCForm(form) {
  return Boolean(form && form.getAttribute && form.getAttribute("data-ps-quote-variant") === "c");
}

function setFieldState(field, errorEl, invalid) {
  if (!field) return;
  if (invalid) {
    if (field.setAttribute) {
      field.setAttribute("aria-invalid", "true");
      if (errorEl && errorEl.id) field.setAttribute("aria-describedby", errorEl.id);
    }
  } else if (field.removeAttribute) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
  show(errorEl, invalid);
}

function quoteCFieldErrors(form) {
  const address = named(form, "business_address");
  const email = named(form, "email");
  const addressBad = !clip(address && address.value, 300);
  const emailBad = !validEmail(clip(email && email.value, 120));
  return { address, email, addressBad, emailBad };
}

function handleQuoteCSubmit(doc, form, win, event) {
  event.preventDefault();
  const trap = named(form, "_gotcha");
  const success = doc.getElementById(`${form.id}-success`);
  const failed = doc.getElementById(`${form.id}-error`);
  if (trap && String(trap.value || "").trim()) {
    show(form, false);
    show(success, true);
    return;
  }
  const addressError = doc.getElementById(`${form.id}-address-error`);
  const emailError = doc.getElementById(`${form.id}-email-error`);
  const { address, email, addressBad, emailBad } = quoteCFieldErrors(form);
  setFieldState(address, addressError, addressBad);
  setFieldState(email, emailError, emailBad);
  if (addressBad || emailBad) {
    show(failed, false);
    const first = addressBad ? address : email;
    if (first && first.focus) first.focus();
    return;
  }
  show(failed, false);
  const button = form.querySelector ? form.querySelector('[type="submit"]') : null;
  if (button) {
    button.disabled = true;
    button.textContent = QUOTE_C_SENDING;
  }
  const id = formIdOf(form);
  const town = townOf(form, win);
  const record = leadRecord(doc, form, win);
  postWebLead(win, record)
    .then((ok) => {
      if (!ok) throw new Error("form");
      send(win, doc, "generate_lead", { form_id: id, town });
      show(form, false);
      show(success, true);
      if (success && success.focus) success.focus();
    })
    .catch(() => {
      show(failed, true);
      if (button) {
        button.disabled = false;
        button.textContent = QUOTE_C_BUTTON;
      }
    });
}

function prepareFields(form) {
  const website = named(form, "website");
  if (website) website.value = normalizeWebsite(clip(website.value, 200));
  for (const [name, max] of [
    ["name", 120],
    ["business_name", 160],
    ["email", 120],
    ["phone", 32],
    ["message", 2000],
    ["help_with", 80],
    ["business_address", 300],
    ["move_in_date", 80],
  ]) {
    const input = named(form, name);
    if (input && input.type !== "checkbox") input.value = clip(input.value, max);
  }
}

function formIdOf(form) {
  return form.getAttribute("data-ps-form-id") || (named(form, "form_id") && named(form, "form_id").value) || "";
}

function townOf(form, win) {
  const input = named(form, "town");
  const written = input && String(input.value || "").trim();
  if (written) return written;
  return townFromPath(win.location && win.location.pathname);
}

const RECORD_FIELDS = [
  "_subject", "_gotcha", "form_id", "page", "town", "source",
  ...TRACK_KEYS,
  "name", "business_name", "business", "business_address", "move_in_date", "email", "phone", "website",
  "help_with", "help", "message", "problem", "interest", "notes", "consent",
  "timeline", "team_size", "sms_consent",
];

function controlValue(input) {
  if (!input) return "";
  if (typeof input.length === "number" && input[0] && input[0].getAttribute) {
    const picked = [];
    for (let i = 0; i < input.length; i++) {
      if (input[i].checked) picked.push(String(input[i].value || ""));
    }
    return picked.join(", ");
  }
  const type = String(input.type || input.getAttribute?.("type") || "");
  if (type === "checkbox") return input.checked ? String(input.value || "yes") : "";
  return String(input.value || "");
}

function leadRecord(doc, form, win) {
  const values = loadAttribution(win);
  ensureHidden(doc, form);
  fillHidden(form, win, values);
  const data = {};
  for (const name of RECORD_FIELDS) {
    const input = named(form, name);
    if (!input) continue;
    if (typeof input.length === "number" && input[0] && input[0].getAttribute) {
      const value = controlValue(input);
      if (value) data[name] = value;
      continue;
    }
    const type = String(input.type || input.getAttribute?.("type") || "");
    if (type === "checkbox") {
      if (input.checked) data[name] = input.value || "yes";
      continue;
    }
    data[name] = input.value || "";
  }
  for (const key of TRACK_KEYS) {
    if (!data[key] && values[key]) data[key] = values[key];
    if (data[key] == null) data[key] = "";
  }
  return data;
}

function postWebLead(win, data) {
  if (!data || String(data._gotcha || "").trim()) return Promise.resolve(true);
  const fetchImpl = win.fetch;
  if (typeof fetchImpl !== "function") return Promise.resolve(false);
  return Promise.resolve()
    .then(() => fetchImpl(WEB_LEAD_URL, {
      method: "POST",
      keepalive: true,
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }))
    .then((res) => Boolean(res && res.ok))
    .catch(() => false);
}

export function install(doc, win) {
  if (!doc || !win || win.__peakLeadInstalled) return;
  win.__peakLeadInstalled = true;
  win.__PEAK_EVENTS = win.__PEAK_EVENTS || [];
  const attribution = loadAttribution(win);
  const forms = doc.querySelectorAll ? doc.querySelectorAll("form") : [];
  for (const form of forms) {
    ensureHidden(doc, form);
    fillHidden(form, win, attribution);
  }

  win.peakSignalTrack = function peakSignalTrack(name, extra) {
    send(win, doc, name, extra || {});
  };
  win.peakSignalAttribution = function peakSignalAttribution() {
    return loadAttribution(win);
  };
  win.peakSignalSaveLead = function peakSignalSaveLead(fieldsOrForm) {
    if (fieldsOrForm && fieldsOrForm.elements && fieldsOrForm.elements.namedItem) {
      prepareFields(fieldsOrForm);
      return postWebLead(win, leadRecord(doc, fieldsOrForm, win));
    }
    return postWebLead(win, fieldsOrForm || {});
  };

  doc.addEventListener("click", (event) => {
    const node = event.target;
    const anchor = node && node.closest ? node.closest("a") : null;
    if (!anchor) return;
    const href = anchor.getAttribute("href") || "";
    const custom = anchor.getAttribute("data-ps-event");
    const location = anchor.getAttribute("data-ps-location") || "";
    if (custom === "demo_call") {
      send(win, doc, "demo_call_click", { form_id: "", link_url: anchor.href || href, link_location: location });
      return;
    }
    if (custom === "scoping") {
      send(win, doc, "scoping_cta_click", { form_id: "", link_url: anchor.href || href, link_location: location });
      return;
    }
    if (custom === "pricing_tier") {
      send(win, doc, "pricing_tier_click", {
        form_id: "",
        link_url: anchor.href || href,
        link_location: location,
        tier: anchor.getAttribute("data-ps-tier") || "",
      });
      return;
    }
    const kind = eventForHref(href);
    if (!kind) return;
    if (kind === "book_call") decorateCalendly(anchor, attribution);
    send(win, doc, kind, {
      form_id: "",
      link_url: anchor.href || href,
      booking_status: kind === "book_call" ? "click" : "",
      link_location: location,
    });
  });

  win.addEventListener("message", (event) => {
    const scheduled = calendlyScheduled(event.origin, event.data);
    if (!scheduled) return;
    send(win, doc, "book_call", {
      form_id: "",
      link_url: scheduled.link_url,
      booking_status: "scheduled",
    });
  });

  doc.addEventListener("submit", (event) => {
    const form = event.target;
    if (!form || !form.getAttribute || form.getAttribute("data-ps-lead") == null) return;
    const mode = form.getAttribute("data-ps-lead");
    fillHidden(form, win, loadAttribution(win));
    prepareFields(form);
    const trap = named(form, "_gotcha");
    if (trap && String(trap.value || "").trim()) {
      event.preventDefault();
      if (mode === "ajax") {
        show(form, false);
        show(doc.getElementById(`${form.id}-success`), true);
      }
      return;
    }
    const id = formIdOf(form);
    const town = townOf(form, win);
    if (mode !== "ajax") {
      postWebLead(win, leadRecord(doc, form, win)).then((ok) => {
        if (ok) send(win, doc, "generate_lead", { form_id: id, town });
      });
      return;
    }
    event.preventDefault();
    if (isQuoteCForm(form)) {
      handleQuoteCSubmit(doc, form, win, event);
      return;
    }
    const invalid = doc.getElementById(`${form.id}-invalid`);
    const failed = doc.getElementById(`${form.id}-error`);
    const success = doc.getElementById(`${form.id}-success`);
    const problems = fieldProblems(form);
    if (problems.length) {
      if (invalid) invalid.textContent = problems.join(" ");
      show(invalid, true);
      show(failed, false);
      if (invalid && invalid.focus) invalid.focus();
      return;
    }
    show(invalid, false);
    show(failed, false);
    const button = form.querySelector ? form.querySelector('[type="submit"]') : null;
    if (button) button.disabled = true;
    const record = leadRecord(doc, form, win);
    postWebLead(win, record)
      .then((ok) => {
        if (!ok) throw new Error("form");
        send(win, doc, "generate_lead", { form_id: id, town });
        show(form, false);
        show(success, true);
        if (success && success.focus) success.focus();
      })
      .catch(() => {
        show(failed, true);
        if (button) button.disabled = false;
      });
  });
}

if (typeof document !== "undefined" && typeof document.querySelectorAll === "function") {
  install(document, globalThis);
}
