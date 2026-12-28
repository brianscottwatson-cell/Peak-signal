/**
 * Shared HTML shell for the Phase 2 pages. The homepage is one of those pages.
 * scripts/town-pages/build.mjs reads the written homepage for nav, footer, and tags.
 */
import { leadFormSection } from "../lead-form.mjs";
import { ADVISOR_PAY_FAQ, SHARED_FAQ } from "./shared-faq.mjs";

export { ADVISOR_PAY_FAQ, SHARED_FAQ };

const SITE = "https://getpeaksignal.com";
const BOOK = "https://calendly.com/hello-peaksignal/30min";

const STYLE = `
    .ps-split { display: grid; gap: 2rem; align-items: start; }
    @media (min-width: 960px) { .ps-split { grid-template-columns: 1.15fr .85fr; } }
    .ps-cards { display: grid; gap: 1.25rem; }
    @media (min-width: 768px) { .ps-cards.ps-2 { grid-template-columns: 1fr 1fr; } .ps-cards.ps-3 { grid-template-columns: 1fr 1fr 1fr; } }
    .ps-card { background: #18181b; border: 1px solid #27272a; border-radius: 24px; padding: 1.5rem; }
    .ps-stat { background: #18181b; border: 1px solid #27272a; border-top: 3px solid #3b82f6; border-radius: 24px; padding: 1.25rem 1.4rem; }
    .ps-scroll { overflow-x: auto; }
    .ps-table { width: 100%; border-collapse: collapse; min-width: 44rem; font-size: .95rem; }
    .ps-table th, .ps-table td { text-align: left; vertical-align: top; border-bottom: 1px solid #27272a; padding: .75rem .7rem; }
    .ps-table th { color: #fafafa; font-weight: 600; }
    .ps-sticky-call { display: none; }
    @media (max-width: 767px) {
      .ps-sticky-call { display: block; position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; background: #09090b; border-top: 1px solid #27272a; padding: 10px 16px; }
      body { padding-bottom: 72px; }
    }
    .ps-steps { display: grid; gap: 1rem; list-style: none; padding: 0; margin: 0; }
    @media (min-width: 768px) { .ps-steps { grid-template-columns: 1fr 1fr 1fr; } }
    .ps-list { margin: 0; padding: 0 0 0 1.25rem; }
    .ps-list li { margin: 0.35rem 0; }
`.trim();

const GTAG = `<!-- Google tag (gtag.js) --><script async src="https://www.googletagmanager.com/gtag/js?id=G-KKCMQKGMM3"></script><script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-KKCMQKGMM3');</script><!-- End Google tag -->`;
const LINKEDIN = `<!-- LinkedIn Insight Tag --><script type="text/javascript">_linkedin_partner_id = "10477556"; window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || []; window._linkedin_data_partner_ids.push(_linkedin_partner_id);</script><script type="text/javascript">(function(l) { if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])}; window.lintrk.q=[]} var s = document.getElementsByTagName("script")[0]; var b = document.createElement("script"); b.type = "text/javascript";b.async = true; b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js"; s.parentNode.insertBefore(b, s);})(window.lintrk);</script><noscript><img height="1" width="1" style="display:none;" alt="" src="https://px.ads.linkedin.com/collect/?pid=10477556&fmt=gif" /></noscript><!-- End LinkedIn Insight Tag -->`;
const META_PIXEL = `<!-- Meta Pixel Code --><script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1819688889287989');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=1819688889287989&ev=PageView&noscript=1" /></noscript><!-- End Meta Pixel Code -->`;
const CLOUDFLARE = `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "6a067e22aec645c6b9e360ce149ae7ad"}'></script><!-- End Cloudflare Web Analytics -->`;

