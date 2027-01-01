import { internetQuoteForm, internetQuoteFormVariantB, internetQuoteFormVariantC, leadFormSection } from "../lead-form.mjs";
import {
  CONTROL_H1,
  CONTROL_SUBHEAD,
  VARIANT_B_LOGO_CAPTION,
  VARIANT_B_SUBHEAD,
  VARIANT_C_FAQ,
  VARIANT_C_LOGO_CAPTION,
  VARIANT_C_SUBHEAD,
  VARIANT_C_WHATS_HEADING,
  VARIANT_C_WHATS_ITEMS,
  quoteVariantHead,
  quoteVariantH1Script,
} from "../quote-variant.mjs";
import { ADVISOR_PAY_FAQ, SHARED_FAQ } from "./shared-faq.mjs";
import { crumbNav, ctaBand, esc, faqHtml } from "./shell.mjs";

const CO = ["Colorado", "Evergreen, CO", "the Colorado foothills", "the I-70 mountain towns", "the Western Slope"];
const TOWNS = [
  ["/ai-automation-evergreen-colorado", "Evergreen"],
  ["/ai-automation-idaho-springs-colorado", "Idaho Springs"],
  ["/ai-automation-silverthorne-colorado", "Silverthorne"],
  ["/ai-automation-glenwood-springs-colorado", "Glenwood Springs"],
  ["/ai-automation-rifle-colorado", "Rifle"],
  ["/ai-automation-grand-junction-colorado", "Grand Junction"],
  ["/ai-automation-delta-colorado", "Delta"],
];

const townLinks = TOWNS.map(([href, name]) => `<a href="${href}" class="px-4 py-2 rounded-xl border border-zinc-700 text-zinc-200 hover:text-white">${name}</a>`).join("\n          ");

function h2(id, text) {
  return `<h2${id ? ` id="${id}"` : ""} class="font-display text-3xl sm:text-4xl font-semibold tracking-tighter mb-6">${text}</h2>`;
}

function section(id, heading, body, extra = "") {
  return `<section${id ? ` id="${id}"` : ""} class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800 ${extra}">
      ${h2("", heading)}
      ${body}
    </section>`;
}

const proofCard = `<article class="ps-card">
        <p class="text-sm text-[#93C5FD] mb-2">Colorado Hot Tub · one month</p>
        <h3 class="font-display text-2xl font-semibold mb-4">Calls and website visits</h3>
        <div class="grid grid-cols-2 gap-4">
          <div class="ps-stat"><p class="font-display text-4xl text-white">+633%</p><p class="text-[#93C5FD] mt-2">Calls</p></div>
          <div class="ps-stat"><p class="font-display text-4xl text-white">+272%</p><p class="text-[#93C5FD] mt-2">Website visits</p></div>
        </div>
        <p class="text-zinc-100 mt-4">August 2026 compared with July 2026.</p>
        <p class="text-zinc-300 mt-2">Source: Google Business Profile performance report, August 2026 vs. July 2026.</p>
        <p class="text-zinc-300 mt-2">Results vary by business.</p>
        <p class="mt-4"><a href="/proof/colorado-hot-tub" class="text-zinc-100 underline">Read the case study</a></p>
      </article>`;

const priceTeaser = `<div class="ps-cards ps-3">
        <a id="offers" href="/pricing#starter" class="ps-card" data-ps-event="pricing_tier" data-ps-tier="starter"><h3 class="font-display text-2xl">Starter</h3><p class="text-zinc-100 mt-2">from $2,500 up front</p><p class="text-zinc-300">and $1,000 a month</p></a>
        <a href="/pricing#growth" class="ps-card" data-ps-event="pricing_tier" data-ps-tier="growth"><h3 class="font-display text-2xl">Growth</h3><p class="text-zinc-100 mt-2">from $5,000 up front</p><p class="text-zinc-300">and $2,000 a month</p></a>
        <a href="/pricing#premium" class="ps-card" data-ps-event="pricing_tier" data-ps-tier="premium"><h3 class="font-display text-2xl">Premium</h3><p class="text-zinc-100 mt-2">from $10,000 up front</p><p class="text-zinc-300">and $5,000 a month</p></a>
      </div>
      <p class="text-zinc-300 mt-4">Enterprise is custom. Monthly plans are a 12-month term. <a href="/pricing" class="underline text-zinc-100">See pricing</a>.</p>`;

function hero(h1, sub, second) {
  return `<section class="max-w-screen-xl mx-auto px-4 sm:px-6 pt-10 pb-12">
      <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter leading-tight max-w-3xl">${h1}</h1>
      <p class="max-w-2xl text-lg text-zinc-300 mt-6">${sub}</p>
      <div class="flex flex-wrap gap-3 mt-8">
        <a href="/free-scoping-call" data-ps-event="scoping" data-ps-location="hero" class="inline-flex items-center justify-center px-6 py-3 bg-white text-zinc-950 font-medium rounded-2xl">Book a free scoping call</a>
        ${second === null ? "" : second || `<a href="tel:+19706605088" data-ps-event="demo_call" data-ps-location="hero" class="inline-flex items-center justify-center px-6 py-3 border border-zinc-600 rounded-2xl">Hear our voice agent: call 970-660-5088</a>`}
      </div>
    </section>`;
}

function faqs(items) {
  return `<div class="grid md:grid-cols-2 gap-6">${faqHtml(items)}</div>`;
}

const homeFaqs = [...SHARED_FAQ, ADVISOR_PAY_FAQ];

