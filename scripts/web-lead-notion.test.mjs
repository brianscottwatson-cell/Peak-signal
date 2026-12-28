import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createTelecomChat } from "../telecom/telecom-chat.mjs";
import { createWebNotionLead, FORMSPREE_FALLBACK, quoteLeadFields, saveWebLead } from "../telecom/web-lead-notion.mjs";

const ENV = { NOTION_TOKEN: "secret", NOTION_LEADS_DB: "db-1" };

function propText(props, name) {
  const block = props[name];
  if (!block || !block.rich_text) return "";
  return block.rich_text[0].text.content;
}

const QUOTE = {
  flow: "business",
  business: "North Line Co",
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  phone: "3125550142",
  street: "1801 California Street",
  city: "Denver",
  region: "CO",
  postal: "80202",
  country: "US",
  suiteNotNeeded: true,
  path: "internet",
  speeds: "500 Mbps",
  accessType: "fiber",
  term: { y3: true },
  dateNeeded: "2026-12-01",
  roe: true,
  consent: true,
  idempotencyKey: "idem-utm-quote",
  utm_source: "google",
  utm_medium: "cpc",
  utm_campaign: "cre_internet_quote_co",
  utm_content: "adgroup_creative",
  utm_term: "business internet",
  gclid: "GCLID123",
  landing_page: "/technology-advisor",
  referrer: "https://www.google.com/",
};