const NAV_LINKS = [
  ["/ai-services", "AI services"],
  ["/technology-advisor", "Technology advisor"],
  ["/pricing", "Pricing"],
  ["/colorado", "Towns"],
  ["/guides", "Guides"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/business-internet-quote", "Get a quote"],
];

function linkList(cls) {
  return NAV_LINKS.map(([href, label]) => `<a href="${href}" class="${cls}">${label}</a>`).join("\n        ");
}

export const NAV = `<nav class="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-lg sticky top-0 z-50">
    <div class="max-w-screen-xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-wrap items-center gap-x-4 gap-y-3">
      <a href="/" class="flex items-center gap-x-2 shrink-0" aria-label="Peak Signal home">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 17L8.5 8.5L12 13L15.5 8.5L21 17" stroke="#3B82F6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M3 17H21" stroke="#3B82F6" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span class="font-display text-xl sm:text-2xl font-semibold tracking-tighter">Peak Signal</span>
      </a>
      <button type="button" class="ps-nav-toggle" aria-expanded="false" aria-controls="ps-mobile-nav" aria-label="Open menu">
        <svg class="ps-icon-open" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <svg class="ps-icon-close" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <div id="ps-desktop-nav" class="hidden md:flex flex-wrap items-center gap-x-6 gap-y-2 lg:gap-x-8 text-sm">
        ${linkList("hover:text-white transition-colors")}
      </div>
      <div class="ps-nav-book flex items-center gap-2 sm:gap-3 w-full sm:w-auto sm:ml-auto">
        <a href="tel:+19706605088" data-ps-location="header" class="hidden md:flex items-center px-3 py-2.5 text-sm font-medium text-zinc-100 hover:text-white">Call 970-660-5088</a>
        <a href="/free-scoping-call" data-ps-event="scoping" data-ps-location="header" class="flex-1 sm:flex-none text-center px-3 sm:px-5 py-2.5 text-sm font-medium bg-white text-zinc-950 hover:bg-zinc-100 transition-colors rounded-xl whitespace-nowrap">Book a free scoping call</a>
      </div>
      <div id="ps-mobile-nav" class="ps-nav-panel" hidden>
        ${linkList("hover:text-white transition-colors")}
        <a href="tel:+19706605088" data-ps-location="header" class="hover:text-white transition-colors">Call 970-660-5088</a>
      </div>
    </div>
  </nav>`;

export const FOOTER = `<footer class="border-t border-zinc-800 py-8">
    <div class="max-w-screen-xl mx-auto px-4 sm:px-6 text-sm text-zinc-400 flex flex-col md:flex-row justify-between items-center gap-y-4 text-center md:text-left">
      <div>
        Peak Signal · businesses in Evergreen and across Colorado
        · <a href="tel:+19706605088" data-ps-location="footer" class="hover:text-zinc-300">970-660-5088</a>
        · <a href="mailto:hello.peaksignal@gmail.com" class="hover:text-zinc-300">hello.peaksignal@gmail.com</a>
      </div>
      <div class="flex flex-wrap justify-center gap-x-6 gap-y-2">
        <a href="/ai-services" class="hover:text-zinc-300">AI services</a>
        <a href="/technology-advisor" class="hover:text-zinc-300">Technology advisor</a>
        <a href="/pricing" class="hover:text-zinc-300">Pricing</a>
        <a href="/colorado" class="hover:text-zinc-300">Towns</a>
        <a href="/about" class="hover:text-zinc-300">About</a>
        <a href="/contact" class="hover:text-zinc-300">Contact</a>
        <a href="/business-internet-quote" class="hover:text-zinc-300" data-ps-location="footer">Business internet quote</a>
        <a href="/privacy" class="hover:text-zinc-300">Privacy</a>
        <a href="/terms" class="hover:text-zinc-300">Terms</a>
      </div>
    </div>
  </footer>`;

const NAV_SCRIPT = `<script>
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

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function faqHtml(items) {
  return items.map((f) => `<article class="ps-card">
          <h3 class="font-display text-xl font-semibold mb-3 text-zinc-100">${esc(f.q)}</h3>
          <p class="text-zinc-300">${esc(f.a)}</p>
        </article>`).join("\n        ");
}

export function jsonLd(obj) {
  return `  <script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/<\//g, "<\\/")}\n  </script>`;
}

export function crumbLd(path, crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.item || `${SITE}${path}`,
    })),
  };
}