const homeMain = `
    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 pt-10 pb-16">
      <nav aria-label="On this page" class="flex flex-wrap gap-4 text-sm mb-6">
        <a href="#system" class="underline text-zinc-300">The two lanes</a>
        <a href="#offers" class="underline text-zinc-300">Pricing</a>
        <a href="#how" class="underline text-zinc-300">How it works</a>
      </nav>
      <div class="ps-split">
        <div>
          <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter leading-tight">Every call answered. Every lead followed up.</h1>
          <p class="text-lg text-zinc-300 mt-6">Peak Signal sets up AI that answers your phone, handles the follow-up, and keeps your website bringing in calls. We also sort out business internet, phone, and cloud for Colorado businesses. For internet, start with a <a href="/business-internet-quote" class="underline text-zinc-100" data-ps-location="hero">business internet quote</a>. The scoping call is free.</p>
          <div class="flex flex-wrap gap-3 mt-8">
            <a href="/free-scoping-call" data-ps-event="scoping" data-ps-location="hero" class="inline-flex items-center justify-center px-6 py-3 bg-white text-zinc-950 font-medium rounded-2xl">Book a free scoping call</a>
            <a href="tel:+19706605088" data-ps-event="demo_call" data-ps-location="hero" class="inline-flex items-center justify-center px-6 py-3 border border-zinc-600 rounded-2xl">Hear our voice agent: call 970-660-5088</a>
          </div>
          <p class="text-sm text-zinc-400 mt-4">Colorado Hot Tub: calls up 633% in one month (August vs. July 2026).</p>
        </div>
        ${leadFormSection({ formId: "homepage", page: "/", town: "homepage" })}
      </div>
    </section>
    <section id="system" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "Two ways we help")}
      <div class="ps-cards ps-2">
        <article class="ps-card">
          <h3 class="font-display text-2xl mb-3">AI services</h3>
          <ul class="text-zinc-300 ps-list">
            <li>A voice agent that picks up when the business cannot</li>
            <li>Follow-up and workflows you approve before anything is sent</li>
            <li>A website that states services, hours, and how to call</li>
          </ul>
          <p class="mt-4"><a href="/ai-services" class="underline text-zinc-100">AI services</a></p>
        </article>
        <article class="ps-card">
          <h3 class="font-display text-2xl mb-3">Technology advisor</h3>
          <ul class="text-zinc-300 ps-list">
            <li>Business internet, checked for the service address</li>
            <li>Business phone, including a move off aging lines</li>
            <li>Cloud tools, with no bill from Peak Signal for the advice</li>
          </ul>
          <p class="mt-4"><a href="/technology-advisor" class="underline text-zinc-100">Technology advisor</a></p>
        </article>
      </div>
    </section>
    <section id="case-study" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "One published result")}
      ${proofCard}
    </section>
    <section id="how" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "How it works")}
      <ol class="ps-steps">
        <li class="ps-card"><h3 class="font-display text-xl mb-2">1. Free scoping call</h3><p class="text-zinc-300">We learn how the business runs. The call is free.</p></li>
        <li class="ps-card"><h3 class="font-display text-xl mb-2">2. Assessment and strategy</h3><p class="text-zinc-300">We map the tools, the bottlenecks, and a plan. This step follows the call.</p></li>
        <li class="ps-card"><h3 class="font-display text-xl mb-2">3. We build and run it</h3><p class="text-zinc-300">We set up the work and stay on it month to month.</p></li>
      </ol>
    </section>
    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "Pricing, from")}
      ${priceTeaser}
    </section>
    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "Businesses across Colorado")}
      <div class="flex flex-wrap gap-3">${townLinks}
          <a href="/ai-agents-small-business-evergreen" class="px-4 py-2 rounded-xl border border-zinc-700 text-zinc-200 hover:text-white">AI automation and voice agents in Evergreen, CO</a>
          <a href="/ai-websites-evergreen-co" class="px-4 py-2 rounded-xl border border-zinc-700 text-zinc-200 hover:text-white">Web design and local SEO in Evergreen, CO</a></div>
      <p class="text-zinc-300 mt-4"><a href="/colorado" class="underline text-zinc-100">All seven towns</a></p>
    </section>
    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "Guides")}
      <ul class="text-zinc-200 space-y-3">
        <li><a class="underline" href="/guides/what-an-ai-deployment-looks-like">What an AI project looks like</a></li>
        <li><a class="underline" href="/guides/rural-mountain-business-internet-colorado">Business internet in rural and mountain Colorado</a></li>
        <li><a class="underline" href="/guides/ucaas-vs-traditional-business-phone-line">Cloud phone service or a traditional phone line</a></li>
      </ul>
    </section>
    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "Questions")}
      ${faqs(homeFaqs)}
    </section>
    ${ctaBand()}
`;

function spoke({ h1, lede, problem, does, extra, faqs: items }) {
  return `
    ${hero(h1, lede)}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "AI services", href: "/ai-services" }, { name: h1 }])}
    ${section("", "The problem", `<div class="ps-cards ps-3">${problem.map((p) => `<article class="ps-card"><h3 class="font-display text-xl mb-2">${esc(p.t)}</h3><p class="text-zinc-300">${esc(p.d)}</p></article>`).join("")}</div>`)}
    ${section("", "What we do", `<div class="max-w-3xl text-zinc-300 space-y-4">${does.map((p) => `<p>${p}</p>`).join("")}</div>`)}
    ${extra || ""}
    ${section("", "Questions", faqs(items))}
    ${ctaBand()}
  `;
}

const aiFaqs = [
  ...SHARED_FAQ,
  {
    q: "Can I hear the voice agent before a scoping call?",
    a: "Yes. Call 970-660-5088 and ask to hear the voice agent. That call is the same number as our main line. It is a demo of how a voice agent picks up, not a promise about your business.",
  },
];

const advisorFaqs = [
  SHARED_FAQ[1],
  ADVISOR_PAY_FAQ,
  {
    q: "Do you list which internet company serves my town?",
    a: "Not on these pages. What is available changes by address. On a scoping call we check the service address and tell you what we find.",
  },
  {
    q: "Is the advice a separate bill?",
    a: "There is no bill from Peak Signal to the client for the advice. If you switch a service, the provider pays Peak Signal. You still pay the provider for the service you choose.",
  },
  {
    q: "Can Peak Signal order service without me?",
    a: "No. We explain the options. You decide what to buy, and you sign with the provider.",
  },
];

const pages = [];

function add(page) {
  pages.push(page);
}

add({
  path: "/",
  file: "static-site/index.html",
  h1: "Every call answered. Every lead followed up.",
  title: "AI Consultant & Web Design in Evergreen, CO | Peak Signal",
  description: "Peak Signal helps Evergreen and Colorado small businesses with AI consulting, websites, voice agents, follow-up, and business internet. Free scoping call.",
  main: homeMain,
  faqs: homeFaqs,
  crumbs: [{ name: "Home", item: "https://getpeaksignal.com/" }],
  formId: null,
  serviceName: "AI services and technology advice",
  serviceType: ["Voice agent", "Workflow automation", "Website builds", "Business internet advice", "Business phone advice", "Cloud advice"],
  areaServed: CO,
});

add({
  path: "/ai-services",
  file: "static-site/rebuild/ai-services.html",
  h1: "AI services for Colorado businesses",
  description: "Peak Signal sets up a voice agent, follow-up workflows, and websites for Colorado businesses. You approve what is sent. The scoping call is free.",
  faqs: aiFaqs,
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "AI services", item: "https://getpeaksignal.com/ai-services" },
  ],
  formId: "ai-services",
  serviceName: "AI services",
  serviceType: ["Voice agent", "Workflow automation", "Website builds", "Enterprise projects"],
  areaServed: CO,
  main: `
    ${hero("AI services for Colorado businesses", "We set up a voice agent, the follow-up around it, and a website that matches what the phone says. You approve anything that is sent in the business name.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "AI services" }])}
    ${section("", "What gets in the way", `<div class="ps-cards ps-3">
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Missed calls</h3><p class="text-zinc-300">The phone rings while everyone is on a job or with a customer.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Slow follow-up</h3><p class="text-zinc-300">A quote or a question sits because the next step is still in someone's head.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">A site that does not bring calls</h3><p class="text-zinc-300">Hours, services, or the phone number are hard to find, or they do not match what a caller hears.</p></article>
    </div>`)}
    ${section("", "What we set up", `<div class="ps-cards ps-2">
      <article class="ps-card"><h3 class="font-display text-2xl mb-2"><a href="/ai-services/ai-receptionist" class="hover:underline">Voice agent</a></h3><p class="text-zinc-300">Picks up, answers common questions, and sends you a summary. One-time setup is on the pricing page.</p></article>
      <article class="ps-card"><h3 class="font-display text-2xl mb-2"><a href="/ai-services/workflow-automation" class="hover:underline">Workflow automation</a></h3><p class="text-zinc-300">Follow-up, reminders, and draft quotes. A single workflow is quoted after the scoping call. We do not publish a price for one workflow.</p></article>
      <article class="ps-card"><h3 class="font-display text-2xl mb-2"><a href="/ai-services/website-builds" class="hover:underline">Website builds</a></h3><p class="text-zinc-300">A site with your services, hours, and a clear way to call. One-time build price is on the pricing page.</p></article>
      <article class="ps-card"><h3 class="font-display text-2xl mb-2"><a href="/ai-services/enterprise" class="hover:underline">Enterprise</a></h3><p class="text-zinc-300">A custom project for a larger team. Priced after a scoping call.</p></article>
    </div>`)}
    ${section("", "How we work", `<ol class="ps-steps">
      <li class="ps-card"><h3 class="font-display text-xl mb-2">Scoping call</h3><p class="text-zinc-300">Free. We learn the calls, the tools, and the bottleneck.</p></li>
      <li class="ps-card"><h3 class="font-display text-xl mb-2">Assessment and strategy</h3><p class="text-zinc-300">We write what we would change and what we would leave alone.</p></li>
      <li class="ps-card"><h3 class="font-display text-xl mb-2">Build and monthly care</h3><p class="text-zinc-300">We build the scoped work and stay on it.</p></li>
    </ol>`)}
    ${section("", "A published result", proofCard)}
    ${section("", "Plans", `<p class="text-zinc-300 mb-6">Monthly plans are a 12-month term. Figures are the published starting amounts.</p>${priceTeaser}`)}
    ${section("", "Towns", `<div class="flex flex-wrap gap-3">${townLinks}</div>`)}
    ${section("", "Questions", faqs(aiFaqs))}
    ${ctaBand()}
  `,
});

