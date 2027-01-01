import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { internetQuoteForm, internetQuoteFormVariantB, internetQuoteFormVariantC } from "./lead-form.mjs";
import {
  CONTROL_H1,
  CONTROL_SUBHEAD,
  CONTROL_TITLE,
  QUOTE_CONTROL,
  QUOTE_VARIANT_B,
  QUOTE_VARIANT_C,
  VARIANT_B_H1,
  VARIANT_B_SUBHEAD,
  VARIANT_C_ADDRESS_ERROR,
  VARIANT_C_BUTTON,
  VARIANT_C_EMAIL_ERROR,
  VARIANT_C_ERROR,
  VARIANT_C_FAQ,
  VARIANT_C_H1,
  VARIANT_C_LOGO_CAPTION,
  VARIANT_C_NOTE,
  VARIANT_C_SENDING,
  VARIANT_C_SUBHEAD,
  VARIANT_C_SUCCESS,
  VARIANT_C_TITLE,
  VARIANT_C_TRUST,
  VARIANT_C_WHATS_HEADING,
  VARIANT_C_WHATS_ITEMS,
} from "./quote-variant.mjs";
import { ATTR_KEYS, WEB_LEAD_URL, install, shownQuoteUtmContent } from "../static-site/lead.js";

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

function attr(tag, name) {
  const match = new RegExp(`\\b${name}="([^"]*)"`).exec(tag);
  return match ? match[1] : null;
}