export function faqLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function businessLd({ path, description, serviceName, serviceType, areaServed }) {
  const url = `${SITE}${path === "/" ? "/" : path}`;
  return {
    "@context": "https://schema.org",
    "@type": ["ProfessionalService", "LocalBusiness"],
    "@id": `${SITE}/#business`,
    name: "Peak Signal",
    url: `${SITE}/`,
    telephone: "+1-970-660-5088",
    email: "hello.peaksignal@gmail.com",
    description,
    areaServed,
    ...(path === "/"
      ? {
          sameAs: [
            "https://share.google/tvRWiu740mnfh2UmQ",
            "https://clutch.co/profile/peak-signal",
          ],
          address: {
            "@type": "PostalAddress",
            addressLocality: "Evergreen",
            addressRegion: "CO",
            addressCountry: "US",
          },
          openingHours: "Mo-Fr 09:00-17:00",
        }
      : {}),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+1-970-660-5088",
      email: "hello.peaksignal@gmail.com",
      contactType: "customer service",
      areaServed,
      availableLanguage: "English",
    },
    makesOffer: {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        "@id": `${url}#service`,
        name: serviceName,
        serviceType,
        url,
        areaServed,
        provider: { "@id": `${SITE}/#business` },
      },
    },
    potentialAction: [
      { "@type": "ReserveAction", name: "Book a call", target: { "@type": "EntryPoint", url: BOOK, urlTemplate: BOOK } },
      { "@type": "CommunicateAction", name: "Send a message", target: { "@type": "EntryPoint", url: `${SITE}/contact`, urlTemplate: `${SITE}/contact` } },
      { "@type": "ContactAction", name: "Contact Peak Signal", target: { "@type": "EntryPoint", url: `${SITE}/contact`, urlTemplate: `${SITE}/contact` } },
    ],
  };
}

export function serviceLd({ path, name, serviceType, description, areaServed }) {
  const url = `${SITE}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    serviceType,
    url,
    description,
    areaServed,
    provider: { "@id": `${SITE}/#business` },
  };
}

const NAV_CSS = `
    .ps-nav-toggle{display:none;align-items:center;justify-content:center;width:44px;height:44px;margin-left:auto;padding:0;border:1px solid #3f3f46;border-radius:12px;background:transparent;color:#fff;cursor:pointer;flex:0 0 auto}
    .ps-nav-toggle:focus-visible{outline:2px solid #3B82F6;outline-offset:3px}
    .ps-nav-toggle svg{display:block}
    .ps-nav-toggle .ps-icon-close{display:none}
    .ps-nav-toggle[aria-expanded="true"] .ps-icon-open{display:none}
    .ps-nav-toggle[aria-expanded="true"] .ps-icon-close{display:block}
    .ps-nav-panel{display:none;flex-basis:100%;width:100%;max-width:100%;padding:4px 0 8px;box-sizing:border-box}
    .ps-nav-panel a{display:flex;align-items:center;min-height:44px;padding:8px 4px;color:#e4e4e7;text-decoration:none;font-size:1rem;line-height:1.3}
    .ps-nav-panel[hidden]{display:none !important}
    @media (max-width:767px){
      .ps-nav-toggle{display:inline-flex}
      #ps-desktop-nav{display:none !important}
      .ps-nav-panel:not([hidden]){display:block}
      .ps-nav-book{flex:0 0 auto;width:auto;margin-left:auto;order:2}
      .ps-nav-book > a{display:inline-flex;width:auto;padding:8px 14px;font-size:13px}
      .ps-nav-toggle{margin-left:8px;order:3}
      .ps-nav-panel{position:absolute;left:0;right:0;top:100%;flex-basis:auto;width:100%;margin:0;padding:8px 16px 16px;background:#09090B;border-bottom:1px solid #27272A;box-shadow:0 16px 40px rgba(0,0,0,.45);z-index:60}
    }
    @media (min-width:768px){
      .ps-nav-toggle,.ps-nav-panel{display:none !important}
    }
`.trim();