add({
  path: "/ai-services/ai-receptionist",
  file: "static-site/rebuild/ai-services/ai-receptionist.html",
  h1: "A voice agent for business calls",
  description: "Peak Signal sets up a voice agent that answers business calls, summarizes them, and hands back anything that needs a person. One-time setup is $2,500. The scoping call is free.",
  formId: "ai-receptionist",
  serviceName: "Voice agent",
  serviceType: ["Voice agent"],
  areaServed: CO,
  faqs: [
    { q: "What is a voice agent?", a: "A voice agent answers the business phone, handles questions you have approved, and sends a summary of the call. A person still handles anything you want back." },
    { q: "How do I hear one?", a: "Call 970-660-5088. That number reaches Peak Signal, and you can ask to hear the voice agent." },
    { q: "What does the one-time setup cost?", a: "The voice agent setup is $2,500 one time. Monthly care, if you want it, is part of a plan on the pricing page. A single workflow is not included in that figure." },
    SHARED_FAQ[2],
    SHARED_FAQ[1],
  ],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "AI services", href: "/ai-services", item: "https://getpeaksignal.com/ai-services" },
    { name: "Voice agent", item: "https://getpeaksignal.com/ai-services/ai-receptionist" },
  ],
  main: `
    ${hero("A voice agent for business calls", "It picks up when the shop cannot, answers the questions you have approved, and sends a summary. Call 970-660-5088 to hear ours.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "AI services", href: "/ai-services" }, { name: "Voice agent" }])}
    ${section("", "Where calls get lost", `<div class="ps-cards ps-3">
      <article class="ps-card"><h3 class="font-display text-xl mb-2">On a job</h3><p class="text-zinc-300">Trades and field teams cannot stop to pick up.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">After hours</h3><p class="text-zinc-300">A caller who needs hours, directions, or a person on call gets voicemail.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">The same questions</h3><p class="text-zinc-300">Hours, service area, and how to book come up on every other call.</p></article>
    </div>`)}
    ${section("", "What the setup includes", `<div class="max-w-3xl text-zinc-300 space-y-4">
      <p>We write the answers with you, connect the voice agent to the business number you choose, and send call summaries to the inbox you name.</p>
      <p>The one-time voice agent setup is $2,500. That figure is the setup, not a monthly plan and not a single workflow. Monthly plans are on the <a class="underline text-zinc-100" href="/pricing">pricing page</a>.</p>
      <p>You decide which calls the agent finishes and which ones it hands to a person.</p>
    </div>`)}
    ${section("", "Questions", faqs([
      { q: "What is a voice agent?", a: "A voice agent answers the business phone, handles questions you have approved, and sends a summary of the call. A person still handles anything you want back." },
      { q: "How do I hear one?", a: "Call 970-660-5088. That number reaches Peak Signal, and you can ask to hear the voice agent." },
      { q: "What does the one-time setup cost?", a: "The voice agent setup is $2,500 one time. Monthly care, if you want it, is part of a plan on the pricing page. A single workflow is not included in that figure." },
      SHARED_FAQ[2],
      SHARED_FAQ[1],
    ]))}
    ${ctaBand()}
  `,
});

add({
  path: "/ai-services/workflow-automation",
  file: "static-site/rebuild/ai-services/workflow-automation.html",
  h1: "Workflow automation for service businesses",
  description: "Peak Signal automates follow-up, reminders, and draft quotes for service businesses. You approve what is sent. A single workflow is quoted after a scoping call.",
  formId: "workflow-automation",
  serviceName: "Workflow automation",
  serviceType: ["Workflow automation"],
  areaServed: CO,
  faqs: [
    { q: "What is a workflow here?", a: "A workflow is one repeated path, such as a missed-call follow-up or a draft quote. We scope it on the call. We do not publish a price for a single workflow." },
    { q: "Will it send to my customers on its own?", a: "Only if you turn that on. The default is a draft that waits for someone at the business." },
    SHARED_FAQ[3],
    SHARED_FAQ[1],
    { q: "Where do the monthly plans fit?", a: "Starter, Growth, and Premium include a set of workflows scoped on the call, plus monthly care, on a 12-month term. The amounts are on the pricing page." },
  ],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "AI services", href: "/ai-services", item: "https://getpeaksignal.com/ai-services" },
    { name: "Workflow automation", item: "https://getpeaksignal.com/ai-services/workflow-automation" },
  ],
  main: `
    ${hero("Workflow automation for service businesses", "Follow-up, reminders, and draft quotes, using the email and files you already have. You approve what goes out.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "AI services", href: "/ai-services" }, { name: "Workflow automation" }])}
    ${section("", "The repeated work", `<div class="ps-cards ps-3">
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Missed-call follow-up</h3><p class="text-zinc-300">Someone has to remember to call back.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Draft quotes</h3><p class="text-zinc-300">Job details get retyped into a document.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Status updates</h3><p class="text-zinc-300">Customers ask where things stand, and the answer lives in one person's head.</p></article>
    </div>`)}
    ${section("", "How a workflow is priced", `<div class="max-w-3xl text-zinc-300 space-y-4">
      <p>A single workflow is not given a public price. Ask for a quote. We scope it on the free scoping call, then the assessment and strategy say what it would take.</p>
      <p>The monthly plans on the <a class="underline text-zinc-100" href="/pricing">pricing page</a> include a set of workflows, not a menu of one-off prices.</p>
    </div>`)}
    ${section("", "Questions", faqs([
      { q: "What is a workflow here?", a: "A workflow is one repeated path, such as a missed-call follow-up or a draft quote. We scope it on the call. We do not publish a price for a single workflow." },
      { q: "Will it send to my customers on its own?", a: "Only if you turn that on. The default is a draft that waits for someone at the business." },
      SHARED_FAQ[3],
      SHARED_FAQ[1],
      { q: "Where do the monthly plans fit?", a: "Starter, Growth, and Premium include a set of workflows scoped on the call, plus monthly care, on a 12-month term. The amounts are on the pricing page." },
    ]))}
    ${ctaBand()}
  `,
});