test("Variant C markup uses the approved copy, two fields, and stays off other pages", () => {
  const html = read(PAGE);
  const variant = internetQuoteFormVariantC({ formId: "business-internet-quote", page: "/business-internet-quote" });
  assert.ok(html.includes(variant), "variant C form drifted");
  assert.match(html, /utm_content"\) === "qp-c-compare"/);
  assert.match(html, /classList.add\("ps-quote-c"\)/);
  assert.match(html, new RegExp(VARIANT_C_TITLE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_C_H1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_C_SUBHEAD.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_C_LOGO_CAPTION.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_C_WHATS_HEADING.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  for (const item of VARIANT_C_WHATS_ITEMS) assert.match(html, new RegExp(item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  for (const item of VARIANT_C_FAQ) {
    assert.match(html, new RegExp(item.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(html, new RegExp(item.a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  assert.match(html, /Prefer to call\? 970-660-5088/);
  assert.match(html, /Call 970-660-5088/);
  const form = formSlice(html, "ps-lead-business-internet-quote-c");
  assert.deepEqual(visibleNames(form), ["business_address", "email"]);
  assert.doesNotMatch(form, /name="move_in_date"/);
  assert.match(form, />Business address</);
  assert.match(form, />Email</);
  assert.doesNotMatch(form, /\*/);
  const address = [...form.matchAll(/<input\b[^>]*name="business_address"[^>]*>/g)][0][0];
  const email = [...form.matchAll(/<input\b[^>]*name="email"[^>]*>/g)][0][0];
  assert.equal(attr(address, "type"), "text");
  assert.match(address, /\srequired(?:\s|>)/);
  assert.equal(attr(address, "autocomplete"), "street-address");
  assert.equal(attr(address, "autocapitalize"), "words");
  assert.equal(attr(address, "enterkeyhint"), "next");
  assert.equal(attr(address, "maxlength"), "300");
  assert.equal(attr(address, "placeholder"), "Street, suite, city, state, ZIP");
  assert.equal(attr(email, "type"), "email");
  assert.match(email, /\srequired(?:\s|>)/);
  assert.equal(attr(email, "autocomplete"), "email");
  assert.equal(attr(email, "inputmode"), "email");
  assert.equal(attr(email, "autocapitalize"), "none");
  assert.equal(attr(email, "autocorrect"), "off");
  assert.equal(attr(email, "spellcheck"), "false");
  assert.equal(attr(email, "enterkeyhint"), "send");
  assert.equal(attr(email, "maxlength"), "120");
  assert.match(form, /<label for="ps-lead-business-internet-quote-c-address">Business address<\/label>/);
  assert.match(form, /id="ps-lead-business-internet-quote-c-address"/);
  assert.match(form, /<label for="ps-lead-business-internet-quote-c-email">Email<\/label>/);
  assert.match(form, /id="ps-lead-business-internet-quote-c-email"/);
  assert.match(form, new RegExp(`<button type="submit">${VARIANT_C_BUTTON}</button>`));
  assert.match(html, new RegExp(VARIANT_C_NOTE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_C_TRUST.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, /<a href="\/privacy">Privacy Policy<\/a>/);
  assert.match(html, new RegExp(VARIANT_C_SUCCESS.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, /We could not send that\. Try again or call <a href="tel:\+19706605088">970-660-5088<\/a>\./);
  assert.match(form, /name="form_id" value="business-internet-quote"/);
  assert.match(form, /action="\/api\/web-lead"/);
  assert.match(form, /data-ps-lead="ajax"/);
  assert.match(form, /name="_gotcha"/);
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "landing_page", "referrer"]) {
    assert.match(form, new RegExp(`name="${key}"`));
  }
  const formAt = html.indexOf('class="ps-quote-c-only ps-quote-c-form"');
  const whatsAt = html.indexOf('class="ps-quote-c-only ps-quote-c-whats"');
  const logosAt = html.indexOf('class="ps-quote-logos');
  const faqAt = html.indexOf('class="ps-quote-c-only ps-quote-c-faq"');
  assert.ok(formAt > 0 && formAt < whatsAt && whatsAt < logosAt && logosAt < faqAt, "Variant C DOM order");
  assert.doesNotMatch(html, /Pax8|loc8|Locate|CableFinder|Avant|Innovative|certified|owner-run|free assessment/i);

  const others = [
    "static-site/index.html",
    "static-site/rebuild/pricing.html",
    "static-site/contact.html",
    "static-site/telecom.html",
  ];
  for (const file of others) {
    const page = read(file);
    assert.doesNotMatch(page, /ps-quote-c/, file);
    assert.doesNotMatch(page, /qp-c-compare/, file);
  }
});

test("Control and Variant B copy stay in the quote page after Variant C landed", () => {
  const html = read(PAGE);
  const control = internetQuoteForm({ formId: "business-internet-quote", page: "/business-internet-quote" });
  const variantB = internetQuoteFormVariantB({ formId: "business-internet-quote", page: "/business-internet-quote" });
  assert.ok(html.includes(control), "control form drifted");
  assert.ok(html.includes(variantB), "variant B form drifted");
  assert.match(html, new RegExp(`<title>${CONTROL_TITLE}</title>`));
  assert.match(html, new RegExp(`<h1[^>]*>${CONTROL_H1}</h1>`));
  assert.match(html, new RegExp(CONTROL_SUBHEAD.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_B_H1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, new RegExp(VARIANT_B_SUBHEAD.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(html, /<button type="submit">Get quote<\/button>/);
  assert.match(html, /<button type="submit">Email me my quote<\/button>/);
  assert.match(html, /Book a free scoping call/);
  assert.match(html, /class="ps-sticky-call"/);
  const controlForm = formSlice(html, "ps-lead-business-internet-quote");
  const bForm = formSlice(html, "ps-lead-business-internet-quote-b");
  assert.deepEqual(visibleNames(controlForm), ["business_address", "email"]);
  assert.deepEqual(visibleNames(bForm), ["business_address", "email", "move_in_date"]);
});

test("quote-page utm_content follows the variant in the current URL", () => {
  assert.equal(shownQuoteUtmContent("/business-internet-quote", "?utm_content=qp-c-compare", "qp-b-compare"), "qp-c-compare");
  assert.equal(shownQuoteUtmContent("/business-internet-quote", "?utm_content=qp-b-compare", "qp-c-compare"), "qp-b-compare");
  assert.equal(shownQuoteUtmContent("/business-internet-quote", "?utm_content=qp-control", "qp-c-compare"), "qp-control");
  assert.equal(shownQuoteUtmContent("/business-internet-quote", "", "qp-c-compare"), "");
  assert.equal(shownQuoteUtmContent("/business-internet-quote", "", "ag_ad"), "ag_ad");
  assert.equal(shownQuoteUtmContent("/contact", "?utm_content=qp-c-compare", "qp-b-compare"), "qp-b-compare");
});

function memory(seed) {
  const data = new Map(seed ? Object.entries(seed) : []);
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

function createNode(tag) {
  const node = {
    tagName: String(tag).toUpperCase(),
    id: "",
    type: "",
    value: "",
    checked: false,
    hidden: false,
    disabled: false,
    href: "",
    textContent: "",
    attrs: {},
    children: [],
    parentNode: null,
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
  if (attrs.id) node.id = attrs.id;
  form.appendChild(node);
  return node;
}

function mountQuoteC({ search, stored } = {}) {
  const doc = createNode("#document");
  const body = createNode("body");
  doc.appendChild(body);
  doc.body = body;
  doc.createElement = (tag) => createNode(tag);
  doc.getElementById = (id) => [doc, ...walk(doc)].find((node) => node.id === id) || null;
  const win = {
    location: {
      pathname: "/business-internet-quote",
      search: search || `?utm_content=${QUOTE_VARIANT_C}`,
      href: `https://getpeaksignal.com/business-internet-quote${search || `?utm_content=${QUOTE_VARIANT_C}`}`,
    },
    sessionStorage: memory(stored ? { ps_attr: JSON.stringify(stored) } : null),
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
  form.id = "ps-lead-business-internet-quote-c";
  form.setAttribute("id", form.id);
  form.setAttribute("data-ps-lead", "ajax");
  form.setAttribute("data-ps-form-id", "business-internet-quote");
  form.setAttribute("data-ps-quote-variant", "c");
  form.elements = {
    namedItem: (name) => walk(form).find((node) => node.getAttribute("name") === name) || null,
  };
  for (const name of ["_subject", "_gotcha", "form_id", "page", "town", ...ATTR_KEYS, "landing_page", "referrer"]) {
    addField(form, "input", { name, type: name === "_gotcha" ? "text" : "hidden" });
  }
  form.elements.namedItem("form_id").value = "business-internet-quote";
  form.elements.namedItem("page").value = "/business-internet-quote";
  const address = addField(form, "input", { id: `${form.id}-address`, name: "business_address", type: "text" });
  const email = addField(form, "input", { id: `${form.id}-email`, name: "email", type: "email" });
  const button = addField(form, "button", { type: "submit" });
  button.textContent = VARIANT_C_BUTTON;
  const addressError = createNode("p");
  addressError.id = `${form.id}-address-error`;
  addressError.hidden = true;
  addressError.textContent = VARIANT_C_ADDRESS_ERROR;
  const emailError = createNode("p");
  emailError.id = `${form.id}-email-error`;
  emailError.hidden = true;
  emailError.textContent = VARIANT_C_EMAIL_ERROR;
  const success = createNode("p");
  success.id = `${form.id}-success`;
  success.hidden = true;
  const failed = createNode("p");
  failed.id = `${form.id}-error`;
  failed.hidden = true;
  failed.textContent = VARIANT_C_ERROR;
  doc.body.appendChild(form);
  doc.body.appendChild(addressError);
  doc.body.appendChild(emailError);
  doc.body.appendChild(success);
  doc.body.appendChild(failed);
  install(doc, win);
  return { doc, win, form, address, email, button, addressError, emailError, success, failed };
}

function submit(form) {
  form.dispatchEvent({
    type: "submit",
    target: form,
    cancelBubble: false,
    defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.cancelBubble = true; },
  });
}

test("Variant C records qp-c-compare even when the tab already stored another utm_content", async () => {
  const { win, form } = mountQuoteC({
    search: "?utm_source=meta&utm_medium=paid_social&utm_campaign=cre_internet_quote_co&utm_content=qp-c-compare",
    stored: { _touch: "1", utm_source: "meta", utm_content: "qp-b-compare", landing_page: "/business-internet-quote" },
  });
  form.elements.namedItem("business_address").value = "1801 California Street, Denver, CO 80202";
  form.elements.namedItem("email").value = "ada@north.example";
  submit(form);
  await new Promise((resolve) => setTimeout(resolve, 0));
  const noted = win.fetches.find((call) => call.url === WEB_LEAD_URL);
  assert.ok(noted, "web-lead");
  const payload = JSON.parse(noted.init.body);
  assert.equal(payload.utm_content, "qp-c-compare");
  assert.equal(payload.utm_source, "meta");
  assert.equal(payload.utm_medium, "paid_social");
  assert.equal(payload.utm_campaign, "cre_internet_quote_co");
  assert.equal(payload.move_in_date, undefined);
  assert.equal(win.__PEAK_EVENTS.some((row) => row.event === "generate_lead"), true);
  assert.deepEqual(win.fbqCalls, [["track", "Lead"]]);
});

test("Control and Variant B still record their own utm_content after a different stored value", async () => {
  for (const [content, formId] of [[QUOTE_CONTROL, "ps-lead-business-internet-quote"], [QUOTE_VARIANT_B, "ps-lead-business-internet-quote-b"]]) {
    const doc = createNode("#document");
    const body = createNode("body");
    doc.appendChild(body);
    doc.body = body;
    doc.createElement = (tag) => createNode(tag);
    doc.getElementById = (id) => [doc, ...walk(doc)].find((node) => node.id === id) || null;
    const win = {
      location: {
        pathname: "/business-internet-quote",
        search: `?utm_content=${content}`,
        href: `https://getpeaksignal.com/business-internet-quote?utm_content=${content}`,
      },
      sessionStorage: memory({ ps_attr: JSON.stringify({ _touch: "1", utm_content: "qp-c-compare" }) }),
      document: { referrer: "" },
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
    form.id = formId;
    form.setAttribute("id", form.id);
    form.setAttribute("data-ps-lead", "ajax");
    form.setAttribute("data-ps-form-id", "business-internet-quote");
    form.elements = { namedItem: (name) => walk(form).find((node) => node.getAttribute("name") === name) || null };
    for (const name of ["_gotcha", "form_id", "page", "town", ...ATTR_KEYS, "business_address", "email"]) {
      addField(form, "input", { name, type: name === "_gotcha" ? "text" : "hidden" });
    }
    form.elements.namedItem("form_id").value = "business-internet-quote";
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
    form.elements.namedItem("business_address").value = "1801 California Street, Denver, CO 80202";
    form.elements.namedItem("email").value = "ada@north.example";
    submit(form);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const payload = JSON.parse(win.fetches.find((call) => call.url === WEB_LEAD_URL).init.body);
    assert.equal(payload.utm_content, content, content);
  }
});

test("Variant C shows field errors, keeps values, and does not post or fire lead events", async () => {
  const { win, form, address, email, addressError, emailError } = mountQuoteC();
  submit(form);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(win.fetches.length, 0);
  assert.equal(win.__PEAK_EVENTS.some((row) => row.event === "generate_lead"), false);
  assert.equal(win.fbqCalls.length, 0);
  assert.equal(addressError.hidden, false);
  assert.equal(address.getAttribute("aria-invalid"), "true");
  assert.equal(address.getAttribute("aria-describedby"), addressError.id);
  assert.equal(address.focused, true);
  assert.equal(addressError.textContent, VARIANT_C_ADDRESS_ERROR);

  address.value = "1801 California Street, Denver, CO 80202";
  email.value = "not-an-email";
  submit(form);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(win.fetches.length, 0);
  assert.equal(emailError.hidden, false);
  assert.equal(email.getAttribute("aria-invalid"), "true");
  assert.equal(email.focused, true);
  assert.equal(emailError.textContent, VARIANT_C_EMAIL_ERROR);
  assert.equal(address.value, "1801 California Street, Denver, CO 80202");
  assert.equal(email.value, "not-an-email");
});

test("Variant C sending, server error, and success use a mocked /api/web-lead", async () => {
  const pending = [];
  const { win, form, button, failed, success } = mountQuoteC();
  win.fetch = (url, init) => {
    win.fetches.push({ url, init });
    return new Promise((resolve) => pending.push(resolve));
  };
  form.elements.namedItem("business_address").value = "1801 California Street, Denver, CO 80202";
  form.elements.namedItem("email").value = "ada@north.example";
  submit(form);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(button.disabled, true);
  assert.equal(button.textContent, VARIANT_C_SENDING);
  pending.shift()({ ok: false, status: 502 });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(failed.hidden, false);
  assert.equal(success.hidden, true);
  assert.equal(form.hidden, false);
  assert.equal(button.disabled, false);
  assert.equal(button.textContent, VARIANT_C_BUTTON);
  assert.equal(form.elements.namedItem("business_address").value, "1801 California Street, Denver, CO 80202");
  assert.equal(form.elements.namedItem("email").value, "ada@north.example");
  assert.equal(win.__PEAK_EVENTS.some((row) => row.event === "generate_lead"), false);
  assert.equal(win.fbqCalls.length, 0);

  win.fetch = async (url, init) => {
    win.fetches.push({ url, init });
    return { ok: true, status: 200 };
  };
  submit(form);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(form.hidden, true);
  assert.equal(success.hidden, false);
  assert.equal(win.__PEAK_EVENTS.filter((row) => row.event === "generate_lead").length, 1);
  assert.deepEqual(win.fbqCalls, [["track", "Lead"]]);
  assert.equal(win.fetches.every((call) => call.url === WEB_LEAD_URL), true);
});

function chromePath() {
  for (const candidate of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]) {
    const found = spawnSync("which", [candidate], { encoding: "utf8" });
    if (found.status === 0) return found.stdout.trim();
  }
  return "";
}

function startStaticServer() {
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
  };
  const routes = {
    "/business-internet-quote": "static-site/rebuild/business-internet-quote.html",
    "/lead.js": "static-site/lead.js",
    "/contact-rules.mjs": "static-site/contact-rules.mjs",
    "/tailwind.css": "static-site/tailwind.css",
    "/privacy": "static-site/privacy.html",
  };
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname === "/api/web-lead") {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "tests must mock the network" }));
      return;
    }
    let rel = routes[url.pathname];
    if (!rel && url.pathname.startsWith("/assets/logos/")) rel = `static-site${url.pathname}`;
    if (!rel && url.pathname.startsWith("/images/")) rel = `static-site${url.pathname}`;
    const abs = rel ? join(root, rel) : "";
    if (!abs || !existsSync(abs)) {
      res.writeHead(404);
      res.end("missing");
      return;
    }
    const ext = abs.slice(abs.lastIndexOf("."));
    res.writeHead(200, { "content-type": mime[ext] || "application/octet-stream" });
    res.end(readFileSync(abs));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function chromeDump(chrome, url, width, height) {
  const dir = mkdtempSync(join(tmpdir(), "ps-quote-c-"));
  const child = spawn(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--user-data-dir=${dir}`,
    `--window-size=${width},${height}`,
    "--remote-debugging-port=0",
    "about:blank",
  ], { stdio: "ignore" });
  try {
    const started = Date.now();
    let port = 0;
    while (Date.now() - started < 15000) {
      try {
        const raw = readFileSync(join(dir, "DevToolsActivePort"), "utf8").trim().split("\n")[0];
        port = Number(raw);
        if (port) {
          await fetch(`http://127.0.0.1:${port}/json/version`).then((res) => res.json());
          break;
        }
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }
    assert.ok(port, "chrome debugger");
    const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((res) => res.json());
    const target = pages.find((page) => page.type === "page") || pages[0];
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve);
      ws.addEventListener("error", reject);
    });
    let nextId = 0;
    const pending = new Map();
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) pending.get(msg.id)(msg);
    });
    const send = (method, params = {}) => new Promise((resolve) => {
      const id = ++nextId;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
    await send("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: 1, mobile: true,
    });
    await send("Page.enable");
    await send("Page.navigate", { url });
    await new Promise((resolve) => setTimeout(resolve, 800));
    const evaluated = await send("Runtime.evaluate", {
      expression: `(() => {
        const address = document.querySelector('#ps-lead-business-internet-quote-c-address');
        const email = document.querySelector('#ps-lead-business-internet-quote-c-email');
        const button = document.querySelector('#ps-lead-business-internet-quote-c button[type="submit"]');
        const header = document.querySelector('nav');
        const sticky = document.querySelector('.ps-sticky-call');
        const box = (el) => {
          const r = el.getBoundingClientRect();
          return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
        };
        return {
          title: document.title,
          h1: document.querySelector('h1') && document.querySelector('h1').textContent,
          subhead: document.querySelector('.ps-quote-c-subhead') && document.querySelector('.ps-quote-c-subhead').textContent,
          button: button && button.textContent,
          addressVisible: address && address.offsetParent !== null,
          emailVisible: email && email.offsetParent !== null,
          address: address && box(address),
          email: email && box(email),
          buttonBox: button && box(button),
          headerHeight: header && header.getBoundingClientRect().height,
          stickyDisplay: sticky && getComputedStyle(sticky).display,
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          innerHeight: window.innerHeight,
        };
      })()`,
      returnByValue: true,
    });
    ws.close();
    return evaluated.result.result.value;
  } finally {
    child.kill("SIGKILL");
    rmSync(dir, { recursive: true, force: true });
  }
}

test("qp-c-compare renders the approved quote form in a headless browser", async (t) => {
  const chrome = chromePath();
  if (!chrome) {
    t.skip("headless Chrome is not installed");
    return;
  }
  const server = await startStaticServer();
  const { port } = server.address();
  try {
    const control = await chromeDump(chrome, `http://127.0.0.1:${port}/business-internet-quote?utm_content=${QUOTE_CONTROL}`, 390, 844);
    assert.equal(control.title, CONTROL_TITLE);
    assert.equal(control.h1, CONTROL_H1);
    const variantB = await chromeDump(chrome, `http://127.0.0.1:${port}/business-internet-quote?utm_content=${QUOTE_VARIANT_B}`, 390, 844);
    assert.equal(variantB.title, CONTROL_TITLE);
    assert.equal(variantB.h1, VARIANT_B_H1);
    for (const [width, height] of [[360, 740], [390, 844], [390, 650]]) {
      const view = await chromeDump(
        chrome,
        `http://127.0.0.1:${port}/business-internet-quote?utm_source=meta&utm_medium=paid_social&utm_campaign=cre_internet_quote_co&utm_content=${QUOTE_VARIANT_C}`,
        width,
        height,
      );
      assert.equal(view.title, VARIANT_C_TITLE, `${width}x${height} title`);
      assert.equal(view.h1, VARIANT_C_H1, `${width}x${height} h1`);
      assert.equal(view.subhead, VARIANT_C_SUBHEAD, `${width}x${height} subhead`);
      assert.equal(view.button, VARIANT_C_BUTTON, `${width}x${height} button`);
      assert.equal(view.addressVisible, true);
      assert.equal(view.emailVisible, true);
      assert.ok(view.address.top >= 0 && view.address.bottom <= view.innerHeight, `${width}x${height} address in view`);
      assert.ok(view.email.top >= 0 && view.email.bottom <= view.innerHeight, `${width}x${height} email in view`);
      assert.ok(view.buttonBox.top >= 0 && view.buttonBox.bottom <= view.innerHeight, `${width}x${height} button in view ${view.buttonBox.bottom}`);
      assert.ok(view.buttonBox.height >= 48, `${width}x${height} button height`);
      assert.equal(Math.round(view.headerHeight), 57, `${width}x${height} header`);
      assert.equal(view.stickyDisplay, "none");
      assert.ok(view.scrollWidth <= view.clientWidth + 1, `${width}x${height} horizontal scroll`);
    }
  } finally {
    server.close();
  }
});
