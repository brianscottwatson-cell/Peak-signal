import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FORM_ACTION, HELP_OPTIONS, internetQuoteForm, leadFormSection } from "./lead-form.mjs";
import {
  ATTR_KEYS,
  MESSAGES,
  WEB_LEAD_URL,
  calendlyScheduled,
  eventForHref,
  fieldProblems,
  install,
  normalizeWebsite,
  pagePath,
  readAttribution,
  townFromPath,
} from "../static-site/lead.js";
import { createWebNotionLead } from "../telecom/web-lead-notion.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function walkHtml(dir, out = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, name.name);
    if (name.isDirectory()) walkHtml(abs, out);
    else if (name.name.endsWith(".html")) out.push(abs);
  }
  return out;
}
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("town and page values follow the public path", () => {
  assert.equal(pagePath("/"), "/");
  assert.equal(pagePath("/contact/"), "/contact");
  assert.equal(townFromPath("/"), "homepage");
  assert.equal(townFromPath("/contact"), "");
  assert.equal(townFromPath("/grok"), "grok");
  assert.equal(townFromPath("/ai-automation-delta-colorado"), "delta");
  assert.equal(townFromPath("/ai-automation-glenwood-springs-colorado"), "glenwood-springs");
  assert.equal(townFromPath("/ai-automation-evergreen-colorado/"), "evergreen");
  assert.equal(eventForHref("tel:+19706605088"), "click_to_call");
  assert.equal(eventForHref("TEL:+19706605088"), "click_to_call");
  assert.equal(eventForHref("https://calendly.com/hello-peaksignal/30min"), "book_call");
  assert.equal(eventForHref("https://calendly.com/hello-peaksignal/30min?utm_source=ad"), "book_call");
  assert.equal(eventForHref("mailto:hello.peaksignal@gmail.com"), null);
  assert.equal(eventForHref("/contact"), null);
  assert.equal(normalizeWebsite("shop.example"), "https://shop.example");
  assert.equal(normalizeWebsite("https://shop.example"), "https://shop.example");
  assert.equal(normalizeWebsite("not a domain"), "not a domain");
});

test("attribution keeps the first UTM and gclid in the tab", () => {
  const first = readAttribution("?utm_source=google&gclid=abc&utm_campaign=towns", "{}");
  assert.equal(first.changed, true);
  assert.deepEqual(first.values, { utm_source: "google", utm_campaign: "towns", gclid: "abc" });
  const second = readAttribution("?utm_source=later&utm_medium=email", first.json);
  assert.equal(second.values.utm_source, "google");
  assert.equal(second.values.utm_medium, "email");
  assert.equal(second.values.gclid, "abc");
  assert.equal(ATTR_KEYS.includes("fbclid"), true);
  const landed = readAttribution(
    "?utm_source=google&utm_medium=cpc&utm_campaign=cre&utm_content=ad&utm_term=kw&fbclid=FB1",
    "{}",
    { landingPage: "/technology-advisor", referrer: "https://www.google.com/" },
  );
  const moved = readAttribution("?utm_source=meta&utm_medium=paid_social", landed.json, {
    landingPage: "/telecom",
    referrer: "https://getpeaksignal.com/technology-advisor",
  });
  assert.equal(moved.values.utm_source, "google");
  assert.equal(moved.values.utm_medium, "cpc");
  assert.equal(moved.values.fbclid, "FB1");
  assert.equal(moved.values.landing_page, "/technology-advisor");
  assert.equal(moved.values.referrer, "https://www.google.com/");
});

test("a Calendly scheduled message is accepted only from Calendly", () => {
  const data = { event: "calendly.event_scheduled", payload: { event: { uri: "https://calendly.com/e/1" } } };
  assert.deepEqual(calendlyScheduled("https://calendly.com", data), { link_url: "https://calendly.com/e/1" });
  assert.equal(calendlyScheduled("https://getpeaksignal.com", data), null);
  assert.equal(calendlyScheduled("https://calendly.com", { event: "calendly.page_height" }), null);
});

function memory() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

function matches(node, sel) {
  if (sel === "form") return node.tagName === "FORM";
  if (sel === "a") return node.tagName === "A";
  if (sel.startsWith("#")) return node.id === sel.slice(1);
  if (sel === "[data-ps-lead]") return node.getAttribute("data-ps-lead") != null;
  if (sel === '[type="submit"]') return node.getAttribute("type") === "submit";
  return false;
}