add({
  path: "/ai-services/website-builds",
  file: "static-site/rebuild/ai-services/website-builds.html",
  h1: "Website builds for service businesses",
  description: "Peak Signal builds websites for service businesses, with services, hours, and a way to call. A website build is $5,000 one time. The scoping call is free.",
  formId: "website-builds",
  serviceName: "Website builds",
  serviceType: ["Website builds"],
  areaServed: CO,
  faqs: [
    { q: "What does the website build cost?", a: "A website build is $5,000 one time. Monthly care, if you want it, is part of a plan on the pricing page." },
    { q: "Do you promise a search ranking?", a: "No. We build a clear site and can tune a Google Business Profile. Rankings are not promised. Results vary." },
    { q: "Can the phone and the site say the same thing?", a: "Yes. The voice agent can use the same approved answers as the site, so callers and visitors are not told two different things." },
    SHARED_FAQ[1],
    SHARED_FAQ[3],
  ],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "AI services", href: "/ai-services", item: "https://getpeaksignal.com/ai-services" },
    { name: "Website builds", item: "https://getpeaksignal.com/ai-services/website-builds" },
  ],
  main: `
    ${hero("Website builds for service businesses", "A site that states what you do, where you are, and how to call. Updates should not take a project. A website build is $5,000 one time.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "AI services", href: "/ai-services" }, { name: "Website builds" }])}
    ${section("", "What we build", `<div class="max-w-3xl text-zinc-300 space-y-4">
      <p>Services, hours, service area, and a phone number a person can find. The copy is yours. We do not invent reviews.</p>
      <p>The one-time website build is $5,000. That is the build, not a monthly plan. Plans that include a site and monthly care are on the <a class="underline text-zinc-100" href="/pricing">pricing page</a>.</p>
      <p>Colorado Hot Tub is the published example: calls +633% and website visits +272% in August 2026 compared with July 2026. Results vary by business. <a class="underline text-zinc-100" href="/proof/colorado-hot-tub">Case study</a>.</p>
    </div>`)}
    ${section("", "Questions", faqs([
      { q: "What does the website build cost?", a: "A website build is $5,000 one time. Monthly care, if you want it, is part of a plan on the pricing page." },
      { q: "Do you promise a search ranking?", a: "No. We build a clear site and can tune a Google Business Profile. Rankings are not promised. Results vary." },
      { q: "Can the phone and the site say the same thing?", a: "Yes. The voice agent can use the same approved answers as the site, so callers and visitors are not told two different things." },
      SHARED_FAQ[1],
      SHARED_FAQ[3],
    ]))}
    ${ctaBand()}
  `,
});

add({
  path: "/ai-services/enterprise",
  file: "static-site/rebuild/ai-services/enterprise.html",
  h1: "Enterprise projects",
  description: "Peak Signal scopes custom AI projects for larger teams. Pricing is custom. The scoping call is free. This page replaces the old AI deployments page.",
  formId: "enterprise",
  serviceName: "Enterprise AI projects",
  serviceType: ["Enterprise projects"],
  areaServed: CO,
  faqs: [
    { q: "Who is Enterprise for?", a: "A business with more than one location, a larger staff, or a rollout that does not fit Starter, Growth, or Premium. We say so on the scoping call if a smaller plan fits." },
    { q: "What does it cost?", a: "Enterprise is custom. We do not publish a starting price. The scoping call is free, and a proposal follows the assessment and strategy." },
    { q: "Does this replace our software?", a: "In most cases, no. We connect the tools the team already uses. Accounts stay with the business." },
    SHARED_FAQ[2],
    SHARED_FAQ[1],
  ],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "AI services", href: "/ai-services", item: "https://getpeaksignal.com/ai-services" },
    { name: "Enterprise", item: "https://getpeaksignal.com/ai-services/enterprise" },
  ],
  main: `
    ${hero("Enterprise projects", "A custom AI project for a larger team: more locations, a wider set of workflows, and a named point of contact. The price is scoped, not listed.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "AI services", href: "/ai-services" }, { name: "Enterprise" }])}
    ${section("", "What custom means", `<div class="max-w-3xl text-zinc-300 space-y-4">
      <p>We start with a free scoping call. An assessment and a strategy follow. The proposal names the build, the monthly care, and the term.</p>
      <p>The old AI deployments address now lands here. The work is the same kind of project: a person from Peak Signal works with your team on a system that sits on the tools you already use.</p>
      <p>Starter, Growth, and Premium are listed on the <a class="underline text-zinc-100" href="/pricing">pricing page</a> for businesses that fit a plan.</p>
    </div>`)}
    ${section("", "Questions", faqs([
      { q: "Who is Enterprise for?", a: "A business with more than one location, a larger staff, or a rollout that does not fit Starter, Growth, or Premium. We say so on the scoping call if a smaller plan fits." },
      { q: "What does it cost?", a: "Enterprise is custom. We do not publish a starting price. The scoping call is free, and a proposal follows the assessment and strategy." },
      { q: "Does this replace our software?", a: "In most cases, no. We connect the tools the team already uses. Accounts stay with the business." },
      SHARED_FAQ[2],
      SHARED_FAQ[1],
    ]))}
    ${ctaBand()}
  `,
});

const advisorIntro = "There is no bill from Peak Signal to the client for this advice. When a business switches internet, phone, or cloud service, the provider pays Peak Signal. You still pay the provider for the service you choose. The scoping call is free.";

const ADVISOR_LOGOS = [
  ["comcast-business.svg", "Comcast Business logo", 81, 28],
  ["spectrum-business.png", "Spectrum Business logo", 98, 28],
  ["att.svg", "AT&T logo", 68, 28],
  ["starlink.svg", "Starlink logo", 155, 22],
  ["ringcentral.svg", "RingCentral logo", 185, 28],
  ["zoom.svg", "Zoom logo", 123, 28],
  ["t-mobile-for-business.svg", "T-Mobile for Business logo", 139, 28],
];

function providerStrip() {
  const items = ADVISOR_LOGOS.map(([file, alt, width, height]) =>
    `<li><img src="/assets/logos/${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async"></li>`,
  ).join("\n        ");
  return `<section class="max-w-screen-xl mx-auto px-4 sm:px-6 pb-10" aria-labelledby="providers-heading">
      <h2 id="providers-heading" class="text-sm font-medium text-zinc-400 mb-4">Providers we can help you with</h2>
      <ul class="ps-logos">
        ${items}
      </ul>
    </section>
    <style>
      .ps-logos { display: flex; flex-wrap: nowrap; align-items: center; justify-content: space-between; gap: 1.75rem; list-style: none; margin: 0; padding: 0; }
      .ps-logos li { flex: 1 1 0; min-width: 0; display: flex; align-items: center; justify-content: center; height: 4rem; }
      .ps-logos img { display: block; width: 100%; height: 100%; object-fit: contain; object-position: center; filter: brightness(0) invert(1); opacity: 0.84; }
      @media (max-width: 767px) {
        .ps-logos { flex-wrap: wrap; justify-content: center; column-gap: 1rem; row-gap: 1.35rem; }
        .ps-logos li { flex: 0 0 calc(25% - 0.75rem); height: 3.25rem; }
      }
    </style>`;
}