export function crumbNav(crumbs) {
  const parts = crumbs.map((c, i) => {
    const last = i === crumbs.length - 1;
    const item = last || !c.href
      ? `<li aria-current="page">${esc(c.name)}</li>`
      : `<li><a href="${c.href}" class="hover:text-white">${esc(c.name)}</a></li>`;
    return i === 0 ? item : `<li aria-hidden="true">/</li>\n          ${item}`;
  });
  return `<nav aria-label="Breadcrumb" class="text-sm text-zinc-400">
        <ol class="flex flex-wrap items-center gap-x-2">${parts.join("\n          ")}</ol>
      </nav>`;
}

export function ctaBand() {
  return `<section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16">
      <div class="ps-card flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h2 class="font-display text-3xl font-semibold tracking-tighter">Book a free scoping call</h2>
          <p class="text-zinc-300 mt-3 max-w-xl">Tell us what is getting in the way. We reply by phone or email. You can also call the voice agent and hear it pick up.</p>
        </div>
        <div class="flex flex-col gap-3">
          <a href="/free-scoping-call" data-ps-event="scoping" data-ps-location="cta_band" class="inline-flex items-center justify-center px-6 py-3 bg-white text-zinc-950 font-medium rounded-2xl">Book a free scoping call</a>
          <a href="tel:+19706605088" data-ps-event="demo_call" data-ps-location="cta_band" class="inline-flex items-center justify-center px-6 py-3 border border-zinc-600 rounded-2xl text-zinc-100">Hear our voice agent: call 970-660-5088</a>
        </div>
      </div>
    </section>`;
}

export function renderPage({
  path,
  h1,
  title: customTitle,
  description,
  main,
  faqs,
  crumbs,
  extraLd = [],
  formId,
  town = "",
  serviceName,
  serviceType,
  areaServed,
  headExtra = "",
}) {
  const title = customTitle || `${h1} | Peak Signal`;
  const canonical = `${SITE}${path === "/" ? "/" : path}`;
  const blocks = [
    businessLd({ path: path === "/" ? "/" : path, description, serviceName: serviceName || h1, serviceType, areaServed }),
    serviceLd({ path: path === "/" ? "/" : path, name: serviceName || h1, serviceType, description, areaServed }),
    faqLd(faqs),
    crumbLd(path === "/" ? "/" : path, crumbs),
    ...extraLd,
  ];
  const form = formId
    ? leadFormSection({ formId, page: path === "/" ? "/" : path, town })
    : "";
  return `<!DOCTYPE html>
<html lang="en" class="bg-zinc-950">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="Peak Signal">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <link rel="stylesheet" href="/tailwind.css">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600&display=swap');
    html { scroll-padding-top: 9rem; }
    @media (min-width: 768px) { html { scroll-padding-top: 7rem; } }
    body { font-family: 'Inter', system-ui, sans-serif; }
    .font-display { font-family: 'Space Grotesk', 'Inter', sans-serif; font-weight: 600; }
    a:focus-visible, button:focus-visible { outline: 2px solid #3B82F6; outline-offset: 3px; }
    ${STYLE}
  </style>
  <style>
    ${NAV_CSS}
  </style>
  <noscript><style>@media (max-width:767px){#ps-mobile-nav[hidden]{display:block !important}}</style></noscript>
  ${headExtra ? `${headExtra}\n  ` : ""}${GTAG}
  <link rel="icon" href="/images/peak-signal-logo.svg" type="image/svg+xml" />
${blocks.map(jsonLd).join("\n")}
</head>
<body class="bg-zinc-950 text-zinc-200">
  ${NAV}
  <main>
    ${main}
    ${form ? `<section class="max-w-screen-xl mx-auto px-4 sm:px-6 pb-16" id="request">${form}</section>` : ""}
  </main>
  ${FOOTER}
  <div class="ps-sticky-call">
    <a href="tel:+19706605088" data-ps-location="sticky_bar" class="flex items-center justify-center w-full py-3 bg-white text-zinc-950 font-medium rounded-xl">Call 970-660-5088</a>
  </div>
${NAV_SCRIPT}
<script type="module" src="/lead.js"></script>
${LINKEDIN}
${META_PIXEL}
${CLOUDFLARE}
</body>
</html>
`;
}
