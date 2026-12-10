import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FORM_ACTION, HELP_OPTIONS, leadFormSection } from "./lead-form.mjs";
import {
  ATTR_KEYS,
  MESSAGES,
  calendlyScheduled,
  eventForHref,
  fieldProblems,
  install,
  normalizeWebsite,
  pagePath,
  readAttribution,
  townFromPath,
} from "../static-site/lead.js";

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
  assert.deepEqual(ATTR_KEYS.includes("gclid"), true);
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

function mount({ search = "", pathname = "/" } = {}) {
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
    sessionStorage: memory(),
    localStorage: memory(),
    listeners: {},
    gtagCalls: [],
    fetches: [],
    console: { info() {} },
    addEventListener(type, fn) {
      (win.listeners[type] ||= []).push(fn);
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
  assert.equal(win.fetches.length, 1);
  assert.equal(win.fetches[0].url, FORM_ACTION);
  assert.equal(win.fetches[0].init.body.get("website"), "https://north.example");
  assert.equal(win.fetches[0].init.body.get("town"), "delta");
  assert.equal(win.fetches[0].init.body.get("page"), "/ai-automation-delta-colorado");
  assert.equal(win.fetches[0].init.body.get("gclid"), "abc");
  assert.equal(win.fetches[0].init.headers.Accept, "application/json");
  const lead = win.__PEAK_EVENTS.find((row) => row.event === "generate_lead");
  assert.ok(lead, "generate_lead");
  assert.equal(lead.params.form_id, "town-delta");
  assert.equal(lead.params.page, "/ai-automation-delta-colorado");
  assert.equal(lead.params.town, "delta");
  assert.equal(form.hidden, true);
  assert.equal(win.gtagCalls.some((call) => call.kind === "event" && call.name === "generate_lead"), true);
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
  assert.match(doc.getElementById("ps-lead-homepage-invalid").textContent, new RegExp(MESSAGES.phone));

  form.elements.namedItem("phone").value = "9706605088";
  form.elements.namedItem("_gotcha").value = "spam";
  form.dispatchEvent(event("submit"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(win.fetches.length, 0);
  assert.equal(win.__PEAK_EVENTS.some((row) => row.event === "generate_lead"), false);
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