add({
  path: "/technology-advisor",
  file: "static-site/rebuild/technology-advisor.html",
  h1: "Technology advice for internet, phone, and cloud",
  description: "Peak Signal advises Colorado businesses on business internet, phone, and cloud. There is no bill from Peak Signal for the advice. The scoping call is free.",
  formId: "technology-advisor",
  serviceName: "Technology advice",
  serviceType: ["Business internet advice", "Business phone advice", "Cloud advice"],
  areaServed: CO,
  faqs: advisorFaqs,
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Technology advisor", item: "https://getpeaksignal.com/technology-advisor" },
  ],
  main: `
    ${hero("Technology advice for internet, phone, and cloud", advisorIntro)}
    ${providerStrip()}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "Technology advisor" }])}
    ${section("", "What businesses ask about", `<div class="ps-cards ps-3">
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Slow or uneven internet</h3><p class="text-zinc-300">The connection at the shop is not the connection the last quote assumed.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Aging phone lines</h3><p class="text-zinc-300">Copper lines are being retired, and the replacement is not obvious.</p></article>
      <article class="ps-card"><h3 class="font-display text-xl mb-2">Too many vendors</h3><p class="text-zinc-300">Internet, phone, and cloud each came from a different place, and nobody has the whole picture.</p></article>
    </div>`)}
    ${section("", "What we advise on", `<div class="ps-cards ps-3">
      <article class="ps-card"><h3 class="font-display text-2xl mb-2"><a class="hover:underline" href="/technology-advisor/business-internet">Business internet</a></h3><p class="text-zinc-300">Checked at the service address. Availability changes by address.</p></article>
      <article class="ps-card"><h3 class="font-display text-2xl mb-2"><a class="hover:underline" href="/technology-advisor/business-phone">Business phone</a></h3><p class="text-zinc-300">A phone system for the size of the team, including a path off a copper line.</p></article>
      <article class="ps-card"><h3 class="font-display text-2xl mb-2"><a class="hover:underline" href="/technology-advisor/cloud">Cloud</a></h3><p class="text-zinc-300">The file, email, and meeting tools the business already leans on.</p></article>
    </div>`)}
    ${section("", "How the advice is paid", `<div class="max-w-3xl text-zinc-300 space-y-4"><p>${advisorIntro}</p><p>We do not order service unless you decide to. A quote for connectivity still uses the form on the <a class="underline text-zinc-100" href="/telecom#quote">telecom page</a>.</p></div>`)}
    ${section("", "How we work", `<p class="text-zinc-300 max-w-3xl">Free scoping call, then an assessment and a strategy, then a switch if you want one, then monthly care if you want us to stay on it.</p>`)}
    ${section("", "Towns", `<div class="flex flex-wrap gap-3">${townLinks}</div>`)}
    ${section("", "Questions", faqs(advisorFaqs))}
    ${ctaBand()}
  `,
});

function advisorSpoke(path, file, h1, description, body, extraFaqs) {
  const items = [...extraFaqs, ADVISOR_PAY_FAQ, SHARED_FAQ[1]];
  add({
    path,
    file,
    h1,
    description,
    formId: path.split("/").pop(),
    serviceName: h1,
    serviceType: [h1],
    areaServed: CO,
    faqs: items,
    crumbs: [
      { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
      { name: "Technology advisor", href: "/technology-advisor", item: "https://getpeaksignal.com/technology-advisor" },
      { name: h1, item: `https://getpeaksignal.com${path}` },
    ],
    main: `
      ${hero(h1, description)}
      ${crumbNav([{ name: "Home", href: "/" }, { name: "Technology advisor", href: "/technology-advisor" }, { name: h1 }])}
      ${body}
      ${section("", "Questions", faqs(items))}
      ${ctaBand()}
    `,
  });
}

advisorSpoke(
  "/technology-advisor/business-internet",
  "static-site/rebuild/technology-advisor/business-internet.html",
  "Business internet",
  "Peak Signal checks business internet at the service address. Availability changes by address. There is no bill from Peak Signal for the advice.",
  section("", "What we look at", `<div class="max-w-3xl text-zinc-300 space-y-4">
    <p>Fiber, cable, fixed wireless, and satellite are different products. Which of them can be ordered depends on the address, not the town name.</p>
    <p>We do not publish a carrier list on this page. On a scoping call we check the service address. Mountain and foothills addresses often differ from the address across the street.</p>
    <p>${advisorIntro}</p>
    <p>Related reading: <a class="underline text-zinc-100" href="/guides/rural-mountain-business-internet-colorado">business internet in rural and mountain Colorado</a>.</p>
  </div>`),
  [
    { q: "Can you tell me the internet companies in my town?", a: "Not as a list that applies to every address. We check the service address on a scoping call." },
    { q: "What if the connection drops?", a: "We can talk through a backup on the scoping call. What is possible depends on the address. We do not promise uptime." },
  ],
);

advisorSpoke(
  "/technology-advisor/business-phone",
  "static-site/rebuild/technology-advisor/business-phone.html",
  "Business phone",
  "Peak Signal advises on business phone systems, including a move off aging copper lines. There is no bill from Peak Signal for the advice.",
  section("", "What we look at", `<div class="max-w-3xl text-zinc-300 space-y-4">
    <p>Some businesses still have a copper line. Some have a cloud phone system. Some have a mix. The useful question is which calls must reach a person, and which can be summarized.</p>
    <p>A voice agent, from the AI services lane, can sit on the phone system you keep. That setup is priced on the <a class="underline text-zinc-100" href="/pricing">pricing page</a>, not on this page.</p>
    <p>${advisorIntro}</p>
    <p>Related reading: <a class="underline text-zinc-100" href="/guides/ucaas-vs-traditional-business-phone-line">cloud phone service or a traditional line</a>.</p>
  </div>`),
  [
    { q: "My phone company is retiring a copper line. What now?", a: "Bring the address and the current bill to a scoping call. We will say what kinds of replacement are worth pricing. We do not pick the provider for you on this page." },
    { q: "Is a voice agent the same as a phone system?", a: "No. A phone system is how the calls are delivered. A voice agent answers calls. They can be used together. The voice agent has its own setup price." },
  ],
);

advisorSpoke(
  "/technology-advisor/cloud",
  "static-site/rebuild/technology-advisor/cloud.html",
  "Cloud software for a business",
  "Peak Signal advises on the cloud file, email, and meeting tools a business already uses. There is no bill from Peak Signal for the advice.",
  section("", "What we look at", `<div class="max-w-3xl text-zinc-300 space-y-4">
    <p>Email, shared files, and the customer list are usually already in a cloud tool. The advice is whether those tools match how the business works, and whether the AI lane can sit on top of them without a replacement.</p>
    <p>We do not sell a named cloud bundle on this page. ${advisorIntro}</p>
  </div>`),
  [
    { q: "Do I have to change my email?", a: "Not as a rule. The assessment says whether the current email can stay. Accounts stay with the business." },
    { q: "Is cloud advice part of an AI plan?", a: "It can be. The AI plans are priced separately on the pricing page. This advice, on its own, has no bill from Peak Signal." },
  ],
);

const pricingFaqs = [
  { q: "What is included in a monthly plan?", a: "Each plan names a starting build: locations, a site, a voice agent, workflows, and a level of monthly care. The exact scope is written after the scoping call, in the assessment and strategy." },
  { q: "What does the 12-month term mean?", a: "The monthly price is for a 12-month term. It is not a month-to-month rate. The up-front amount is paid at the start of the build." },
  { q: "What does the up-front amount cover?", a: "The up-front amount covers the build we scope for that plan: the site, the voice agent, and the workflows named in the proposal. Monthly care is the monthly amount." },
  { q: "What if we outgrow a plan?", a: "We scope the next plan. Moving up is a new proposal, not an automatic change." },
  { q: "Why is a single workflow not priced?", a: "A single workflow is ask-for-a-quote. The website build ($5,000) and the voice agent ($2,500) are the one-time prices we publish. Both are one time." },
];

add({
  path: "/pricing",
  file: "static-site/rebuild/pricing.html",
  h1: "Pricing",
  description: "Peak Signal plans: Starter $2,500 up front and $1,000 a month, Growth $5,000 and $2,000 a month, Premium $10,000 and $5,000 a month, Enterprise custom. Monthly plans are a 12-month term.",
  formId: "pricing",
  serviceName: "Peak Signal plans",
  serviceType: ["Starter", "Growth", "Premium", "Enterprise"],
  areaServed: CO,
  faqs: pricingFaqs,
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Pricing", item: "https://getpeaksignal.com/pricing" },
  ],
  main: `
    ${hero("Pricing", "Plans scale by locations, workflows, and how much support you want. Monthly plans are a 12-month term. The scoping call is free.", null)}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "Pricing" }])}
    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "Monthly plans")}
      <div class="ps-scroll">
        <table class="ps-table">
          <thead>
            <tr><th> </th><th id="starter">Starter</th><th id="growth">Growth</th><th id="premium">Premium</th><th id="enterprise">Enterprise</th></tr>
          </thead>
          <tbody>
            <tr><th>Up front</th><td>$2,500</td><td>$5,000</td><td>$10,000</td><td>Custom</td></tr>
            <tr><th>Monthly</th><td>$1,000</td><td>$2,000</td><td>$5,000</td><td>Custom</td></tr>
            <tr><th>Best for</th><td>One location and a small staff</td><td>A busier front desk or more than one location</td><td>Several locations</td><td>A wider rollout</td></tr>
            <tr><th>Locations and staff</th><td>One site</td><td>More than one site</td><td>Several sites</td><td>Custom</td></tr>
            <tr><th>Site</th><td>One website</td><td>One website, more pages</td><td>More than one website</td><td>Custom</td></tr>
            <tr><th>Voice agent</th><td>One voice agent</td><td>One voice agent, more call paths</td><td>Voice agent across locations</td><td>Custom</td></tr>
            <tr><th>Workflows</th><td>A small set, scoped on the call</td><td>More workflows</td><td>A wider set</td><td>Custom</td></tr>
            <tr><th>CRM</th><td>Connect what you have</td><td>Connect what you have</td><td>Connect what you have</td><td>Custom</td></tr>
            <tr><th>Reviews</th><td>Not included</td><td>Setup help</td><td>Setup help and a monthly look</td><td>Custom</td></tr>
            <tr><th>Guides</th><td>Not included</td><td>Not included</td><td>A short internal guide</td><td>Custom</td></tr>
            <tr><th>Strategy</th><td>At the start</td><td>At the start</td><td>At the start, and a quarterly call</td><td>Custom</td></tr>
            <tr><th>Reporting</th><td>A monthly note</td><td>A monthly note</td><td>A monthly note and a call</td><td>Custom</td></tr>
            <tr><th>Point person</th><td>Shared</td><td>Shared</td><td>A named point person</td><td>Custom</td></tr>
          </tbody>
        </table>
      </div>
      <p class="text-zinc-300 mt-4">Monthly plans are a 12-month term. Results vary. Nothing on this page promises a ranking or a result.</p>
      <div class="flex flex-wrap gap-3 mt-6">
        <a href="/free-scoping-call" data-ps-event="pricing_tier" data-ps-tier="starter" class="px-4 py-2 rounded-xl bg-white text-zinc-950">Talk about Starter</a>
        <a href="/free-scoping-call" data-ps-event="pricing_tier" data-ps-tier="growth" class="px-4 py-2 rounded-xl border border-zinc-600">Talk about Growth</a>
        <a href="/free-scoping-call" data-ps-event="pricing_tier" data-ps-tier="premium" class="px-4 py-2 rounded-xl border border-zinc-600">Talk about Premium</a>
        <a href="/free-scoping-call" data-ps-event="pricing_tier" data-ps-tier="enterprise" class="px-4 py-2 rounded-xl border border-zinc-600">Talk about Enterprise</a>
      </div>
    </section>
    <section id="a-la-carte" class="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
      ${h2("", "One-time work")}
      <div class="ps-cards ps-3">
        <article class="ps-card"><h3 class="font-display text-2xl">Website build</h3><p class="text-zinc-100 mt-2">$5,000</p><p class="text-zinc-300">One time. <a class="underline" href="/ai-services/website-builds">Website builds</a></p></article>
        <article class="ps-card"><h3 class="font-display text-2xl">Voice agent</h3><p class="text-zinc-100 mt-2">$2,500</p><p class="text-zinc-300">One time. <a class="underline" href="/ai-services/ai-receptionist">Voice agent</a></p></article>
        <article class="ps-card"><h3 class="font-display text-2xl">A single workflow</h3><p class="text-zinc-100 mt-2">Ask for a quote</p><p class="text-zinc-300">No public price. <a class="underline" href="/ai-services/workflow-automation">Workflow automation</a></p></article>
      </div>
    </section>
    ${section("", "Technology advisor", `<p class="text-zinc-300 max-w-3xl">${advisorIntro}</p>`)}
    ${section("", "How it starts", `<ol class="ps-steps">
      <li class="ps-card"><h3 class="font-display text-xl mb-2">Free scoping call</h3><p class="text-zinc-300">We learn the business.</p></li>
      <li class="ps-card"><h3 class="font-display text-xl mb-2">Assessment and strategy</h3><p class="text-zinc-300">We write what we recommend.</p></li>
      <li class="ps-card"><h3 class="font-display text-xl mb-2">Proposal</h3><p class="text-zinc-300">You see the plan, the price, and the term before any build.</p></li>
    </ol>`)}
    ${section("", "Questions", faqs(pricingFaqs))}
    ${ctaBand()}
  `,
});