test("a quote with UTMs sends all five values to Notion and keeps the address", async () => {
  const dir = mkdtempSync(join(tmpdir(), "web-lead-"));
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(String(init.body)) });
    return new Response(JSON.stringify({ id: "page-1" }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  try {
    const service = createTelecomChat({
      env: { ...ENV, PEAK_FORMSPREE: "https://formspree.test/f/peak" },
      file: join(dir, "queue.json"),
      fetch,
      catalog: [],
    });
    const result = await service.quoteRequest(QUOTE, { headers: {} });
    assert.equal(result.status, 200, JSON.stringify(result.body));
    const notion = calls.find((call) => call.url === "https://api.notion.com/v1/pages");
    assert.ok(notion, "notion");
    const props = notion.body.properties;
    assert.equal(propText(props, "UTM source"), "google");
    assert.equal(propText(props, "UTM medium"), "cpc");
    assert.equal(propText(props, "UTM campaign"), "cre_internet_quote_co");
    assert.equal(propText(props, "UTM content"), "adgroup_creative");
    assert.equal(propText(props, "UTM term"), "business internet");
    assert.equal(props.Email.email, "ada@example.com");
    assert.match(propText(props, "Summary"), /1801 California Street/);
    assert.equal(props.Source.select.name, "Web form");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a quote without UTMs still saves, with empty attribution", async () => {
  const bare = { ...QUOTE, idempotencyKey: "idem-utm-none" };
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "landing_page", "referrer"]) {
    delete bare[key];
  }
  const hits = [];
  const saved = await createWebNotionLead(quoteLeadFields(bare, {
    contactName: "Ada Lovelace",
    company: "North Line Co",
    contactEmail: "ada@example.com",
    contactPhone: "3125550142",
    formatted: "1801 California Street, Denver, CO 80202",
    path: "internet",
  }), {
    env: ENV,
    fetch: async (_url, init) => {
      hits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-2" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  const props = hits[0].properties;
  for (const name of ["UTM source", "UTM medium", "UTM campaign", "UTM content", "UTM term"]) {
    assert.equal(propText(props, name), "", name);
  }
  assert.equal(props.Email.email, "ada@example.com");
  assert.match(propText(props, "Summary"), /1801 California Street/);
});

test("missing attribution columns are retried onto Summary", async () => {
  const hits = [];
  let n = 0;
  const saved = await createWebNotionLead({
    name: "Ada",
    email: "ada@north.example",
    business_name: "North Shop",
    utm_source: "meta",
    utm_medium: "paid_social",
    utm_campaign: "cre_internet_quote_co",
    utm_content: "ad_one",
    utm_term: "office internet",
  }, {
    env: ENV,
    fetch: async (_url, init) => {
      hits.push(JSON.parse(String(init.body)));
      n += 1;
      if (n === 1) return new Response(JSON.stringify({ code: "validation_error" }), { status: 400 });
      return new Response(JSON.stringify({ id: "page-3" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  assert.equal(hits.length, 2);
  assert.equal(propText(hits[0].properties, "UTM campaign"), "cre_internet_quote_co");
  assert.equal(hits[1].properties["UTM campaign"], undefined);
  assert.match(propText(hits[1].properties, "Summary"), /UTM campaign: cre_internet_quote_co/);
  assert.match(propText(hits[1].properties, "Summary"), /UTM term: office internet/);
});

test("an internet quote without a name or phone still saves the address", async () => {
  const hits = [];
  const saved = await createWebNotionLead({
    form_id: "business-internet-quote",
    page: "/business-internet-quote",
    email: "ada@north.example",
    business_address: "1801 California Street, Denver, CO 80202",
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "cre_internet_quote_co",
    utm_content: "ag_ad",
    utm_term: "business internet quote",
    gclid: "GCLID123",
    fbclid: "FB123",
    landing_page: "/business-internet-quote",
    referrer: "https://www.google.com/",
  }, {
    env: ENV,
    fetch: async (_url, init) => {
      hits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-quote" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  const props = hits[0].properties;
  assert.equal(props.Name.title[0].text.content, "ada@north.example");
  assert.equal(propText(props, "Need"), "Business internet quote");
  assert.match(propText(props, "Summary"), /Service address: 1801 California Street, Denver, CO 80202/);
  assert.equal(props.Source.select.name, "Web form");
  assert.equal(props.Status.select.name, "Needs follow-up");
  assert.equal(props.Email.email, "ada@north.example");
  assert.equal(props.Phone, undefined);
  assert.equal(propText(props, "GCLID"), "GCLID123");
  assert.equal(propText(props, "FBCLID"), "FB123");
  assert.equal(propText(props, "Landing page"), "/business-internet-quote");
  assert.equal(propText(props, "Referrer"), "https://www.google.com/");
});

test("an internet quote stores move-in date and utm_content on the Peak Leads summary", async () => {
  const hits = [];
  const saved = await createWebNotionLead({
    form_id: "business-internet-quote",
    page: "/business-internet-quote",
    email: "ada@north.example",
    business_address: "1801 California Street, Denver, CO 80202",
    move_in_date: "2027-03-15",
    utm_source: "meta",
    utm_medium: "paid_social",
    utm_campaign: "cre_internet_quote_co",
    utm_content: "qp-b-compare",
    landing_page: "/business-internet-quote",
  }, {
    env: ENV,
    fetch: async (_url, init) => {
      hits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-quote-b" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  const props = hits[0].properties;
  assert.equal(propText(props, "UTM content"), "qp-b-compare");
  assert.match(propText(props, "Summary"), /Move-in date: 2027-03-15/);
  assert.match(propText(props, "Summary"), /Service address: 1801 California Street, Denver, CO 80202/);
  assert.equal(propText(props, "Need"), "Business internet quote");
});

test("a control quote without a move-in date still saves, and qp-control is stored", async () => {
  const hits = [];
  const saved = await createWebNotionLead({
    form_id: "business-internet-quote",
    page: "/business-internet-quote",
    email: "ada@north.example",
    business_address: "1801 California Street, Denver, CO 80202",
    utm_content: "qp-control",
  }, {
    env: ENV,
    fetch: async (_url, init) => {
      hits.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ id: "page-quote-control" }), { status: 200 });
    },
  });
  assert.equal(saved, true);
  const props = hits[0].properties;
  assert.equal(propText(props, "UTM content"), "qp-control");
  assert.doesNotMatch(propText(props, "Summary"), /Move-in date:/);
  assert.match(propText(props, "Summary"), /Service address: 1801 California Street, Denver, CO 80202/);
});

test("an internet quote missing the address or email is not sent, and a named lead still is", async () => {
  const hits = [];
  const fetch = async (_url, init) => {
    hits.push(JSON.parse(String(init.body)));
    return new Response(JSON.stringify({ id: "page-x" }), { status: 200 });
  };
  assert.equal(await createWebNotionLead({
    form_id: "business-internet-quote",
    email: "ada@north.example",
  }, { env: ENV, fetch }), false);
  assert.equal(await createWebNotionLead({
    form_id: "business-internet-quote",
    business_address: "1801 California Street",
  }, { env: ENV, fetch }), false);
  const saved = await createWebNotionLead({
    form_id: "homepage",
    name: "Ada",
    phone: "9706605088",
    email: "ada@north.example",
    business_name: "North Shop",
    help_with: "Website",
  }, { env: ENV, fetch });
  assert.equal(saved, true);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].properties.Name.title[0].text.content, "Ada");
  assert.equal(propText(hits[0].properties, "Need"), "Website");
  assert.equal(hits[0].properties.Phone.phone_number, "9706605088");
});

test("missing Notion env does not call Notion", async () => {
  const hits = [];
  const saved = await createWebNotionLead({ name: "Ada", email: "ada@north.example" }, {
    env: {},
    fetch: async () => {
      hits.push(1);
      return new Response("{}", { status: 200 });
    },
  });
  assert.equal(saved, false);
  assert.equal(hits.length, 0);
});

test("a successful Notion write returns 200 and never posts to Formspree", async () => {
  const urls = [];
  const result = await saveWebLead({
    name: "Ada",
    email: "ada@north.example",
    phone: "9706605088",
    form_id: "homepage",
  }, {
    env: ENV,
    ip: "203.0.113.10",
    fetch: async (url) => {
      urls.push(String(url));
      if (String(url).includes("formspree.io")) throw new Error("formspree");
      return new Response(JSON.stringify({ id: "page-ok" }), { status: 200 });
    },
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { ok: true });
  assert.deepEqual(urls, ["https://api.notion.com/v1/pages"]);
});

test("a Notion miss falls back to Formspree, and a failed fallback is 502", async () => {
  const urls = [];
  const fallback = await saveWebLead({
    name: "Ada",
    email: "ada@north.example",
    form_id: "contact",
  }, {
    env: ENV,
    ip: "203.0.113.11",
    fetch: async (url) => {
      urls.push(String(url));
      if (String(url).includes("api.notion.com")) return new Response(JSON.stringify({ code: "internal_server_error" }), { status: 500 });
      return new Response("{}", { status: 200 });
    },
  });
  assert.equal(fallback.status, 200);
  assert.deepEqual(urls, ["https://api.notion.com/v1/pages", FORMSPREE_FALLBACK]);

  const lost = await saveWebLead({
    name: "Ada",
    email: "ada@north.example",
    form_id: "contact",
  }, {
    env: ENV,
    ip: "203.0.113.12",
    fetch: async (url) => {
      if (String(url).includes("api.notion.com")) return new Response("{}", { status: 500 });
      return new Response("no", { status: 500 });
    },
  });
  assert.equal(lost.status, 502);
  assert.deepEqual(lost.body, { ok: false });
});

test("an invalid lead is 400 and a honeypot is 200 with no outbound write", async () => {
  const urls = [];
  const fetch = async (url) => {
    urls.push(String(url));
    return new Response("{}", { status: 200 });
  };
  const bad = await saveWebLead({ form_id: "homepage", message: "hello" }, { env: ENV, ip: "203.0.113.13", fetch });
  assert.equal(bad.status, 400);
  const honey = await saveWebLead({ name: "Ada", email: "ada@north.example", _gotcha: "spam" }, { env: ENV, ip: "203.0.113.14", fetch });
  assert.equal(honey.status, 200);
  assert.deepEqual(honey.body, { ok: true });
  assert.deepEqual(urls, []);
});
