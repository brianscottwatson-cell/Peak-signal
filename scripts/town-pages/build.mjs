#!/usr/bin/env node
/**
 * Build the town landers (seo/landers/ai-automation-<town>-colorado.html) from ONE template
 * plus per-town data in scripts/town-pages/data/<town>.json. Adding a town is a data file only:
 * add data/<key>.json (same shape as the others) and run this script, then add the sitemap,
 * vercel.json, router, check-public-links, llms and FEATURE_MAP entries.
 *
 * Shared chrome (head styles, nav, footer, carousel, tracking tags) is read from
 * static-site/index.html at build time, so the town pages cannot drift from the live homepage.
 *
 *   node scripts/town-pages/build.mjs           write the pages
 *   node scripts/town-pages/build.mjs --check   fail if a committed page differs from the build
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
  .map((m) => m[1].replace(/^\s*@import[^\n]*\n/m, "").trim());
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
const carousel = cut(home, '<div class="cht-carousel"', "</script>", "carousel");
const linkedin = cut(home, "<!-- LinkedIn Insight Tag -->", "<!-- End LinkedIn Insight Tag -->", "linkedin");
const cloudflare = cut(home, "<!-- Cloudflare Web Analytics -->", "<!-- End Cloudflare Web Analytics -->", "cloudflare");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => esc(s).replace(/"/g, "&quot;");
const inline = (s) =>
  esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${u}" class="text-zinc-200 underline underline-offset-4 hover:text-white">${t}</a>`);
const jsonld = (obj) => `  <script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/<\//g, "<\\/")}\n  </script>`;


const FORMSPREE = "https://formspree.io/f/mgobgrlr";

function enrichBusiness(t, url, service) {
  const business = { ...t.jsonld.business };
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
  const formTarget = { "@type": "EntryPoint", url: `${url}#lead-form`, urlTemplate: `${url}#lead-form` };
  business.potentialAction = [
    { "@type": "ReserveAction", name: "Book a call", target: bookTarget },
    { "@type": "CommunicateAction", name: "Send a message", target: formTarget },
    { "@type": "ContactAction", name: "Contact Peak Signal", target: formTarget },
  ];
  return { business, service: svc };
}

function leadForm(t) {
  const prefix = `lead-${t.key}`;
  return `<section id="lead-form" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="lead-heading">
      <h2 id="lead-heading" class="font-display text-3xl sm:text-4xl font-semibold tracking-tighter mb-4">Tell us what you need</h2>
      <p class="text-zinc-400 max-w-2xl mb-8">Leave a short note and Peak Signal will get back to you. A free scoping call is the usual next step. You can also book a call, phone, or email below.</p>
      <form id="town-lead-form" action="${FORMSPREE}" method="POST" class="max-w-2xl space-y-6" novalidate>
        <input type="hidden" name="_subject" value="Peak Signal — ${esc(t.name)} inquiry">
        <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
        <input type="hidden" name="town" value="${attr(t.name)}">
        <input type="hidden" name="page" value="${attr(t.slug)}">
        <input type="hidden" name="source" value="town-page">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="${prefix}-name" class="block text-sm font-medium mb-2">Your name</label>
            <input id="${prefix}-name" type="text" name="name" required autocomplete="name" class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3">
          </div>
          <div>
            <label for="${prefix}-business" class="block text-sm font-medium mb-2">Business name</label>
            <input id="${prefix}-business" type="text" name="business_name" required autocomplete="organization" class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3">
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="${prefix}-email" class="block text-sm font-medium mb-2">Email</label>
            <input id="${prefix}-email" type="email" name="email" autocomplete="email" class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3">
          </div>
          <div>
            <label for="${prefix}-phone" class="block text-sm font-medium mb-2">Phone</label>
            <input id="${prefix}-phone" type="tel" name="phone" autocomplete="tel" class="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3">
          </div>
        </div>
        <p class="text-sm text-zinc-400 -mt-2" id="${prefix}-contact-hint">Email or phone — at least one.</p>
        <p class="text-sm text-red-400" id="${prefix}-contact-error" hidden></p>
        <div>
          <label for="${prefix}-help" class="block text-sm font-medium mb-2">What do you want help with</label>
          <textarea id="${prefix}-help" name="help" required rows="4" class="w-full bg-zinc-900 border border-zinc-700 rounded-2xl px-4 py-3"></textarea>
        </div>
        <button type="submit" class="inline-flex items-center justify-center px-8 py-4 bg-white text-zinc-950 font-medium rounded-2xl hover:bg-zinc-100 transition-colors text-lg">Send</button>
      </form>
      <p id="town-lead-success" class="max-w-2xl text-lg text-zinc-200" hidden role="status">Thanks. Peak Signal has your note and will be in touch. You can still book a call below if you would rather talk now.</p>
      <p id="town-lead-error" class="max-w-2xl text-sm text-red-400 mt-4" hidden role="alert">We could not send that just now. Call (970) 660-5088 or email hello.peaksignal@gmail.com, or try again.</p>
    </section>`;
}

function trackingScript(t) {
  const town = JSON.stringify(t.key);
  return `<script>
  (function () {
    var town = ${town};
    function track(name, params) {
      if (typeof gtag === "function") gtag("event", name, params);
    }
    document.addEventListener("click", function (event) {
      var a = event.target && event.target.closest ? event.target.closest("a") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (href.indexOf("calendly.com") !== -1) track("book_setup_call_click", { town: town });
      else if (href.indexOf("tel:") === 0) track("phone_click", { town: town });
      else if (href.indexOf("mailto:") === 0) track("email_click", { town: town });
    });
    var form = document.getElementById("town-lead-form");
    if (!form) return;
    var success = document.getElementById("town-lead-success");
    var fail = document.getElementById("town-lead-error");
    var contactError = document.getElementById("lead-${t.key}-contact-error");
    function show(el, on) { if (el) el.hidden = !on; }
    function hasEmail(value) { return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(value || "").trim()); }
    function hasPhone(value) { return String(value || "").replace(/\\D/g, "").length >= 10; }
    function contactOk() {
      var email = form.elements.namedItem("email");
      var phone = form.elements.namedItem("phone");
      var ok = hasEmail(email && email.value) || hasPhone(phone && phone.value);
      if (contactError) {
        contactError.hidden = ok;
        contactError.textContent = ok ? "" : "Enter an email address or a phone number.";
      }
      return ok;
    }
    function thanks() {
      form.hidden = true;
      show(success, true);
      show(fail, false);
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      show(fail, false);
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (!contactOk()) return;
      if (form.elements.namedItem("_gotcha") && form.elements.namedItem("_gotcha").value) { thanks(); return; }
      var button = form.querySelector("[type=submit]");
      if (button) button.disabled = true;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("form");
          track("generate_lead", { town: town });
          thanks();
        })
        .catch(function () {
          show(fail, true);
          if (button) button.disabled = false;
        });
    });
  })();
</script>`;
}


const towns = readdirSync(dataDir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dataDir, f), "utf8")));
const byKey = new Map(towns.map((t) => [t.key, t]));
const nameOf = (t) => t.name;

const PACKAGE = [
  ["Forward-deployed engineer", "up", "Works with your team inside the tools you already use."],
  ["AI operating system setup", "up", "One harness connecting your email, drive, CRM and phone."],
  ["Live onboarding + role playbooks", "up", "A live session plus a playbook of prompts for each role."],
  ["Monthly support", "mo", "We stay on to tune your bots and add workflows as you grow."],
];
const CHT_PARAGRAPH =
  "Colorado Hot Tub saw +633% calls from Google and +272% website visits in one month (Aug vs. Jul 2026) after Peak Signal rebuilt its site and tuned its search presence and Google Business Profile. That was a site, search, phone and email build for one business, and results vary by business. Source: Google Business Profile performance report, August 2026 vs. July 2026.";

const h2 = (id, text, extra = "") => `<h2${id ? ` id="${id}"` : ""} class="font-display text-3xl sm:text-4xl font-semibold tracking-tighter${extra}">${inline(text)}</h2>`;
const btn = (href, label, cls = "") =>
  `<a href="${href}" target="_blank" rel="noopener" class="inline-flex items-center justify-center px-8 py-4 bg-white text-zinc-950 font-medium rounded-2xl hover:bg-zinc-100 transition-colors text-lg ${cls}">${label}</a>`;
const chip = (t) => `<a href="${slugOf(t)}" class="px-4 py-2 rounded-xl border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors">${esc(t.name)}</a>`;
const slugOf = (t) => t.slug;

function render(t) {
  if (t.proof !== CHT_PARAGRAPH) throw new Error(`${t.key}: CHT paragraph differs from the approved wording`);
  const url = `${SITE}${t.slug}`;
  const h1 = `AI Services for Small Businesses in ${t.name}, CO`;
  const title = `${h1} | Peak Signal`;
  const near = t.near.map((k) => byKey.get(k)).filter(Boolean);
  const others = towns.filter((x) => x.key !== t.key);
  const { business, service } = enrichBusiness(t, url, t.jsonld.service);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const crumbName = `AI Services in ${t.name}, CO`;
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: crumbName, item: url },
    ],
  };
  const services = t.services.blocks
    .map((b) => (b.h3 ? `<h3 class="font-display text-xl font-semibold text-zinc-100 mt-8 mb-2">${inline(b.h3)}</h3>` : `<p class="text-zinc-400 leading-relaxed">${inline(b.p)}</p>`))
    .join("\n          ");
  const start = t.start.blocks.map((b) => `<p class="text-zinc-400 leading-relaxed max-w-3xl">${inline(b.p)}</p>`).join("\n        ");
  const faq = t.faq
    .map((f) => `<article class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8">
          <h3 class="font-display text-xl font-semibold mb-3 text-zinc-100">${inline(f.q)}</h3>
          <p class="text-zinc-400">${inline(f.a)}</p>
        </article>`)
    .join("\n        ");
  const pkg = PACKAGE.map(([name, kind, text]) => `<li class="py-5 border-t border-zinc-800 first:border-t-0 first:pt-1 flex gap-4">
              <span class="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#3B82F6] tp-dot" aria-hidden="true"></span>
              <div>
                <p class="text-zinc-100 font-medium">${esc(name)} <span class="tp-tag ${kind === "up" ? "tp-tag-up" : "tp-tag-mo"}">${kind === "up" ? "Upfront setup" : "Monthly support and maintenance"}</span></p>
                <p class="text-sm text-zinc-400 mt-1">${esc(text)}</p>
              </div>
            </li>`).join("\n            ");
  const bookLead = t.book.blocks[0].p;
  const bookMore = t.book.blocks.slice(1).map((b) => `<p class="text-zinc-400 mt-6 max-w-3xl">${inline(b.p)}</p>`).join("\n      ");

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
    .tp-tag { display: inline-block; font-size: 10.5px; font-weight: 500; letter-spacing: 1.5px; text-transform: uppercase; padding: 3px 8px; border-radius: 6px; margin-left: 6px; vertical-align: 2px; border: 1px solid; }
    .tp-tag-up { color: #93C5FD; border-color: rgba(59, 130, 246, .45); background: rgba(59, 130, 246, .10); }
    .tp-tag-mo { color: #E4E4E7; border-color: #3F3F46; background: #27272A; }
    .tp-dot { box-shadow: 0 0 0 4px rgba(59, 130, 246, .18); }
    .tp-case .cht-carousel { width: min(100%, 25.5rem); }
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
      <nav aria-label="Breadcrumb" class="text-sm text-zinc-400">
        <ol class="flex flex-wrap items-center gap-x-2">
          <li><a href="/" class="hover:text-white">Home</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">${esc(crumbName)}</li>
        </ol>
      </nav>
    </div>

    <section class="tp-hero max-w-screen-xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-10" aria-labelledby="town-h1">
      <div class="max-w-3xl">
        <p class="text-sm font-medium tracking-[3px] text-[#60A5FA] mb-4">PEAK SIGNAL · AI SERVICES</p>
        <h1 id="town-h1" class="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tighter leading-none mb-6">${esc(h1)}</h1>
        <p class="max-w-2xl text-lg sm:text-xl text-zinc-400">${esc(t.meta)}</p>
        <div class="flex flex-wrap items-center gap-6 mt-8">
          ${btn(BOOK, "Book a call")}
          <a href="#package" class="text-zinc-200 underline underline-offset-4 hover:text-white">See what's included</a>
        </div>
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 pb-16" aria-label="About Peak Signal in ${attr(t.name)}">
      <div class="max-w-3xl space-y-4">
        ${t.intro.map((p, i) => `<p class="${i === 0 ? "text-lg text-zinc-200" : "text-zinc-400"} leading-relaxed">${inline(p)}</p>`).join("\n        ")}
      </div>
    </section>

    <section id="package" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="package-heading">
      ${h2("package-heading", "The package")}
      <p class="text-[#60A5FA] mt-3 max-w-2xl">One package for small and growing teams. A forward-deployed engineer sets up AI inside your tools, then stays on to keep it running.</p>
      <div class="mt-8 grid lg:grid-cols-[26rem_1fr] border border-zinc-800 rounded-3xl overflow-hidden bg-zinc-900">
        <div class="tp-grad p-8 sm:p-10 flex flex-col lg:border-r border-zinc-800">
          <p class="text-xs font-medium tracking-[2px] uppercase text-[#93C5FD]">Small business package</p>
          <h3 class="font-display text-3xl sm:text-4xl font-semibold tracking-tighter text-white mt-3 leading-tight">Peak SMB Package</h3>
          <p class="text-[#BFDBFE] mt-4">Built around the work your team already does, starting with a free scoping call.</p>
          <div class="mt-7 space-y-3">
            <div class="rounded-2xl border border-white/15 border-l-[3px] border-l-[#3B82F6] bg-white/5 px-5 py-4"><p class="text-[11px] tracking-[2px] uppercase text-[#93C5FD]">Part 1</p><p class="font-display text-xl font-semibold text-white mt-1">Upfront setup</p></div>
            <div class="rounded-2xl border border-white/15 border-l-[3px] border-l-[#3B82F6] bg-white/5 px-5 py-4"><p class="text-[11px] tracking-[2px] uppercase text-[#93C5FD]">Part 2</p><p class="font-display text-xl font-semibold text-white mt-1">Monthly support and maintenance</p></div>
          </div>
          ${btn(BOOK, "Book a call", "mt-8 w-full")}
          <p class="text-sm text-[#BFDBFE] text-center mt-3">Starts with a free scoping call.</p>
        </div>
        <div class="p-8 sm:p-10">
          <h3 class="font-display text-xl font-semibold text-zinc-100 mb-5">What's included</h3>
          <ul>
            ${pkg}
          </ul>
        </div>
      </div>
    </section>

    <section id="case-study" class="tp-case max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="case-study-heading">
      <div class="grid lg:grid-cols-[45fr_55fr] gap-10 lg:gap-14 items-center">
        <div>
          <p class="text-xs font-medium tracking-[2px] uppercase text-[#60A5FA]">Case study</p>
          ${h2("case-study-heading", "Proof from a Colorado business", " mt-3 mb-5")}
          <p class="text-zinc-400 leading-relaxed">${esc(t.proof)}</p>
          <div class="grid grid-cols-2 gap-4 mt-8">
            <div class="tp-stat"><p class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter text-white">+633%</p><p class="text-[#60A5FA] mt-2 font-medium">Calls from Google</p></div>
            <div class="tp-stat"><p class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter text-white">+272%</p><p class="text-[#60A5FA] mt-2 font-medium">Website visits</p></div>
          </div>
        </div>
        <div class="min-w-0 bg-zinc-900 border border-zinc-800 rounded-3xl px-4 sm:px-7 pt-6 pb-3">
          <p class="text-xs font-medium tracking-[2px] uppercase text-[#60A5FA] mb-4">The build, slide by slide</p>
      ${carousel}
        </div>
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="services-heading">
      <div class="max-w-3xl">
        ${h2("services-heading", t.services.h2, " mb-2")}
        ${services}
      </div>
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="start-heading">
      ${h2("start-heading", t.start.h2, " mb-5")}
        ${start}
    </section>

    <section id="faq" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="faq-heading">
      ${h2("faq-heading", t.faqHeading, " mb-8")}
      <div class="grid md:grid-cols-2 gap-6">
        ${faq}
      </div>
    </section>

    ${leadForm(t)}

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800" aria-labelledby="book-heading">
      <div class="tp-grad border border-zinc-800 rounded-3xl p-8 sm:p-14 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div class="max-w-2xl">
          ${h2("book-heading", t.book.h2, " text-white")}
          <p class="text-lg text-[#BFDBFE] mt-3">${esc(bookLead)}</p>
          <p class="flex flex-wrap gap-x-8 gap-y-2 mt-5 text-white font-medium">
            <a href="tel:${PHONE_TEL}" class="hover:underline">${PHONE_DISPLAY}</a>
            <a href="mailto:${EMAIL}" class="hover:underline">${EMAIL}</a>
          </p>
        </div>
        ${btn(BOOK, "Book a call", "shrink-0")}
      </div>
      ${bookMore}
    </section>

    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 pb-16" aria-labelledby="areas-heading">
      <h2 id="nearby-heading" class="font-display text-xl font-semibold text-zinc-100 mb-3">Nearby towns</h2>
      <div class="flex flex-wrap gap-3 text-sm mb-10">
        ${near.map((x) => chip(x).replace(">" + esc(x.name) + "<", ">AI services in " + esc(x.name) + "<")).join("\n        ")}
      </div>
      <h2 id="areas-heading" class="font-display text-xl font-semibold text-zinc-100 mb-3">Areas we serve</h2>
      <div class="flex flex-wrap gap-3 text-sm">
        <a href="/ai-automation-evergreen-colorado" class="px-4 py-2 rounded-xl border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors">Evergreen</a>
        ${others.map(chip).join("\n        ")}
      </div>
    </section>
  </main>

  ${footer}
${navScript}
${trackingScript(t)}
${linkedin}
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