const scopingFaqs = [
  { q: "What happens on the call?", a: "We ask how calls, follow-up, the website, and the internet and phone lines work today. Thirty minutes is the usual length. The call is free." },
  { q: "What comes after?", a: "An assessment and a strategy are the next step if there's a fit. A proposal follows if there is work to do." },
  { q: "Do I have to buy anything?", a: "No. The call is a conversation. A proposal is separate, and you can stop there." },
  SHARED_FAQ[2],
];

add({
  path: "/free-scoping-call",
  file: "static-site/rebuild/free-scoping-call.html",
  h1: "A free scoping call",
  description: "Book a free scoping call with Peak Signal. The call covers how the business runs. An assessment and a strategy follow. The call is the free step.",
  formId: "free-scoping-call",
  serviceName: "Free scoping call",
  serviceType: ["Scoping call"],
  areaServed: CO,
  faqs: scopingFaqs,
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Free scoping call", item: "https://getpeaksignal.com/free-scoping-call" },
  ],
  main: `
    ${hero("A free scoping call", "Tell us how the business runs. We will say whether AI services, technology advice, or both are worth a next step. The call is free.", `<a href="https://calendly.com/hello-peaksignal/30min" class="inline-flex items-center justify-center px-6 py-3 bg-white text-zinc-950 font-medium rounded-2xl">Pick a time</a>`)}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "Free scoping call" }])}
    ${section("", "What the call covers", `<ul class="text-zinc-300 ps-list max-w-3xl">
      <li>Who calls, and what happens when nobody picks up</li>
      <li>How quotes and follow-up get done today</li>
      <li>Whether the website matches the phone</li>
      <li>Internet, phone, and cloud, if that is the question</li>
    </ul>`)}
    ${section("", "What follows", `<p class="text-zinc-300 max-w-3xl">An assessment and a strategy. Then a proposal if there is work to do. You can also call 970-660-5088 or use the form on this page. If you already sent the form, the confirmation is on the <a class="underline text-zinc-100" href="/thank-you">thank-you page</a>.</p>`)}
    ${section("", "Questions", faqs(scopingFaqs))}
  `,
});

