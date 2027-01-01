import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { internetQuoteForm, internetQuoteFormVariantB } from "./lead-form.mjs";
import {
  CONTROL_H1,
  CONTROL_SUBHEAD,
  QUOTE_CONTROL,
  QUOTE_VARIANT_B,
  VARIANT_B_H1,
  VARIANT_B_LOGO_CAPTION,
  VARIANT_B_SUBHEAD,
  quoteVariantFromSearch,
} from "./quote-variant.mjs";
import {
  ATTR_KEYS,
  WEB_LEAD_URL,
  install,
} from "../static-site/lead.js";
import { createWebNotionLead } from "../telecom/web-lead-notion.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const PAGE = "static-site/rebuild/business-internet-quote.html";

function formSlice(html, formId) {
  const start = html.indexOf(`id="${formId}"`);
  assert.ok(start >= 0, formId);
  const end = html.indexOf("</form>", start);
  return html.slice(start, end);
}

function visibleNames(formHtml) {
  return [...formHtml.matchAll(/<input\b[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => !/type="hidden"/.test(tag) && !/name="_gotcha"/.test(tag))
    .map((tag) => /name="([^"]+)"/.exec(tag)[1]);
}

test("quote variant key is the current URL, and Control stays the default", () => {
  assert.equal(quoteVariantFromSearch(""), "control");
  assert.equal(quoteVariantFromSearch("?utm_content=" + QUOTE_CONTROL), "control");
  assert.equal(quoteVariantFromSearch("?utm_source=meta&utm_content=" + QUOTE_CONTROL), "control");
  assert.equal(quoteVariantFromSearch("?utm_content=" + QUOTE_VARIANT_B), "b");
  assert.equal(quoteVariantFromSearch("?utm_source=meta&utm_medium=paid_social&utm_content=" + QUOTE_VARIANT_B), "b");
  assert.equal(quoteVariantFromSearch("?utm_content=qp-c-compare"), "c");
  assert.equal(quoteVariantFromSearch("?utm_content=other"), "control");
});

test("Control quote page keeps the current copy, two fields, logos, breadcrumb, and CTAs", () => {
  const html = read(PAGE);
  const control = internetQuoteForm({ formId: "business-internet-quote", page: "/business-internet-quote" });
  assert.ok(html.includes(control), "control form drifted");
  assert.match(html, new RegExp(`<h1[^>]*>${CONTROL_H1}</h1>`));
  assert.match(html, new RegExp(CONTROL_SUBHEAD.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, /Business internet providers/);
  assert.match(html, /aria-label="Breadcrumb"/);
  assert.match(html, /Book a free scoping call/);
  assert.match(html, /class="ps-sticky-call"/);
  const form = formSlice(html, "ps-lead-business-internet-quote");
  assert.deepEqual(visibleNames(form), ["business_address", "email"]);
  assert.match(form, /placeholder="Street, city, state, ZIP"/);
  assert.match(form, />Business address</);
  assert.match(form, />Email</);
  assert.match(form, /<button type="submit">Get quote<\/button>/);
  assert.match(form, /name="form_id" value="business-internet-quote"/);
  assert.match(form, /name="utm_content"/);
  assert.doesNotMatch(form, /name="move_in_date"/);
  const hero = html.slice(html.indexOf('class="ps-quote-hero'), html.indexOf('class="ps-quote-logos'));
  const logosAt = html.indexOf('class="ps-quote-logos');
  const crumbAt = html.indexOf('class="ps-quote-crumb');
  const formAt = html.indexOf('id="request"');
  assert.ok(hero.includes(CONTROL_H1));
  assert.ok(logosAt < crumbAt && crumbAt < formAt, "Control order is logos, breadcrumb, then form");
});

test("Variant B markup is on the quote page with the approved copy, fields, and layout rules", () => {
  const html = read(PAGE);
  const variant = internetQuoteFormVariantB({ formId: "business-internet-quote", page: "/business-internet-quote" });
  assert.ok(html.includes(variant), "variant B form drifted");
  assert.match(html, /utm_content"\) === "qp-b-compare"/);
  assert.match(html, /classList.add\("ps-quote-b"\)/);
  assert.match(html, new RegExp(VARIANT_B_H1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_B_SUBHEAD.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_B_LOGO_CAPTION.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, /html\.ps-quote-b \.ps-quote-crumb \{ display: none !important; \}/);
  assert.match(html, /html\.ps-quote-b \.ps-quote-form \{ order: 2;/);
  assert.match(html, /html\.ps-quote-b \.ps-quote-logos \{ order: 3;/);
  assert.match(html, /html\.ps-quote-b a\[data-ps-event="scoping"\]\[data-ps-location="header"\] \{ display: none !important; \}/);
  assert.match(html, /html\.ps-quote-b \.ps-sticky-call \{ display: none !important; \}/);
  const form = formSlice(html, "ps-lead-business-internet-quote-b");
  assert.deepEqual(visibleNames(form), ["business_address", "email", "move_in_date"]);
  assert.match(form, />New business address</);
  assert.match(form, /placeholder="Street, suite, city, ZIP"/);
  assert.match(form, />Work email</);
  assert.match(form, />Move-in date \(optional\)</);
  assert.match(form, /name="move_in_date"/);
  assert.doesNotMatch(form, /name="move_in_date"[^>]*required/);
  assert.match(form, /<button type="submit">Email me my quote<\/button>/);
  assert.match(html, /We'll email a quick quote for that address. No obligation./);
  assert.match(html, /Based in Evergreen, Colorado. We quote business internet for businesses across Colorado./);
  assert.match(form, /name="form_id" value="business-internet-quote"/);
  assert.match(form, /action="\/api\/web-lead"/);
  assert.match(form, /data-ps-lead="ajax"/);
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "landing_page", "referrer"]) {
    assert.match(form, new RegExp(`name="${key}"`));
  }
  assert.doesNotMatch(html, /Pax8|loc8|Locate|CableFinder|Innovative|certified|owner-run|free assessment/i);
  assert.doesNotMatch(VARIANT_B_H1 + VARIANT_B_SUBHEAD, /—/);
});

test("Variant B stays off every other public page", () => {
  const others = [
    "static-site/index.html",
    "static-site/rebuild/pricing.html",
    "static-site/rebuild/free-scoping-call.html",
  ];
  const telecom = read("static-site/telecom.html");
  assert.doesNotMatch(telecom, /ps-quote-b/);
  assert.doesNotMatch(telecom, /qp-b-compare/);
  for (const file of others) {
    const html = read(file);
    assert.doesNotMatch(html, /ps-quote-b/, file);
    assert.doesNotMatch(html, /qp-b-compare/, file);
    assert.match(html, /Book a free scoping call/, file);
    assert.match(html, /class="ps-sticky-call"/, file);
  }
  const contact = read("static-site/contact.html");
  assert.doesNotMatch(contact, /ps-quote-b/);
  assert.doesNotMatch(contact, /qp-b-compare/);
  assert.match(contact, /Book a free scoping call/);
});

function memory() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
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
    closest() { return null; },
    matches(sel) {
      if (sel === "form") return node.tagName === "FORM";
      if (sel === '[type="submit"]') return node.getAttribute("type") === "submit";
      return false;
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
    focus() { node.focused = true; },
  };
  return node;
}

function walk(node, out = []) {
  for (const child of node.children) {
    out.push(child);
    walk(child, out);
  }
  return out;
}

function addField(form, tag, attrs) {
  const node = createNode(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  form.appendChild(node);
  return node;
}

test("Variant B posts move_in_date and utm_content, then fires generate_lead and Meta Lead", async () => {
  const doc = createNode("#document");
  const body = createNode("body");
  doc.appendChild(body);
  doc.body = body;
  doc.createElement = (tag) => createNode(tag);
  doc.getElementById = (id) => [doc, ...walk(doc)].find((node) => node.id === id) || null;
  const win = {
    location: {
      pathname: "/business-internet-quote",
      search: "?utm_source=meta&utm_medium=paid_social&utm_campaign=cre_internet_quote_co&utm_content=qp-b-compare",
      href: "https://getpeaksignal.com/business-internet-quote?utm_content=qp-b-compare",
    },
    sessionStorage: memory(),
    document: { referrer: "https://l.facebook.com/" },
    localStorage: memory(),
    listeners: {},
    gtagCalls: [],
    fbqCalls: [],
    fetches: [],
    console: { info() {} },
    addEventListener(type, fn) { (win.listeners[type] ||= []).push(fn); },
    fbq(...args) { win.fbqCalls.push(args); },
    gtag(kind, name, params) { win.gtagCalls.push({ kind, name, params }); },
    fetch: async (url, init) => {
      win.fetches.push({ url, init });
      return { ok: true, status: 200 };
    },
  };
  const form = createNode("form");
  form.id = "ps-lead-business-internet-quote-b";
  form.setAttribute("id", form.id);
  form.setAttribute("data-ps-lead", "ajax");
  form.setAttribute("data-ps-form-id", "business-internet-quote");
  form.elements = {
    namedItem: (name) => walk(form).find((node) => node.getAttribute("name") === name) || null,
  };
  for (const name of ["_subject", "_gotcha", "form_id", "page", "town", ...ATTR_KEYS, "landing_page", "referrer", "business_address", "email", "move_in_date"]) {
    addField(form, "input", { name, type: name === "_gotcha" ? "text" : "hidden" });
  }
  form.elements.namedItem("form_id").value = "business-internet-quote";
  form.elements.namedItem("page").value = "/business-internet-quote";
  form.elements.namedItem("business_address").setAttribute("type", "text");
  form.elements.namedItem("email").setAttribute("type", "email");
  form.elements.namedItem("move_in_date").setAttribute("type", "date");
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

  form.elements.namedItem("business_address").value = "1801 California Street, Denver, CO 80202";
  form.elements.namedItem("email").value = "ada@north.example";
  form.elements.namedItem("move_in_date").value = "2027-03-15";
  form.dispatchEvent({
    type: "submit",
    target: form,
    cancelBubble: false,
    defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.cancelBubble = true; },
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  const noted = win.fetches.find((call) => call.url === WEB_LEAD_URL);
  assert.ok(noted, "web-lead");
  const payload = JSON.parse(noted.init.body);
  assert.equal(payload.form_id, "business-internet-quote");
  assert.equal(payload.utm_content, "qp-b-compare");
  assert.equal(payload.utm_source, "meta");
  assert.equal(payload.move_in_date, "2027-03-15");
  assert.equal(payload.business_address, "1801 California Street, Denver, CO 80202");
  assert.equal(payload.email, "ada@north.example");
  const lead = win.__PEAK_EVENTS.find((row) => row.event === "generate_lead");
  assert.equal(lead.params.form_id, "business-internet-quote");
  assert.deepEqual(win.fbqCalls, [["track", "Lead"]]);
  assert.equal(win.gtagCalls.some((call) => call.kind === "event" && call.name === "generate_lead"), true);

  const notionHits = [];
  const saved = await createWebNotionLead(payload, {
    env: { NOTION_TOKEN: "secret", NOTION_LEADS_DB: "db-1" },
    fetch: async (_url, init) => {
      notionHits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-b" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  const props = notionHits[0].properties;
  const summary = props.Summary.rich_text[0].text.content;
  const utm = props["UTM content"].rich_text[0].text.content;
  assert.equal(utm, "qp-b-compare");
  assert.match(summary, /Move-in date: 2027-03-15/);
});
