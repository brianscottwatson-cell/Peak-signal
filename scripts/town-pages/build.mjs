#!/usr/bin/env node
/**
 * Build the town landers (seo/landers/ai-automation-<town>-colorado.html) from ONE template
 * plus per-town data in scripts/town-pages/data/<town>.json. To add a town, add data/<key>.json
 * and run this script; scripts/town-pages.test.mjs lists every other file that must name the route.
 *
 * Shared chrome (head styles, nav, footer, tracking tags) is read from
 * static-site/index.html at build time, so the town pages cannot drift from the live homepage.
 *
 *   node scripts/town-pages/build.mjs           write the pages
 *   node scripts/town-pages/build.mjs --check   fail if a committed page differs from the build
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { leadFormSection } from "../lead-form.mjs";
import { SHARED_FAQ } from "../site-pages/shared-faq.mjs";
import { TOWN_LOCAL } from "./local.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dataDir = join(root, "scripts/town-pages/data");
const SITE = "https://getpeaksignal.com";
const BOOK = "https://calendly.com/hello-peaksignal/30min";
const PHONE_DISPLAY = "(970) 660-5088";
const PHONE_TEL = "+19706605088";
const EMAIL = "hello.peaksignal@gmail.com";

const home = readFileSync(join(root, "static-site/index.html"), "utf8");
const cut = (s, a, b, label) => {
  const i = s.indexOf(a);
  if (i < 0) throw new Error(`homepage marker missing: ${label}`);
  const j = s.indexOf(b, i);
  if (j < 0) throw new Error(`homepage end marker missing: ${label}`);
  return s.slice(i, j + b.length);
};
const head = home.slice(0, home.indexOf("</head>"));
const styles = [...head.matchAll(/<style>([\s\S]*?)<\/style>/g)]
  .filter((m) => {
    // The homepage keeps a <noscript><style> fallback that forces the mobile
    // menu open when JS is off. Do not copy that rule into a live stylesheet
    // or the menu is forced open on every phone and cannot be closed.
    const before = head.slice(Math.max(0, m.index - 32), m.index);
    return !/<noscript>\s*$/i.test(before);
  })
  .map((m) => stripCarouselCss(m[1].replace(/^\s*@import[^\n]*\n/m, "")).trim());
// Town pages have no carousel, so drop the homepage's .cht-carousel rules: one-line rules
// and @media blocks that hold only carousel rules.
function stripCarouselCss(css) {
  const out = css
    .replace(/^[ \t]*@media[^{\n]*\{\n((?:[ \t]*\.cht-carousel[^\n]*\n)+)[ \t]*\}[ \t]*\n/gm, "")
    .replace(/^[ \t]*\.cht-carousel[^\n]*\n/gm, "");
  if (out.includes("cht-carousel")) throw new Error("homepage carousel CSS changed shape; update stripCarouselCss");
  return out;
}
const noscript = (home.match(/<noscript><style>[\s\S]*?<\/style><\/noscript>/) || [""])[0];
const gtag = cut(home, "<!-- Google tag (gtag.js) -->", "<!-- End Google tag -->", "gtag");
const nav = cut(home, '<nav class="border-b border-zinc-800', "</nav>", "nav").replace(/href="#(system|offers|how)"/g, 'href="/#$1"');
const footer = cut(home, "<footer", "</footer>", "footer").replace(/text-zinc-500/g, "text-zinc-400"); // zinc-500 on zinc-950 is 4.1:1, under the AA 4.5:1 floor
// Homepage nav script only toggles on the button and Escape, and the homepage
// menu is in-flow (it pushes the page down; Book a call wraps to a full row).
// Town pages need an overlay menu, a one-row header, and close-on-link / outside / Escape.
const navScript = `<script>
  (function () {
    var btn = document.querySelector(".ps-nav-toggle");
    var panel = document.getElementById("ps-mobile-nav");
    var nav = btn && btn.closest("nav");
    if (!btn || !panel || !nav) return;
    function open() { return btn.getAttribute("aria-expanded") === "true"; }
    function setOpen(next) {
      btn.setAttribute("aria-expanded", next ? "true" : "false");
      btn.setAttribute("aria-label", next ? "Close menu" : "Open menu");
      if (next) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    }
    btn.addEventListener("click", function () {
      var next = !open();
      setOpen(next);
      if (next) {
        var first = panel.querySelector("a");
        if (first) first.focus();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !open()) return;
      setOpen(false);
      btn.focus();
    });
    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("pointerdown", function (event) {
      if (!open() || nav.contains(event.target)) return;
      setOpen(false);
    });
  })();
</script>`;
const linkedin = cut(home, "<!-- LinkedIn Insight Tag -->", "<!-- End LinkedIn Insight Tag -->", "linkedin");
const metaPixel = cut(home, "<!-- Meta Pixel Code -->", "<!-- End Meta Pixel Code -->", "meta pixel");
const cloudflare = cut(home, "<!-- Cloudflare Web Analytics -->", "<!-- End Cloudflare Web Analytics -->", "cloudflare");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => esc(s).replace(/"/g, "&quot;");
const inline = (s) =>
  esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${u}" class="text-zinc-200 underline underline-offset-4 hover:text-white">${t}</a>`);
const jsonld = (obj) => `  <script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/<\//g, "<\\/")}\n  </script>`;


function enrichBusiness(t, url, service) {
  const business = { ...t.jsonld.business };
  business.logo = "https://getpeaksignal.com/images/peak-signal-logo.svg";
  business.address = {
    "@type": "PostalAddress",
    addressLocality: "Evergreen",
    addressRegion: "CO",
    addressCountry: "US",
  };
  const svc = { ...service, "@id": `${url}#service`, url };
  business.contactPoint = {
    "@type": "ContactPoint",
    telephone: "+1-970-660-5088",
    email: EMAIL,
    contactType: "customer service",
    areaServed: business.areaServed,
    availableLanguage: "English",
  };
  business.makesOffer = {
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      "@id": `${url}#service`,
      name: svc.name,
      serviceType: svc.serviceType,
      areaServed: svc.areaServed,
    },
  };
  const bookTarget = { "@type": "EntryPoint", url: BOOK, urlTemplate: BOOK };
  business.potentialAction = [{ "@type": "ReserveAction", name: "Book a call", target: bookTarget }];
  return { business, service: svc };
}

const leadScript = `<script type="module" src="/lead.js"></script>`;


const towns = readdirSync(dataDir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dataDir, f), "utf8")));
const byKey = new Map(towns.map((t) => [t.key, t]));
const nameOf = (t) => t.name;

// Approved Colorado Hot Tub proof (seo/town-pages-wave1 drafts). Only these two figures, this period and this source.
const CHT_PROOF = {
  period: "Period: one month, Aug vs. Jul 2026",
  text: "Peak Signal rebuilt the site and tuned its search presence and Google Business Profile. Results vary by business.",
  source: "Source: Google Business Profile performance report, August 2026 vs. July 2026.",
};

const h2 = (id, text, extra = "") => `<h2${id ? ` id="${id}"` : ""} class="font-display text-3xl sm:text-4xl font-semibold tracking-tighter${extra}">${inline(text)}</h2>`;
const btn = (href, label, cls = "") =>
  `<a href="${href}" target="_blank" rel="noopener" class="inline-flex items-center justify-center px-8 py-4 bg-white text-zinc-950 font-medium rounded-2xl hover:bg-zinc-100 transition-colors text-lg ${cls}">${label}</a>`;
const chip = (t) => `<a href="${slugOf(t)}" class="px-4 py-2 rounded-xl border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors">${esc(t.name)}</a>`;
const slugOf = (t) => t.slug;

function render(t) {
  if (JSON.stringify(t.proof) !== JSON.stringify(CHT_PROOF)) throw new Error(`${t.key}: CHT proof differs from the approved wording`);
  if (typeof t.title !== "string" || !t.title.trim()) throw new Error(`${t.key}: title missing`);
  if (t.title.length > 60) throw new Error(`${t.key}: title is ${t.title.length} chars (max 60)`);
  const url = `${SITE}${t.slug}`;
  const local = TOWN_LOCAL[t.key];
  if (!local) throw new Error(`${t.key}: missing scripts/town-pages/local.mjs entry`);
  const h1 = `AI services and technology advice for businesses in ${t.name}, CO`;
  const title = `AI services in ${t.name}, CO | Peak Signal`;
  if (t.title !== title) throw new Error(`${t.key}: title must be ${JSON.stringify(title)}`);
  const near = t.near.map((k) => byKey.get(k)).filter(Boolean);
  const others = towns.filter((x) => x.key !== t.key);
  const { business, service } = enrichBusiness(t, url, t.jsonld.service);
  const faqs = [...local.faqs, ...SHARED_FAQ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Colorado", item: `${SITE}/colorado` },
      { "@type": "ListItem", position: 3, name: t.name, item: url },
    ],
  };
  const faq = faqs
    .map((f) => `<article class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8">
          <h3 class="font-display text-xl font-semibold mb-3 text-zinc-100">${inline(f.q)}</h3>
          <p class="text-zinc-300">${inline(f.a)}</p>
        </article>`)
    .join("\n        ");
  const who = local.who.map((b) => `<article class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8"><h3 class="font-display text-xl font-semibold mb-3 text-zinc-100">${inline(b.h3)}</h3><p class="text-zinc-300">${inline(b.p)}</p></article>`).join("\n        ");
  const connect = local.connect.map((p) => `<li>${inline(p)}</li>`).join("\n          ");
  return `<!DOCTYPE html>
<html lang="en" class="bg-zinc-950">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${attr(t.meta)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${attr(title)}">
  <meta property="og:description" content="${attr(t.meta)}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="Peak Signal">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${attr(title)}">
  <meta name="twitter:description" content="${attr(t.meta)}">
  <link rel="icon" href="/images/peak-signal-logo.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600&display=swap">
  <link rel="stylesheet" href="/tailwind.css">
  <style>
${styles.join("\n  </style>\n  <style>\n")}
    .tp-grad { background: linear-gradient(135deg, #002868 0%, #001a4a 60%, #000e2e 100%); }
    .tp-hero { background: radial-gradient(900px 420px at 85% 0%, rgba(0, 40, 104, .55), transparent 70%); }
    .tp-stat { background: #18181B; border: 1px solid #27272A; border-top: 3px solid #3B82F6; border-radius: 24px; padding: 22px 24px; }
    @media (max-width: 767px) {
      /* One-row header: logo, a compact Book a call, then the menu button. */
      nav .ps-nav-book { flex: 0 0 auto; width: auto; margin-left: auto; order: 2; }
      nav .ps-nav-book > a { display: inline-flex; width: auto; padding: 8px 14px; font-size: 13px; }
      nav .ps-nav-toggle { margin-left: 8px; order: 3; }
      /* Overlay the page instead of growing the sticky header and pushing the hero. */
      nav .ps-nav-panel {
        position: absolute;
        left: 0;
        right: 0;
        top: 100%;
        flex-basis: auto;
        width: 100%;
        margin: 0;
        padding: 8px 16px 16px;
        background: #09090B;
        border-bottom: 1px solid #27272A;
        box-shadow: 0 16px 40px rgba(0, 0, 0, .45);
        z-index: 60;
      }
    }
  </style>