add({
  path: "/thank-you",
  file: "static-site/rebuild/thank-you.html",
  h1: "Thanks, we will call or email you",
  description: "Peak Signal has the request. We will call or email. You can also call 970-660-5088 or pick a time.",
  formId: "thank-you",
  serviceName: "Contact Peak Signal",
  serviceType: ["Scoping call"],
  areaServed: CO,
  faqs: [
    { q: "What happens next?", a: "We will call or email you about the request. You can also call 970-660-5088 or pick a time on the calendar." },
    SHARED_FAQ[1],
  ],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Thank you", item: "https://getpeaksignal.com/thank-you" },
  ],
  main: `
    <section class="max-w-screen-xl mx-auto px-4 sm:px-6 pt-16 pb-16">
      <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter">Thanks, we will call or email you</h1>
      <p class="text-lg text-zinc-300 mt-6 max-w-2xl">We have the note if you used the form. If you want to talk now, call or pick a time.</p>
      <div class="flex flex-wrap gap-3 mt-8">
        <a href="tel:+19706605088" data-ps-location="thank_you" class="inline-flex items-center justify-center px-6 py-3 bg-white text-zinc-950 font-medium rounded-2xl">Call 970-660-5088</a>
        <a href="https://calendly.com/hello-peaksignal/30min" class="inline-flex items-center justify-center px-6 py-3 border border-zinc-600 rounded-2xl">Pick a time</a>
      </div>
    </section>
    ${section("", "Questions", faqs([{ q: "What happens next?", a: "We will call or email you about the request. You can also call 970-660-5088 or pick a time on the calendar." }, SHARED_FAQ[1]]))}
  `,
});

add({
  path: "/colorado",
  file: "static-site/rebuild/colorado.html",
  h1: "Colorado towns we serve",
  description: "Peak Signal serves businesses in Evergreen, Idaho Springs, Silverthorne, Glenwood Springs, Rifle, Grand Junction, and Delta. The scoping call is free.",
  formId: "colorado",
  serviceName: "AI services and technology advice in Colorado",
  serviceType: ["AI services", "Technology advice"],
  areaServed: CO,
  faqs: [...SHARED_FAQ.slice(0, 2), { q: "Are more towns listed?", a: "These seven towns have pages. We have not added more town pages in this set. If your town is not listed, the scoping call still works. We work from Evergreen and by phone." }],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Colorado", item: "https://getpeaksignal.com/colorado" },
  ],
  main: `
    ${hero("Colorado towns we serve", "Each town page is written for that place: the business district, the kind of businesses there, and what we do. These are the seven live towns.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "Colorado" }])}
    ${section("", "Towns", `<ul class="space-y-3 text-lg">${TOWNS.map(([href, name]) => `<li><a class="underline text-zinc-100" href="${href}">${name}</a></li>`).join("")}</ul>`)}
    ${section("", "Questions", faqs([...SHARED_FAQ.slice(0, 2), { q: "Are more towns listed?", a: "These seven towns have pages. We have not added more town pages in this set. If your town is not listed, the scoping call still works. We work from Evergreen and by phone." }]))}
    ${ctaBand()}
  `,
});

const chtFaqs = [
  { q: "What changed for Colorado Hot Tub?", a: "Calls were up 633% and website visits were up 272% in August 2026 compared with July 2026. The source is the Google Business Profile performance report. Results vary by business." },
  { q: "What did Peak Signal do?", a: "Peak Signal rebuilt the website and tuned the search presence and the Google Business Profile. The comparison is one month, August 2026 against July 2026." },
  { q: "Is there a customer quote?", a: "Not on this page. A quote will be added only after the business approves the words." },
];

add({
  path: "/proof/colorado-hot-tub",
  file: "static-site/rebuild/proof/colorado-hot-tub.html",
  h1: "Colorado Hot Tub, one month of results",
  description: "Colorado Hot Tub: calls +633% and website visits +272% in August 2026 compared with July 2026. Source: Google Business Profile performance report. Results vary.",
  formId: "colorado-hot-tub",
  serviceName: "Website and search work",
  serviceType: ["Website builds"],
  areaServed: ["Evergreen, CO", "Colorado"],
  faqs: chtFaqs,
  extraLd: [{
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Colorado Hot Tub, one month of results",
    datePublished: "2026-12-09",
    author: { "@type": "Organization", name: "Peak Signal", url: "https://getpeaksignal.com/" },
    publisher: { "@type": "Organization", name: "Peak Signal", url: "https://getpeaksignal.com/" },
    description: "Calls +633% and website visits +272% for Colorado Hot Tub, August 2026 compared with July 2026.",
    mainEntityOfPage: "https://getpeaksignal.com/proof/colorado-hot-tub",
  }],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Proof", href: "/proof", item: "https://getpeaksignal.com/proof" },
    { name: "Colorado Hot Tub", item: "https://getpeaksignal.com/proof/colorado-hot-tub" },
  ],
  main: `
    ${hero("Colorado Hot Tub, one month of results", "Calls +633% and website visits +272%, August 2026 compared with July 2026. Results vary by business.", `<a href="https://coloradohottubllc.com/" class="inline-flex items-center justify-center px-6 py-3 border border-zinc-600 rounded-2xl">coloradohottubllc.com</a>`)}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "Proof", href: "/proof" }, { name: "Colorado Hot Tub" }])}
    ${section("", "The numbers", `<div class="grid grid-cols-2 gap-4 max-w-xl">
      <div class="ps-stat"><p class="font-display text-4xl text-white">+633%</p><p class="text-[#93C5FD] mt-2">Calls</p></div>
      <div class="ps-stat"><p class="font-display text-4xl text-white">+272%</p><p class="text-[#93C5FD] mt-2">Website visits</p></div>
    </div>
    <p class="text-zinc-100 mt-4">One month: August 2026 compared with July 2026.</p>
    <p class="text-zinc-300 mt-2">Source: Google Business Profile performance report, August 2026 vs. July 2026.</p>`)}
    ${section("", "The situation", `<p class="text-zinc-300 max-w-3xl">Colorado Hot Tub is a shop in Evergreen. The site and the Google Business Profile were the public face of the business. Peak Signal rebuilt the site and tuned the search presence and the profile. This page does not add other statistics.</p>`)}
    ${section("", "What we did", `<ul class="text-zinc-300 ps-list max-w-3xl space-y-2">
      <li>Rebuilt the website.</li>
      <li>Tuned the search presence and the Google Business Profile.</li>
      <li>Compared August 2026 with July 2026 on the Google Business Profile performance report.</li>
    </ul>`)}
    ${section("", "What changed", `<p class="text-zinc-300 max-w-3xl">Calls +633%. Website visits +272%. The period is one month, August 2026 against July 2026. Results vary by business.</p>`)}
    ${section("", "Questions", faqs(chtFaqs))}
    ${ctaBand()}
  `,
});

add({
  path: "/proof",
  file: "static-site/rebuild/proof.html",
  h1: "Work we can show",
  description: "Published proof from Peak Signal. Colorado Hot Tub: calls +633% and website visits +272% in August 2026 compared with July 2026. Results vary.",
  formId: "proof",
  serviceName: "Peak Signal case studies",
  serviceType: ["Case studies"],
  areaServed: CO,
  faqs: [chtFaqs[0]],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Proof", item: "https://getpeaksignal.com/proof" },
  ],
  main: `
    ${hero("Work we can show", "We publish a result only when the numbers and the name are approved. One case study is live.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "Proof" }])}
    ${section("", "Published", proofCard)}
    ${section("", "Questions", faqs([chtFaqs[0]]))}
    ${ctaBand()}
  `,
});