function createNode(tag) {
  const node = {
    tagName: tag.toUpperCase(),
    id: "",
    type: "",
    value: "",
    checked: false,
    hidden: false,
    disabled: false,
    href: "",
    action: "",
    textContent: "",
    attrs: {},
    children: [],
    parentNode: null,
    style: {},
    listeners: {},
    appendChild(child) {
      child.parentNode = node;
      node.children.push(child);
      return child;
    },
    setAttribute(key, value) {
      node.attrs[key] = String(value);
      if (key === "id") node.id = String(value);
      if (key === "type") node.type = String(value);
      if (key === "href") node.href = String(value);
    },
    getAttribute(key) {
      return Object.prototype.hasOwnProperty.call(node.attrs, key) ? node.attrs[key] : null;
    },
    removeAttribute(key) {
      delete node.attrs[key];
    },
    addEventListener(type, fn) {
      (node.listeners[type] ||= []).push(fn);
    },
    dispatchEvent(event) {
      if (!event.target) event.target = node;
      for (const fn of node.listeners[event.type] || []) fn(event);
      if (!event.cancelBubble && node.parentNode) node.parentNode.dispatchEvent(event);
      return !event.defaultPrevented;
    },
    closest(sel) {
      let current = node;
      while (current) {
        if (current.matches && current.matches(sel)) return current;
        current = current.parentNode;
      }
      return null;
    },
    matches(sel) {
      return matches(node, sel);
    },
    querySelectorAll(sel) {
      const out = [];
      const walk = (parent) => {
        for (const child of parent.children) {
          if (child.matches(sel)) out.push(child);
          walk(child);
        }
      };
      walk(node);
      return out;
    },
    querySelector(sel) {
      return node.querySelectorAll(sel)[0] || null;
    },
    focus() {
      node.focused = true;
    },
  };
  return node;
}

function event(type, target) {
  return {
    type,
    target,
    cancelBubble: false,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    stopPropagation() {
      this.cancelBubble = true;
    },
  };
}

function mount({ search = "", pathname = "/", storage = null, referrer = "" } = {}) {
  const doc = createNode("#document");
  const body = createNode("body");
  doc.appendChild(body);
  doc.body = body;
  doc.createElement = (tag) => createNode(tag);
  doc.getElementById = (id) => {
    const all = [doc, ...walk(doc)];
    return all.find((node) => node.id === id) || null;
  };
  const win = {
    location: { pathname, search, href: `https://getpeaksignal.com${pathname}${search}` },
    sessionStorage: storage || memory(),
    document: { referrer },
    localStorage: memory(),
    listeners: {},
    gtagCalls: [],
    fbqCalls: [],
    fetches: [],
    console: { info() {} },
    addEventListener(type, fn) {
      (win.listeners[type] ||= []).push(fn);
    },
    fbq(...args) {
      win.fbqCalls.push(args);
    },
    gtag(kind, name, params) {
      win.gtagCalls.push({ kind, name, params });
    },
    fetch: async (url, init) => {
      win.fetches.push({ url, init });
      return { ok: true, status: 200 };
    },
  };
  return { doc, body, win };
}

function walk(node, out = []) {
  for (const child of node.children) {
    out.push(child);
    walk(child, out);
  }
  return out;
}