${noscript}
${jsonld(business)}
${jsonld(service)}
${jsonld(faqLd)}
${jsonld(crumbLd)}
${gtag}
</head>
<body class="bg-zinc-950 text-zinc-200">
  ${nav}

  <main>
    <div class="max-w-screen-xl mx-auto px-4 sm:px-6 pt-6">
      <nav aria-label="Breadcrumb" class="text-sm text-zinc-300">
        <ol class="flex flex-wrap items-center gap-x-2">
          <li><a href="/" class="hover:text-white">Home</a></li>
          <li aria-hidden="true">/</li>
          <li><a href="/colorado" class="hover:text-white">Colorado</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">${esc(t.name)}</li>
        </ol>
      </nav>
    </div>

    <section class="tp-hero max-w-screen-xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-10" aria-labelledby="town-h1">
      <div class="max-w-3xl">
        <h1 id="town-h1" class="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tighter leading-none mb-6">${esc(h1)}</h1>
        <p class="max-w-2xl text-lg sm:text-xl text-zinc-300">${esc(t.meta)}</p>
        <div class="flex flex-wrap items-center gap-4 mt-8">
          <a href="/free-scoping-call" data-ps-event="scoping" data-ps-location="town" class="inline-flex items-center justify-center px-8 py-4 bg-white text-zinc-950 font-medium rounded-2xl hover:bg-zinc-100 transition-colors text-lg">Book a free scoping call</a>
          <a href="tel:${PHONE_TEL}" data-ps-location="town" class="inline-flex items-center justify-center px-8 py-4 border border-zinc-600 text-zinc-100 font-medium rounded-2xl text-lg">${PHONE_DISPLAY}</a>
        </div>
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 pb-16" aria-label="About ${attr(t.name)}">
      <div class="max-w-3xl space-y-4">
        ${t.intro.map((p, i) => `<p class="${i === 0 ? "text-lg text-zinc-200" : "text-zinc-300"} leading-relaxed">${inline(p)}</p>`).join("\n        ")}
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="who-heading">
      ${h2("who-heading", `Who we help in ${t.name}`, " mb-6")}
      <div class="grid md:grid-cols-3 gap-6">${who}</div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="connect-heading">
      ${h2("connect-heading", `Internet and phone in ${t.name}`, " mb-4")}
      <ul class="ps-list max-w-3xl text-zinc-300">${connect}</ul>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="lanes-heading">
      ${h2("lanes-heading", "Two ways we can help", " mb-4")}
      <p class="text-zinc-300 max-w-3xl mb-6">${inline(local.laneNote)}</p>
      <div class="grid md:grid-cols-2 gap-6">
        <article class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8">
          <h3 class="font-display text-2xl mb-3">AI services</h3>
          <ul class="ps-list text-zinc-300">
            <li>A voice agent for calls the business cannot pick up</li>
            <li>Follow-up you approve before anything is sent</li>
            <li>A website that states services, hours, and how to call</li>
          </ul>
          <p class="mt-4"><a href="/ai-services" class="underline text-zinc-100">AI services</a></p>
        </article>
        <article class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8">
          <h3 class="font-display text-2xl mb-3">Technology advisor</h3>
          <ul class="ps-list text-zinc-300">
            <li>Business internet, checked at the service address</li>
            <li>Business phone, including a plan for aging lines</li>
            <li>Cloud tools, with no bill from Peak Signal for the advice</li>
          </ul>
          <p class="mt-4"><a href="/technology-advisor" class="underline text-zinc-100">Technology advisor</a></p>
        </article>
      </div>
    </section>

    <section id="case-study" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="case-study-heading">
      <div class="max-w-3xl bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-10">
        <p class="text-xs font-medium tracking-[2px] uppercase text-[#60A5FA]">Case study</p>
        ${h2("case-study-heading", "Colorado Hot Tub, one month", " mt-3 mb-6")}
        <div class="grid grid-cols-2 gap-4">
          <div class="tp-stat"><p class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter text-white">+633%</p><p class="text-[#60A5FA] mt-2 font-medium">Calls</p></div>
          <div class="tp-stat"><p class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter text-white">+272%</p><p class="text-[#60A5FA] mt-2 font-medium">Website visits</p></div>
        </div>
        <p class="text-zinc-200 font-medium mt-6">One month: August 2026 compared with July 2026.</p>
        <p class="text-zinc-300 leading-relaxed mt-3">${esc(t.proof.text)} ${esc(t.proof.period)}</p>
        <p class="text-sm text-zinc-300 mt-3">${esc(t.proof.source)}</p>
        <p class="mt-4"><a href="/proof/colorado-hot-tub" class="underline text-zinc-100">Full case study</a></p>
        ${t.key === "grand-junction" ? `<p class="text-zinc-300 mt-4">A Grand Junction example is not on this page. We will not name a local business, or claim a local result, until we have permission.</p>` : ""}
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="price-heading">
      ${h2("price-heading", "Pricing", " mb-4")}
      <p class="text-zinc-300 max-w-3xl">Starter, Growth, Premium, and Enterprise are on the <a href="/pricing" class="underline text-zinc-100">pricing page</a>. Monthly plans are a 12-month term. This town page does not repeat the amounts.</p>
    </section>

    <section id="faq" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="faq-heading">
      ${h2("faq-heading", `Questions from ${t.name} businesses`, " mb-8")}
      <div class="grid md:grid-cols-2 gap-6">
        ${faq}
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 pb-16" aria-labelledby="nearby-heading">
      ${h2("nearby-heading", "Other towns", " mb-3 text-xl")}
      <p class="text-zinc-300 mb-4 max-w-3xl">${inline(local.nearLead)}</p>
      <div class="flex flex-wrap gap-3 text-sm">
        ${near.map((x) => chip(x)).join("\n        ")}
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="book-heading">
      <div class="tp-grad border border-zinc-800 rounded-3xl p-8 sm:p-14 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div class="max-w-2xl">
          ${h2("book-heading", `Talk with Peak Signal about ${t.name}`, " text-white")}
          <p class="text-lg text-[#BFDBFE] mt-3">Call ${PHONE_DISPLAY}, email ${EMAIL}, or send the form. The scoping call is free.</p>
          <p class="flex flex-wrap gap-x-8 gap-y-2 mt-5 text-white font-medium">
            <a href="tel:${PHONE_TEL}" data-ps-location="town" class="hover:underline">${PHONE_DISPLAY}</a>
            <a href="mailto:${EMAIL}" class="hover:underline">${EMAIL}</a>
          </p>
        </div>
        <a href="/free-scoping-call" data-ps-event="scoping" data-ps-location="town" class="inline-flex items-center justify-center px-8 py-4 bg-white text-zinc-950 font-medium rounded-2xl hover:bg-zinc-100 transition-colors text-lg shrink-0">Book a free scoping call</a>
      </div>
      ${leadFormSection({ formId: `town-${t.key}`, page: t.slug, town: t.key })}
    </section>
  </main>

  ${footer}
${navScript}
${leadScript}
${linkedin}
${metaPixel}
${cloudflare}
</body>
</html>
`;
}

let bad = 0;
for (const t of towns) {
  const out = join(root, "seo/landers", `ai-automation-${t.key}-colorado.html`);
  if (t.slug !== `/ai-automation-${t.key}-colorado`) throw new Error(`${t.key}: slug`);
  const html = render(t);
  if (process.argv.includes("--check")) {
    if (!existsSync(out) || readFileSync(out, "utf8") !== html) {
      console.error(`${out.replace(root + "/", "")} is out of date; run node scripts/town-pages/build.mjs`);
      bad = 1;
    }
  } else {
    writeFileSync(out, html);
    console.log("built", t.key);
  }
}
if (process.argv.includes("--check") && !bad) console.log(`OK: ${towns.length} town pages match the template.`);
process.exit(bad);