add({
  path: "/guides",
  file: "static-site/rebuild/guides.html",
  h1: "Guides for businesses",
  description: "Guides from Peak Signal on AI projects, business internet in mountain Colorado, and business phone. The scoping call is free.",
  formId: "guides",
  serviceName: "Peak Signal guides",
  serviceType: ["Guides"],
  areaServed: CO,
  faqs: [SHARED_FAQ[0], SHARED_FAQ[1]],
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Guides", item: "https://getpeaksignal.com/guides" },
  ],
  main: `
    ${hero("Guides for businesses", "Plain-language notes on AI projects, internet, and phone. These four are the guides on the site today.")}
    ${crumbNav([{ name: "Home", href: "/" }, { name: "Guides" }])}
    ${section("", "Guides", `<ul class="space-y-4 text-lg max-w-3xl">
      <li><a class="underline text-zinc-100" href="/guides/what-an-ai-deployment-looks-like">What an AI project looks like</a></li>
      <li><a class="underline text-zinc-100" href="/guides/rural-mountain-business-internet-colorado">Business internet in rural and mountain Colorado</a></li>
      <li><a class="underline text-zinc-100" href="/guides/ucaas-vs-traditional-business-phone-line">Cloud phone service or a traditional phone line</a></li>
      <li><a class="underline text-zinc-100" href="/guides/how-a-telecom-agent-gets-paid">How a technology advisor is paid</a></li>
    </ul>`)}
    ${section("", "Questions", faqs([SHARED_FAQ[0], SHARED_FAQ[1]]))}
    ${ctaBand()}
  `,
});

// Logo files are the companies' own press or brand artwork.
// Comcast Business: https://corporate.comcast.com/media/img/original/2026/06/corporate_CB-Logo-Press-Release-Page-16x9.png
//   (press page https://corporate.comcast.com/press/photos). Transparent padding cropped; artwork unchanged.
// Spectrum Business: https://corporate.charter.com/media-library/logos
//   Spectrum Business Logo.zip → Black/Spectrum_Business_Logo_R_Black_RGB.png
// Zayo: https://www.zayo.com/wp-content/uploads/zayo-logo-orange.png (the logo file on zayo.com, linked from its home page); artwork unchanged.
// Verizon: https://www.verizon.com/about/news/media-resources/attachment?fid=659efada3d6332d6155ce81c
//   New Verizon Logo Pack.zip → DIGITAL/SVG/Verizon_SolidWordmark_blk_RGB.svg
// Lumen: https://www.lumen.com/content/dam/lumen/logo/Lumen-logo-R.svg
//   (press page https://www.lumen.com/en-us/news/press-resources.html)
// AT&T and T-Mobile for Business: the files already published on /technology-advisor.
const QUOTE_LOGOS = [
  ["comcast-business-press.png", "Comcast Business logo", 168, 55],
  ["spectrum-business-wordmark.png", "Spectrum Business logo", 154, 44],
  ["zayo-wordmark.png", "Zayo logo", 124, 40],
  ["att.svg", "AT&T logo", 68, 28],
  ["verizon.svg", "Verizon logo", 110, 45],
  ["lumen.svg", "Lumen logo", 128, 18],
  ["t-mobile-for-business.svg", "T-Mobile for Business logo", 139, 28],
];

function quoteLogoStrip() {
  const items = QUOTE_LOGOS.map(([file, alt, width, height]) =>
    `<li><img src="/assets/logos/${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async"></li>`,
  ).join("\n        ");
  return `<section class="ps-quote-logos max-w-screen-xl mx-auto px-4 sm:px-6 pb-10" aria-labelledby="providers-heading" aria-label="Business internet providers">
      <h2 id="providers-heading" class="ps-quote-control-only text-sm font-medium text-zinc-400 mb-4">Business internet providers</h2>
      <p class="ps-quote-b-only text-sm font-medium text-zinc-400 mb-4">${VARIANT_B_LOGO_CAPTION}</p>
      <p class="ps-quote-c-only text-sm font-medium text-zinc-400 mb-4">${VARIANT_C_LOGO_CAPTION}</p>
      <ul class="ps-logos">
        ${items}
      </ul>
    </section>
    <style>
      .ps-logos { display: flex; flex-wrap: nowrap; align-items: center; justify-content: space-between; gap: 1.75rem; list-style: none; margin: 0; padding: 0; }
      .ps-logos li { flex: 1 1 0; min-width: 0; display: flex; align-items: center; justify-content: center; height: 4rem; }
      .ps-logos img { display: block; width: 100%; height: 100%; object-fit: contain; object-position: center; filter: brightness(0) invert(1); opacity: 0.84; }
      @media (max-width: 767px) {
        .ps-logos { flex-wrap: wrap; justify-content: center; column-gap: 1rem; row-gap: 1.35rem; }
        .ps-logos li { flex: 0 0 calc(25% - 0.75rem); height: 3.25rem; }
      }
    </style>`;
}

const quoteFaqs = [
  { q: "What do you need for the quote?", a: "The business address and an email. We email a quote for business internet at that address." },
  { q: "Is the price the same at every address?", a: "No. What can be ordered, and the price, depend on the service address." },
];

add({
  path: "/business-internet-quote",
  file: "static-site/rebuild/business-internet-quote.html",
  h1: CONTROL_H1,
  description: "Send a business address and an email. Peak Signal emails a business internet quote for that address.",
  formId: null,
  serviceName: "Business internet quote",
  serviceType: ["Business internet quote"],
  areaServed: CO,
  faqs: quoteFaqs,
  crumbs: [
    { name: "Home", href: "/", item: "https://getpeaksignal.com/" },
    { name: "Business internet quote", item: "https://getpeaksignal.com/business-internet-quote" },
  ],
  headExtra: quoteVariantHead(),
  main: `
    <section class="ps-quote-hero max-w-screen-xl mx-auto px-4 sm:px-6 pt-10 pb-12">
      <h1 id="quote-h1" class="font-display text-4xl sm:text-5xl font-semibold tracking-tighter leading-tight max-w-3xl">${CONTROL_H1}</h1>
      ${quoteVariantH1Script()}
      <p class="ps-quote-control-only max-w-2xl text-lg text-zinc-300 mt-6">${CONTROL_SUBHEAD}</p>
      <p class="ps-quote-b-only max-w-2xl text-lg text-zinc-300 mt-6">${VARIANT_B_SUBHEAD}</p>
      <p class="ps-quote-c-only ps-quote-c-subhead">${VARIANT_C_SUBHEAD}</p>
    </section>
    <div class="ps-quote-c-only ps-quote-c-form">
      ${internetQuoteFormVariantC({ formId: "business-internet-quote", page: "/business-internet-quote" })}
    </div>
    <section class="ps-quote-c-only ps-quote-c-whats" aria-labelledby="quote-c-whats-heading">
      <h2 id="quote-c-whats-heading">${VARIANT_C_WHATS_HEADING}</h2>
      <ul>
        ${VARIANT_C_WHATS_ITEMS.map((item) => `<li>${item}</li>`).join("\n        ")}
      </ul>
    </section>
    ${quoteLogoStrip()}
    <section class="ps-quote-c-only ps-quote-c-faq" aria-labelledby="quote-c-faq-heading">
      <h2 id="quote-c-faq-heading">Questions</h2>
      ${VARIANT_C_FAQ.map((item) => `<article>
        <h3>${item.q}</h3>
        <p>${item.a}</p>
      </article>`).join("\n      ")}
      <a class="ps-quote-c-call" href="tel:+19706605088">Prefer to call? 970-660-5088</a>
    </section>
    <div class="ps-quote-crumb max-w-screen-xl mx-auto px-4 sm:px-6 py-4">
      ${crumbNav([{ name: "Home", href: "/" }, { name: "Business internet quote" }])}
    </div>
    <div class="ps-quote-form max-w-screen-xl mx-auto px-4 sm:px-6 pt-10 pb-16" id="request">
      <div class="ps-quote-control-only">
      ${internetQuoteForm({ formId: "business-internet-quote", page: "/business-internet-quote" })}
      </div>
      <div class="ps-quote-b-only">
      ${internetQuoteFormVariantB({ formId: "business-internet-quote", page: "/business-internet-quote" })}
      </div>
    </div>
    ${section("", "Questions", faqs(quoteFaqs), "ps-quote-faq")}
  `,
});

export const PAGES = pages;