function addField(form, tag, attrs, extra = {}) {
  const node = createNode(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  Object.assign(node, extra);
  form.appendChild(node);
  return node;
}

function leadForm(doc, { mode = "ajax", id = "ps-lead-homepage", formId = "homepage", town = "homepage" } = {}) {
  const form = createNode("form");
  form.action = FORM_ACTION;
  form.id = id;
  form.setAttribute("id", id);
  form.setAttribute("data-ps-lead", mode);
  form.setAttribute("data-ps-form-id", formId);
  form.setAttribute("action", FORM_ACTION);
  form.elements = {
    namedItem: (name) => walk(form).find((node) => node.getAttribute("name") === name) || null,
  };
  const fields = ["_subject", "_gotcha", "form_id", "page", "town", ...ATTR_KEYS, "name", "business_name", "email", "phone", "website", "help_with", "message"];
  for (const name of fields) addField(form, "input", { name, type: name === "_gotcha" ? "text" : "hidden" });
  form.elements.namedItem("form_id").value = formId;
  form.elements.namedItem("page").value = "/";
  form.elements.namedItem("town").value = town;
  addField(form, "input", { name: "consent", type: "checkbox", value: "yes" });
  addField(form, "button", { type: "submit" });
  const invalid = createNode("p");
  invalid.id = `${id}-invalid`;
  invalid.hidden = true;
  const success = createNode("p");
  success.id = `${id}-success`;
  success.hidden = true;
  const failed = createNode("p");
  failed.id = `${id}-error`;
  failed.hidden = true;
  doc.body.appendChild(form);
  doc.body.appendChild(invalid);
  doc.body.appendChild(success);
  doc.body.appendChild(failed);
  return form;
}

function link(doc, href) {
  const anchor = createNode("a");
  anchor.setAttribute("href", href);
  anchor.href = href;
  const span = createNode("span");
  anchor.appendChild(span);
  doc.body.appendChild(anchor);
  return span;
}

test("clicks, a scheduled booking, and an accepted form emit the three events", async () => {
  const { doc, win } = mount({ search: "?utm_source=google&gclid=abc&ps_debug=1", pathname: "/ai-automation-delta-colorado" });
  const form = leadForm(doc, { formId: "town-delta", town: "delta", id: "ps-lead-town-delta" });
  install(doc, win);
  assert.equal(form.elements.namedItem("utm_source").value, "google");
  assert.equal(form.elements.namedItem("gclid").value, "abc");
  assert.equal(form.elements.namedItem("page").value, "/ai-automation-delta-colorado");

  link(doc, "tel:+19706605088").dispatchEvent(event("click"));
  const demo = link(doc, "tel:+19706605088");
  demo.parentNode.setAttribute("data-ps-event", "demo_call");
  demo.dispatchEvent(event("click"));
  const heard = win.__PEAK_EVENTS.filter((row) => row.event === "demo_call_click");
  assert.equal(heard.length, 1);
  assert.equal(win.__PEAK_EVENTS.filter((row) => row.event === "click_to_call").length, 1);
  const call = win.__PEAK_EVENTS.find((row) => row.event === "click_to_call");
  assert.ok(call, "click_to_call");
  assert.equal(call.params.page, "/ai-automation-delta-colorado");
  assert.equal(call.params.town, "delta");
  assert.equal(call.params.form_id, "");
  assert.equal(call.params.transport_type, "beacon");
  assert.equal(call.params.link_url, "tel:+19706605088");
  assert.equal(Object.hasOwn(call.params, "booking_status"), false);

  const book = link(doc, "https://calendly.com/hello-peaksignal/30min");
  book.dispatchEvent(event("click"));
  const anchor = book.parentNode;
  assert.match(anchor.href, /utm_source=google/);
  assert.match(anchor.href, /gclid=abc/);
  const booked = win.__PEAK_EVENTS.find((row) => row.event === "book_call" && row.params.booking_status === "click");
  assert.ok(booked, "book_call click");
  assert.equal(booked.params.town, "delta");

  for (const fn of win.listeners.message) {
    fn({ origin: "https://calendly.com", data: { event: "calendly.event_scheduled", payload: { event: { uri: "https://calendly.com/e/1" } } } });
  }
  const scheduled = win.__PEAK_EVENTS.find((row) => row.params.booking_status === "scheduled");
  assert.ok(scheduled, "book_call scheduled");
  assert.equal(scheduled.params.link_url, "https://calendly.com/e/1");
  assert.match(doc.getElementById("ps-debug-log").textContent, /click_to_call/);
  assert.match(doc.getElementById("ps-debug-log").textContent, /booking_status=scheduled/);

  const names = {
    name: "Ada",
    business_name: "North Shop",
    email: "ada@north.example",
    phone: "(970) 660-5088",
    website: "north.example",
    help_with: "Website",
    message: "After-hours calls",
  };
  for (const [name, value] of Object.entries(names)) form.elements.namedItem(name).value = value;
  form.elements.namedItem("consent").checked = true;
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const inbox = win.fetches.find((call) => call.url === FORM_ACTION);
  const noted = win.fetches.find((call) => call.url === WEB_LEAD_URL);
  assert.ok(inbox, "formspree");
  assert.ok(noted, "notion lead");
  assert.equal(inbox.init.body.get("website"), "https://north.example");
  assert.equal(inbox.init.body.get("town"), "delta");
  assert.equal(inbox.init.body.get("page"), "/ai-automation-delta-colorado");
  assert.equal(inbox.init.body.get("gclid"), "abc");
  assert.equal(inbox.init.body.get("utm_source"), "google");
  assert.equal(inbox.init.headers.Accept, "application/json");
  assert.equal(JSON.parse(noted.init.body).gclid, "abc");
  assert.equal(JSON.parse(noted.init.body).utm_source, "google");
  const lead = win.__PEAK_EVENTS.find((row) => row.event === "generate_lead");
  assert.ok(lead, "generate_lead");
  assert.equal(lead.params.form_id, "town-delta");
  assert.equal(lead.params.page, "/ai-automation-delta-colorado");
  assert.equal(lead.params.town, "delta");
  assert.equal(form.hidden, true);
  assert.equal(win.gtagCalls.some((call) => call.kind === "event" && call.name === "generate_lead"), true);
  assert.deepEqual(win.fbqCalls, [["track", "Lead"]], "Meta Pixel Lead fires once, with no parameters");
});

test("a honeypot or a bad phone does not count as a lead", async () => {
  const { doc, win } = mount({ pathname: "/" });
  const form = leadForm(doc);
  install(doc, win);
  form.elements.namedItem("name").value = "Ada";
  form.elements.namedItem("business_name").value = "North Shop";
  form.elements.namedItem("email").value = "ada@north.example";
  form.elements.namedItem("phone").value = "123";
  form.elements.namedItem("help_with").value = "Voice";
  form.elements.namedItem("consent").checked = true;
  const submit = event("submit");
  form.dispatchEvent(submit);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(submit.defaultPrevented, true);
  assert.equal(win.fetches.length, 0);
  assert.equal(win.__PEAK_EVENTS.some((row) => row.event === "generate_lead"), false);
  assert.equal(win.fbqCalls.length, 0, "no Meta Lead on a validation error");
  assert.match(doc.getElementById("ps-lead-homepage-invalid").textContent, new RegExp(MESSAGES.phone));

  form.elements.namedItem("phone").value = "9706605088";
  form.elements.namedItem("_gotcha").value = "spam";
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(win.fetches.length, 0);
  assert.equal(win.__PEAK_EVENTS.some((row) => row.event === "generate_lead"), false);
  assert.equal(win.fbqCalls.length, 0, "no Meta Lead on a honeypot hit");
  assert.equal(form.hidden, true);
});

test("field problems match the shared email and phone rules", () => {
  const form = {
    elements: {
      namedItem(name) {
        return form.fields[name] || null;
      },
    },
    fields: {
      name: { value: "Ada" },
      business_name: { value: "North Shop" },
      email: { value: "a@b" },
      phone: { value: "970-660-508" },
      help_with: { value: "" },
      consent: { checked: false, value: "yes" },
    },
  };
  const problems = fieldProblems(form);
  assert.ok(problems.includes(MESSAGES.email));
  assert.ok(problems.includes(MESSAGES.phone));
  assert.ok(problems.includes(MESSAGES.help));
  assert.ok(problems.includes(MESSAGES.consent));
  form.fields.email.value = "ada@north.example";
  form.fields.phone.value = "+1 970 660 5088";
  form.fields.help_with.value = "Email";
  form.fields.consent.checked = true;
  assert.deepEqual(fieldProblems(form), []);
});

test("the homepage and Evergreen render the shared form, and every public page loads lead.js once", () => {
  const homeForm = leadFormSection({ formId: "homepage", page: "/", town: "homepage" });
  const evergreenForm = leadFormSection({ formId: "town-evergreen", page: "/ai-automation-evergreen-colorado", town: "evergreen" });
  const home = read("static-site/index.html");
  const evergreen = read("seo/landers/ai-automation-evergreen-colorado.html");
  assert.ok(home.includes(homeForm), "homepage form drifted from leadFormSection");
  assert.ok(evergreen.includes(evergreenForm), "Evergreen form drifted from leadFormSection");
  assert.match(homeForm, /What do you want help with/);
  assert.match(homeForm, /name="_gotcha"/);
  for (const option of HELP_OPTIONS) assert.match(homeForm, new RegExp(`<option value="${option}">${option}</option>`));
  assert.doesNotMatch(homeForm, /Pax8|loc8|Locate|CableFinder|Innovative|\bBrian\b|owner-run|free assessment|paid assessment/i);
  assert.equal((home.match(/<link rel="canonical" href="https:\/\/getpeaksignal.com\/">/g) || []).length, 1);
  assert.match(evergreen, /<link rel="canonical" href="https:\/\/getpeaksignal.com\/ai-automation-evergreen-colorado">/);

  const pages = [
    ...readdirSync(join(root, "static-site")).filter((name) => name.endsWith(".html") && !name.startsWith("google")).map((name) => `static-site/${name}`),
    ...readdirSync(join(root, "static-site/guides")).filter((name) => name.endsWith(".html")).map((name) => `static-site/guides/${name}`),
    ...walkHtml(join(root, "static-site/rebuild")).map((abs) => abs.slice(root.length + 1)),
    ...readdirSync(join(root, "seo/landers")).filter((name) => name.endsWith(".html")).map((name) => `seo/landers/${name}`),
  ];
  const missing = [];
  for (const rel of pages) {
    const html = read(rel);
    const count = (html.match(/src="\/lead\.js"/g) || []).length;
    if (count !== 1) missing.push(`${rel} has /lead.js ${count} times`);
  }
  assert.deepEqual(missing, []);
});

function fillLead(form) {
  const names = {
    name: "Ada",
    business_name: "North Shop",
    email: "ada@north.example",
    phone: "(970) 660-5088",
    help_with: "Quoting",
  };
  for (const [name, value] of Object.entries(names)) form.elements.namedItem(name).value = value;
  form.elements.namedItem("consent").checked = true;
}

function propText(props, name) {
  const block = props[name];
  if (!block || !block.rich_text) return "";
  return block.rich_text[0].text.content;
}

test("UTMs in the landing URL reach the Notion payload, and a later page keeps them", async () => {
  const search = "?utm_source=google&utm_medium=cpc&utm_campaign=cre_internet_quote_co&utm_content=adgroup_creative&utm_term=business%20internet&gclid=GCLID123&fbclid=FB123";
  const { doc, win } = mount({
    search,
    pathname: "/technology-advisor",
    referrer: "https://www.google.com/",
  });
  const form = leadForm(doc, { formId: "technology-advisor", town: "", id: "ps-lead-technology-advisor" });
  install(doc, win);
  assert.equal(form.elements.namedItem("utm_source").value, "google");
  assert.equal(form.elements.namedItem("utm_medium").value, "cpc");
  assert.equal(form.elements.namedItem("utm_campaign").value, "cre_internet_quote_co");
  assert.equal(form.elements.namedItem("utm_content").value, "adgroup_creative");
  assert.equal(form.elements.namedItem("utm_term").value, "business internet");
  assert.equal(form.elements.namedItem("landing_page").value, "/technology-advisor");
  assert.equal(form.elements.namedItem("referrer").value, "https://www.google.com/");

  const later = mount({
    search: "?utm_source=meta&utm_medium=paid_social",
    pathname: "/contact",
    storage: win.sessionStorage,
    referrer: "https://getpeaksignal.com/technology-advisor",
  });
  const laterForm = leadForm(later.doc, { formId: "contact", town: "", id: "ps-lead-contact" });
  install(later.doc, later.win);
  assert.equal(laterForm.elements.namedItem("utm_source").value, "google");
  assert.equal(laterForm.elements.namedItem("utm_medium").value, "cpc");
  assert.equal(laterForm.elements.namedItem("landing_page").value, "/technology-advisor");
  assert.equal(laterForm.elements.namedItem("referrer").value, "https://www.google.com/");

  fillLead(form);
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const posted = win.fetches.find((call) => call.url === WEB_LEAD_URL);
  const inbox = win.fetches.find((call) => call.url === FORM_ACTION);
  assert.ok(posted, "web lead");
  assert.ok(inbox, "formspree");
  const fields = JSON.parse(posted.init.body);
  assert.equal(fields.utm_source, "google");
  assert.equal(fields.utm_medium, "cpc");
  assert.equal(fields.utm_campaign, "cre_internet_quote_co");
  assert.equal(fields.utm_content, "adgroup_creative");
  assert.equal(fields.utm_term, "business internet");
  assert.equal(inbox.init.body.get("utm_term"), "business internet");
  assert.equal(win.__PEAK_EVENTS.find((row) => row.event === "generate_lead").params.form_id, "technology-advisor");

  const notionHits = [];
  const saved = await createWebNotionLead(fields, {
    env: { NOTION_TOKEN: "secret", NOTION_LEADS_DB: "db-1" },
    fetch: async (_url, init) => {
      notionHits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-1" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  assert.equal(notionHits.length, 1);
  const props = notionHits[0].properties;
  assert.equal(propText(props, "UTM source"), "google");
  assert.equal(propText(props, "UTM medium"), "cpc");
  assert.equal(propText(props, "UTM campaign"), "cre_internet_quote_co");
  assert.equal(propText(props, "UTM content"), "adgroup_creative");
  assert.equal(propText(props, "UTM term"), "business internet");
  assert.equal(propText(props, "GCLID"), "GCLID123");
  assert.equal(propText(props, "FBCLID"), "FB123");
  assert.equal(propText(props, "Landing page"), "/technology-advisor");
  assert.equal(props.Email.email, "ada@north.example");
  assert.equal(props.Business.rich_text[0].text.content, "North Shop");
  assert.equal(props.Source.select.name, "Web form");
});

test("a submission without UTMs still posts and writes a lead", async () => {
  const { doc, win } = mount({ pathname: "/technology-advisor" });
  const form = leadForm(doc, { formId: "technology-advisor", town: "", id: "ps-lead-technology-advisor" });
  install(doc, win);
  fillLead(form);
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const posted = win.fetches.find((call) => call.url === WEB_LEAD_URL);
  const inbox = win.fetches.find((call) => call.url === FORM_ACTION);
  assert.ok(posted);
  assert.ok(inbox);
  const fields = JSON.parse(posted.init.body);
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    assert.equal(fields[key], "", key);
  }
  assert.equal(win.__PEAK_EVENTS.some((row) => row.event === "generate_lead"), true);
  const notionHits = [];
  const saved = await createWebNotionLead(fields, {
    env: { NOTION_TOKEN: "secret", NOTION_LEADS_DB: "db-1" },
    fetch: async (_url, init) => {
      notionHits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-2" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  const props = notionHits[0].properties;
  for (const name of ["UTM source", "UTM medium", "UTM campaign", "UTM content", "UTM term"]) {
    assert.equal(propText(props, name), "", name);
  }
  assert.equal(props.Email.email, "ada@north.example");
});

test("a short form still requires name and phone, and the quote form does not", () => {
  const standard = {
    elements: { namedItem(name) { return standard.fields[name] || null; } },
    fields: {
      name: { value: "" },
      business_name: { value: "North Shop" },
      email: { value: "ada@north.example" },
      phone: { value: "" },
      help_with: { value: "Website" },
      consent: { checked: true, value: "yes" },
    },
  };
  const problems = fieldProblems(standard);
  assert.ok(problems.includes(MESSAGES.name));
  assert.ok(problems.includes(MESSAGES.phone));
  assert.equal(problems.includes(MESSAGES.address), false);

  const quote = {
    elements: { namedItem(name) { return quote.fields[name] || null; } },
    fields: {
      email: { value: "ada@north.example" },
      business_address: { value: "" },
    },
  };
  assert.deepEqual(fieldProblems(quote), [MESSAGES.address]);
  quote.fields.business_address.value = "1801 California Street, Denver, CO 80202";
  assert.deepEqual(fieldProblems(quote), []);
});

test("the internet quote form posts address and email, not a name or phone", async () => {
  const page = read("static-site/rebuild/business-internet-quote.html");
  const formHtml = internetQuoteForm({ formId: "business-internet-quote", page: "/business-internet-quote" });
  assert.ok(page.includes(formHtml), "quote form drifted");
  assert.match(page, /<h1[^>]*>Get a Business Internet Quote<\/h1>/);
  assert.match(page, /<meta name="robots" content="index, follow">/);
  const inputs = [...page.matchAll(/<input\b[^>]*>/g)].map((match) => match[0]);
  const visible = inputs.filter((tag) => !/type="hidden"/.test(tag) && !/name="_gotcha"/.test(tag));
  assert.deepEqual(visible.map((tag) => /name="([^"]+)"/.exec(tag)[1]), ["business_address", "email"]);
  assert.equal((page.match(/<button type="submit">/g) || []).length, 1);
  assert.doesNotMatch(page, /name="(name|phone|business_name|help_with|consent)"/);

  const search = "?utm_source=google&utm_medium=cpc&utm_campaign=cre_internet_quote_co&utm_content=ag_ad&utm_term=business%20internet%20quote&gclid=GCLID123&fbclid=FB123";
  const { doc, win } = mount({
    search,
    pathname: "/business-internet-quote",
    referrer: "https://www.google.com/",
  });
  const form = createNode("form");
  form.action = FORM_ACTION;
  form.id = "ps-lead-business-internet-quote";
  form.setAttribute("id", form.id);
  form.setAttribute("data-ps-lead", "ajax");
  form.setAttribute("data-ps-form-id", "business-internet-quote");
  form.setAttribute("action", FORM_ACTION);
  form.elements = {
    namedItem: (name) => walk(form).find((node) => node.getAttribute("name") === name) || null,
  };
  for (const name of ["_subject", "_gotcha", "form_id", "page", "town", ...ATTR_KEYS, "landing_page", "referrer", "business_address", "email"]) {
    addField(form, "input", { name, type: name === "_gotcha" ? "text" : "hidden" });
  }
  form.elements.namedItem("_subject").value = "Peak Signal — internet quote from /business-internet-quote";
  form.elements.namedItem("form_id").value = "business-internet-quote";
  form.elements.namedItem("page").value = "/business-internet-quote";
  form.elements.namedItem("business_address").setAttribute("type", "text");
  form.elements.namedItem("email").setAttribute("type", "email");
  addField(form, "button", { type: "submit" });
  const invalid = createNode("p");
  invalid.id = `${form.id}-invalid`;
  const success = createNode("p");
  success.id = `${form.id}-success`;
  success.hidden = true;
  const failed = createNode("p");
  failed.id = `${form.id}-error`;
  doc.body.appendChild(form);
  doc.body.appendChild(invalid);
  doc.body.appendChild(success);
  doc.body.appendChild(failed);
  install(doc, win);

  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(win.fetches.length, 0);
  assert.match(invalid.textContent, new RegExp(MESSAGES.address));
  assert.doesNotMatch(invalid.textContent, /name|phone/i);

  form.elements.namedItem("business_address").value = "1801 California Street, Denver, CO 80202";
  form.elements.namedItem("email").value = "ada@north.example";
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const inbox = win.fetches.find((call) => call.url === FORM_ACTION);
  const noted = win.fetches.find((call) => call.url === WEB_LEAD_URL);
  assert.ok(inbox, "formspree");
  assert.ok(noted, "notion");
  assert.equal(inbox.init.body.get("_subject"), "Peak Signal — internet quote from /business-internet-quote");
  assert.equal(inbox.init.body.get("form_id"), "business-internet-quote");
  assert.equal(inbox.init.body.get("page"), "/business-internet-quote");
  assert.equal(inbox.init.body.get("business_address"), "1801 California Street, Denver, CO 80202");
  assert.equal(inbox.init.body.get("email"), "ada@north.example");
  assert.equal(inbox.init.body.get("utm_source"), "google");
  assert.equal(inbox.init.body.get("utm_medium"), "cpc");
  assert.equal(inbox.init.body.get("utm_campaign"), "cre_internet_quote_co");
  assert.equal(inbox.init.body.get("utm_content"), "ag_ad");
  assert.equal(inbox.init.body.get("utm_term"), "business internet quote");
  assert.equal(inbox.init.body.get("gclid"), "GCLID123");
  assert.equal(inbox.init.body.get("fbclid"), "FB123");
  assert.equal(inbox.init.body.get("landing_page"), "/business-internet-quote");
  assert.equal(inbox.init.body.get("referrer"), "https://www.google.com/");
  assert.equal(inbox.init.body.get("name"), null);
  assert.equal(inbox.init.body.get("phone"), null);
  const payload = JSON.parse(noted.init.body);
  assert.equal(payload.business_address, "1801 California Street, Denver, CO 80202");
  assert.equal(payload.email, "ada@north.example");
  assert.equal(payload.form_id, "business-internet-quote");
  assert.equal(payload.gclid, "GCLID123");
  assert.equal(payload.fbclid, "FB123");
  assert.equal(payload.landing_page, "/business-internet-quote");
  assert.equal(payload.referrer, "https://www.google.com/");
  assert.equal(payload.name, undefined);
  assert.equal(payload.phone, undefined);
  const lead = win.__PEAK_EVENTS.find((row) => row.event === "generate_lead");
  assert.equal(lead.params.form_id, "business-internet-quote");
  assert.equal(lead.params.page, "/business-internet-quote");
  assert.equal(form.hidden, true);
  assert.equal(success.hidden, false);

  const notionHits = [];
  const saved = await createWebNotionLead(payload, {
    env: { NOTION_TOKEN: "secret", NOTION_LEADS_DB: "db-1" },
    fetch: async (_url, init) => {
      notionHits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-quote" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  const props = notionHits[0].properties;
  assert.equal(props.Name.title[0].text.content, "ada@north.example");
  assert.equal(propText(props, "Need"), "Business internet quote");
  assert.match(propText(props, "Summary"), /Service address: 1801 California Street, Denver, CO 80202/);
  assert.equal(props.Source.select.name, "Web form");
  assert.equal(props.Status.select.name, "Needs follow-up");
  assert.equal(props.Email.email, "ada@north.example");
  assert.equal(props.Phone, undefined);
  assert.equal(propText(props, "UTM source"), "google");
  assert.equal(propText(props, "UTM medium"), "cpc");
  assert.equal(propText(props, "UTM campaign"), "cre_internet_quote_co");
  assert.equal(propText(props, "UTM content"), "ag_ad");
  assert.equal(propText(props, "UTM term"), "business internet quote");
  assert.equal(propText(props, "GCLID"), "GCLID123");
  assert.equal(propText(props, "FBCLID"), "FB123");
  assert.equal(propText(props, "Landing page"), "/business-internet-quote");
  assert.equal(propText(props, "Referrer"), "https://www.google.com/");
});

function contactForm(doc) {
  const form = leadForm(doc, { formId: "contact", town: "", id: "ps-lead-contact" });
  addField(form, "input", { name: "timeline", type: "text" }).value = "ASAP";
  addField(form, "input", { name: "team_size", type: "text" }).value = "Just me";
  addField(form, "input", { name: "sms_consent", type: "checkbox", value: "yes" }, { checked: true });
  fillLead(form);
  return form;
}

async function sendContact({ answer }) {
  const { doc, win } = mount({ pathname: "/contact" });
  const form = contactForm(doc);
  win.fetch = async (url, init) => {
    win.fetches.push({ url, init });
    if (url === FORM_ACTION) return answer();
    return { ok: true, status: 200 };
  };
  install(doc, win);
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  return { doc, win, form };
}

const leadEvents = (win) => win.__PEAK_EVENTS.filter((row) => row.event === "generate_lead");
const gtagLeads = (win) => win.gtagCalls.filter((call) => call.kind === "event" && call.name === "generate_lead");

test("/contact is an ajax form with the same success and error UI as the other lead forms", () => {
  const html = readFileSync(join(root, "static-site/contact.html"), "utf8");
  assert.match(html, /<form id="ps-lead-contact"[^>]*data-ps-lead="ajax"[^>]*data-ps-form-id="contact"/);
  for (const part of ["invalid", "success", "error"]) assert.match(html, new RegExp('id="ps-lead-contact-' + part + '"'));
  for (const file of walkHtml(join(root, "static-site")).concat(walkHtml(join(root, "seo")))) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /data-ps-lead="native"/, file + " must not use the native form path, which fires leads before Formspree confirms");
  }
});

test("/contact fires nothing when Formspree rejects or the send fails", async () => {
  for (const answer of [() => ({ ok: false, status: 422 }), () => { throw new Error("network"); }]) {
    const { doc, win, form } = await sendContact({ answer });
    assert.equal(leadEvents(win).length, 0, "no generate_lead");
    assert.equal(gtagLeads(win).length, 0, "no GA4 generate_lead");
    assert.equal(win.fbqCalls.length, 0, "no Meta Lead");
    assert.equal(win.fetches.some((call) => call.url === WEB_LEAD_URL), false, "no Notion write");
    assert.equal(doc.getElementById("ps-lead-contact-error").hidden, false);
    assert.equal(doc.getElementById("ps-lead-contact-success").hidden, true);
    assert.equal(form.hidden, false, "form stays on screen so the visitor can retry");
  }
});

test("/contact fires generate_lead and Meta Lead exactly once, after Formspree says OK", async () => {
  const { doc, win } = await sendContact({ answer: () => ({ ok: true, status: 200 }) });
  assert.equal(leadEvents(win).length, 1);
  assert.equal(gtagLeads(win).length, 1);
  assert.deepEqual(win.fbqCalls, [["track", "Lead"]]);
  assert.equal(leadEvents(win)[0].params.form_id, "contact");
  assert.equal(doc.getElementById("ps-lead-contact-success").hidden, false);
  const inbox = win.fetches.find((call) => call.url === FORM_ACTION);
  assert.equal(inbox.init.body.get("timeline"), "ASAP");
  assert.equal(inbox.init.body.get("team_size"), "Just me");
  assert.equal(inbox.init.body.get("sms_consent"), "yes");
});

test("/contact fires nothing on a validation error or a honeypot hit", async () => {
  const { doc, win } = mount({ pathname: "/contact" });
  const form = contactForm(doc);
  form.elements.namedItem("phone").value = "123";
  install(doc, win);
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(win.fetches.length, 0);
  assert.equal(leadEvents(win).length + win.fbqCalls.length, 0);
  form.elements.namedItem("phone").value = "9706605088";
  form.elements.namedItem("_gotcha").value = "spam";
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(win.fetches.length, 0);
  assert.equal(leadEvents(win).length + win.fbqCalls.length, 0);
});

test("/pricing hero has one scoping button, the quote page Zayo logo has the shared alt pattern, and the privacy date is current", () => {
  const pricing = read("static-site/rebuild/pricing.html");
  const hero = pricing.slice(pricing.indexOf("<h1"), pricing.indexOf("</section>", pricing.indexOf("<h1")));
  assert.equal((hero.match(/Book a free scoping call/g) || []).length, 1);
  assert.match(read("static-site/rebuild/business-internet-quote.html"), /alt="Zayo logo"/);
  assert.match(read("static-site/privacy.html"), /Last updated December 15, 2026/);
});

function biqHtmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    const rel = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...biqHtmlFiles(rel));
    else if (entry.name.endsWith(".html")) out.push(rel);
  }
  return out;
}

function biqRegion(html, start, end) {
  const i = html.indexOf(start);
  if (i < 0) return null;
  const j = html.indexOf(end, i);
  return j < 0 ? null : html.slice(i, j);
}

const biqLinksToQuote = (fragment) =>
  fragment !== null && /<a\b[^>]*href="\/business-internet-quote"/.test(fragment);

const biqAllPages = () => [...biqHtmlFiles("static-site"), ...biqHtmlFiles("seo/landers")];

test("every page with the shared header links to the quote page from desktop and mobile nav", () => {
  const pages = biqAllPages().filter((f) => read(f).includes('<div id="ps-desktop-nav" class='));
  assert.ok(pages.length >= 30, "expected the shared header on most pages, found " + pages.length);
  for (const f of pages) {
    const html = read(f);
    assert.ok(biqLinksToQuote(biqRegion(html, 'id="ps-desktop-nav"', "</div>")), f + ": desktop nav");
    assert.ok(biqLinksToQuote(biqRegion(html, 'id="ps-mobile-nav"', "</div>")), f + ": mobile nav");
  }
});

test("every page with the shared footer links to the quote page from the footer", () => {
  const pages = biqAllPages().filter((f) => read(f).includes('<footer class="border-t border-zinc-800 py-8">'));
  assert.ok(pages.length >= 30, "expected the shared footer on most pages, found " + pages.length);
  for (const f of pages) {
    assert.ok(biqLinksToQuote(biqRegion(read(f), '<footer class="border-t border-zinc-800 py-8">', "</footer>")), f + ": footer");
  }
});

test("homepage body links to the quote page", () => {
  assert.ok(biqLinksToQuote(biqRegion(read("static-site/index.html"), "<main", "</main>")));
});

test("/telecom body links to the quote page", () => {
  assert.ok(biqLinksToQuote(biqRegion(read("static-site/telecom.html"), "<main", "</main>")));
});

test("/business-internet-quote and /telecom make no uptime, guaranteed-speed, or in-minutes claim", () => {
  for (const file of ["static-site/rebuild/business-internet-quote.html", "static-site/telecom.html"]) {
    const html = read(file);
    const text = html
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ");
    const meta = [...html.matchAll(/<title>([^<]*)<\/title>|<meta[^>]*content="([^"]*)"/gi)]
      .map((m) => m[1] ?? m[2] ?? "")
      .join(" ");
    for (const source of [text, meta]) {
      assert.doesNotMatch(source, /uptime/i, file);
      assert.doesNotMatch(source, /99(\.\d+)?\s*%/, file);
      assert.doesNotMatch(source, /guaranteed speeds?/i, file);
      assert.doesNotMatch(source, /reliability guarantee/i, file);
      assert.doesNotMatch(source, /\bin minutes\b/i, file);
    }
  }
  const quoteHtml = read("static-site/rebuild/business-internet-quote.html");
  const quote = quoteHtml.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(quote, /\b\d+\s*(minutes?|mins?|hours?)\b/i);
  assert.doesNotMatch(quote, /\b\d+(\.\d+)?\s*(mbps|gbps)\b/i);
});
