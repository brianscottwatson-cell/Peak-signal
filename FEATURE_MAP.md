# Feature map

Each `##` heading is one public route. The heading is the route only, so `scripts/check-feature-map.mjs` can parse it.

These routes come from `static-site/*.html`, `static-site/guides/*.html` (served at `/guides/<slug>`), `seo/landers/*.html`, the Express routers, and `vercel.json`. Vercel rewrites each route to the source file below. `/contact.html` and the other `.html` aliases are the same pages, not extra sections.

`/sitemap.xml` and `/robots.txt` are not HTML pages. The Google Search Console verification file is served by the routers and is not a page, so it is not listed. Ops pages are not public marketing routes.

Nav links are the anchors in the header `<nav>` (or the lander header nav). CTAs are the button-style actions. A control that is both is listed in both places.

Every public page loads Google Analytics 4 (G-KKCMQKGMM3) with the standard gtag.js snippet in `<head>`, then the LinkedIn Insight Tag (partner 10477556, standard snippet) and the Cloudflare Web Analytics snippet before `</body>`. All three load for every visitor (no Do Not Track or Global Privacy Control skip). `scripts/check-public-links.mjs` fails if a public page file lacks the GA4 tag or the LinkedIn Insight Tag, or has either twice.

`scripts/check-seo.mjs` checks the HTML pages in this map, except `/sitemap.xml` and `/robots.txt`. It runs in the guardrail workflow. After HTML entities and whitespace are normalized, `<title>` must equal `<h1 text> | Peak Signal`. A page that needs a different title is listed, with a comment, in `scripts/seo.config.json`. The homepage, about, contact, privacy, and terms titles are on that list. Each page also needs one `<h1>`, a meta description, a canonical link, and `og:title` and `twitter:title` equal to `<title>`. Every URL in `seo/sitemap.xml` must map to a file in the repo.

## /

- Route: /
- Source file: static-site/index.html
- Purpose: Homepage for AI-first modernization, with the Foundation, Solutions, Colorado Hot Tub case study, FAQ, and a booked call.
- H1: Modernize your business.
- Key sections:
  - Foundation
  - Solutions
  - Case study
  - Frequently Asked Questions
  - Book a call
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - coloradohottubllc.com → https://coloradohottubllc.com/
  - AI Deployments → /ai-deployments
  - privacy policy → /privacy
- Forms: none
- JSON-LD @types: ProfessionalService, Person, FAQPage
- Nav links:
  - Peak Signal → /
  - The System → #system
  - Offers → #offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → #how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /contact

- Route: /contact
- Source file: static-site/contact.html
- Purpose: General inquiry and assessment request, by a booked call or the contact form. Telecom quote requests are sent to the form on /telecom (link under the phone number). No telecom quote fields here.
- H1: Book a call
- Key sections:
  - Booking call
  - Assessment form
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Book a 30-min call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - 970-660-5088 → tel:+19706605088
  - telecom quote form → /telecom#quote
  - Privacy Policy → /privacy
  - Terms → /terms
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Request my assessment
- JSON-LD @types: none
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - Telecom → /telecom
  - About → /about
  - Privacy → /privacy
  - Terms → /terms

## /grok

- Route: /grok
- Source file: static-site/grok.html
- Purpose: Launch-hold landing page for Grok Bot setup. noindex,nofollow; not in the sitemap, llms.txt or any nav until SpaceXSI approves in writing. The partner line and the SpaceXSI Transformation Partner badge are removed and get added back after that written approval. A small inline script copies utm_source, utm_medium, utm_campaign, utm_content and utm_term from the page URL onto every booking link. GA4 and the LinkedIn Insight Tag load site-wide (see above). peak-linkedin-conversion-id is empty, so booking clicks send no LinkedIn conversion; when it is set, each click sends lintrk track with that conversion ID. Each booking click sends GA4 event book_setup_call_click (cta_position hero/pricing/closing, utm_source, utm_campaign, utm_content). /privacy discloses Google Analytics and the Insight Tag.
- H1: Your team's new crew.
- Key sections:
  - Hero
  - Three steps
  - Proof (Colorado Hot Tub, same card as /ai-deployments)
  - What you get
  - Grok Bot wordmark
  - Closing booking call
- CTAs:
  - Book a setup call → https://calendly.com/hello-peaksignal/30min
  - Book a setup call → https://calendly.com/hello-peaksignal/30min
  - Book a setup call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - Peak Signal home → /
  - Send us a note → /contact
  - Privacy → /privacy
  - Terms → /terms
- Forms: none
- JSON-LD @types: none

## /about

- Route: /about
- Source file: static-site/about.html
- Purpose: About Peak Signal, the studio in Evergreen, Colorado.
- H1: About Peak Signal
- Key sections: none
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - See the Colorado Hot Tub case study → /#case-study
- Forms: none
- JSON-LD @types: ProfessionalService, Person
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /ai-deployments

- Route: /ai-deployments
- Source file: static-site/ai-deployments.html
- Purpose: AI implementation engagement. A free scoping call, a paid deep-dive assessment, then an embedded forward deployed engineer who sets up an AI operating system for a US company.
- H1: AI Deployments
- Key sections:
  - What it is
  - What the AI operating system is
  - How an engagement runs
  - What your team keeps
  - Who it's for
  - Proof
  - Who does the work
  - FAQ
  - Start with a free scoping call
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Book a 30-minute call → https://calendly.com/hello-peaksignal/30min
  - Request an assessment → /contact
- In-page links:
  - See the case study → /#case-study
  - privacy policy → /privacy
- Forms: none
- JSON-LD @types: Service, FAQPage
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /telecom

- Route: /telecom
- Source file: static-site/telecom.html
- Purpose: Catalog of business phone, UCaaS, and connectivity vendors, with the telecom quote form on the page (#quote). Business services only. Every "Request a quote" control (hero, vendor cards) scrolls to that form, with every flag value; vendor cards prefill the vendor. The form posts to POST /api/telecom/quote-request. With PEAK_TELECOM_INTAKE_ENABLED=1 the request is queued, gets a loc8 draft when the partner env is set, and Peak gets the intake notice. With the intake flag off the same validation runs and Peak gets one notice; nothing is queued and no draft is built. If that API cannot be reached, the page sends the fields to the contact-form Formspree inbox instead. The visitor sees the same success message either way. /telecom/quote 301s to /telecom#quote and keeps the query. With PEAK_TELECOM_CHAT=1 the in-page chat also mounts, above the form; the form stays. The two flags are independent and default off. No customer quote email is sent. The form has no action attribute (it posts with fetch), so Forms below reads none.
- H1: Telecom & Connectivity
- Key sections:
  - How this catalog works
  - Telecom catalog
  - More vendors
  - Want a quote or information? (the quote form)
  - Quote and opportunity chat (off unless PEAK_TELECOM_CHAT=1)
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Request a quote → /telecom#quote
  - Call 970-660-5088 → tel:+19706605088
- In-page links:
  - Request a quote → /telecom#quote
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
- Forms: none
- JSON-LD @types: Service, Organization, ContactPoint, Country, OpeningHoursSpecification, OfferCatalog, Offer, CommunicateAction, EntryPoint
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /privacy

- Route: /privacy
- Source file: static-site/privacy.html
- Purpose: Privacy policy for the site and the text program.
- H1: Privacy Policy
- Key sections:
  - What I collect
  - How I use it
  - Text messages (SMS)
  - Who else sees this
  - How long I keep it
  - How to reach me
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - contact form → /contact.html
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - https://peak-signal.vercel.app/contact.html → /contact.html
  - Privacy Policy → https://www.linkedin.com/legal/privacy-policy
  - Cookie Policy → https://www.linkedin.com/legal/cookie-policy
  - Privacy Policy → https://policies.google.com/privacy
  - how it uses data from sites that use its services → https://policies.google.com/technologies/partner-sites
  - browser add-on to opt out of Google Analytics → https://tools.google.com/dlpage/gaoptout
- Forms: none
- JSON-LD @types: none
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - Telecom → /telecom
  - Privacy → /privacy
  - Terms → /terms
  - Contact → /contact

## /terms

- Route: /terms
- Source file: static-site/terms.html
- Purpose: Terms for the site and the text program.
- H1: Terms
- Key sections:
  - The Peak Signal text program
  - The website and the work
  - Using the site
  - How to reach me
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - Privacy Policy → /privacy.html
  - peak-signal.vercel.app → https://peak-signal.vercel.app
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - https://peak-signal.vercel.app/contact.html → /contact.html
- Forms: none
- JSON-LD @types: none
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - Telecom → /telecom
  - Privacy → /privacy
  - Terms → /terms
  - Contact → /contact

## /ai-websites-evergreen-co

- Route: /ai-websites-evergreen-co
- Source file: seo/landers/ai-websites-evergreen-co.html
- Purpose: Landing page for a local website build in Evergreen.
- H1: Website & SEO in Evergreen, CO
- Key sections:
  - Who this is for
  - What you get (Capture)
  - Works with the tools you already use
  - How it works with the rest of Peak Signal
  - Evergreen & foothills
  - FAQ
- CTAs:
  - Book a site review → /contact
  - Contact Peak Signal → /contact
- In-page links:
  - Peak Signal → /
  - Capture → /ai-websites-evergreen-co
  - Answer → /ai-agents-small-business-evergreen
  - Keep → /ai-automation-evergreen-colorado
  - contact → /contact
  - Capture Evergreen → /ai-websites-evergreen-co
  - AI automation Evergreen → /ai-automation-evergreen-colorado
  - AI agents Evergreen → /ai-agents-small-business-evergreen
- Forms: none
- JSON-LD @types: ProfessionalService, Person
- Nav links:
  - Capture → /ai-websites-evergreen-co
  - Keep → /ai-automation-evergreen-colorado
  - Answer → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-automation-evergreen-colorado

- Route: /ai-automation-evergreen-colorado
- Source file: seo/landers/ai-automation-evergreen-colorado.html
- Purpose: Landing page for follow-up automation in Evergreen.
- H1: AI Harness & Integrations in Evergreen, CO
- Key sections:
  - The pain
  - What we automate (Keep)
  - Where the website & phone fit
  - Simple stack story
  - Example flows
  - FAQ
- CTAs:
  - Map your first automation → /contact
  - Contact Peak Signal → /contact
- In-page links:
  - Peak Signal → /
  - Keep → /ai-automation-evergreen-colorado
  - Capture → /ai-websites-evergreen-co
  - Answer → /ai-agents-small-business-evergreen
  - Capture Evergreen → /ai-websites-evergreen-co
  - AI automation Evergreen → /ai-automation-evergreen-colorado
  - AI agents Evergreen → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
- Forms: none
- JSON-LD @types: ProfessionalService, Person
- Nav links:
  - Capture → /ai-websites-evergreen-co
  - Keep → /ai-automation-evergreen-colorado
  - Answer → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-automation-idaho-springs-colorado

- Route: /ai-automation-idaho-springs-colorado
- Source file: seo/landers/ai-automation-idaho-springs-colorado.html
- Purpose: Town landing page for AI consulting, automation and websites for small service businesses in Idaho Springs. Works remotely from Evergreen.
- H1: AI Consulting, Automation & Websites in Idaho Springs, CO
- Key sections:
  - What Peak Signal does for Idaho Springs businesses
  - Proof from a Colorado business
  - How we would start
  - Questions Idaho Springs owners ask
  - Book a call
  - Nearby towns
  - Areas we serve
- CTAs:
  - Contact Peak Signal → /contact
- In-page links:
  - AI automation in Silverthorne → /ai-automation-silverthorne-colorado
  - AI automation in Glenwood Springs → /ai-automation-glenwood-springs-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: none
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - Website → /ai-websites-evergreen-co
  - AI Harness → /ai-automation-evergreen-colorado
  - Voice & Email → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-automation-silverthorne-colorado

- Route: /ai-automation-silverthorne-colorado
- Source file: seo/landers/ai-automation-silverthorne-colorado.html
- Purpose: Town landing page for AI consulting, automation and websites for small service businesses in Silverthorne. Works remotely from Evergreen.
- H1: AI Consulting, Automation & Websites in Silverthorne, CO
- Key sections:
  - What Peak Signal does for Silverthorne businesses
  - Proof from a Colorado business
  - How we would start
  - Questions Silverthorne owners ask
  - Book a call
  - Nearby towns
  - Areas we serve
- CTAs:
  - Contact Peak Signal → /contact
- In-page links:
  - AI automation in Idaho Springs → /ai-automation-idaho-springs-colorado
  - AI automation in Glenwood Springs → /ai-automation-glenwood-springs-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: none
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - Website → /ai-websites-evergreen-co
  - AI Harness → /ai-automation-evergreen-colorado
  - Voice & Email → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-automation-glenwood-springs-colorado

- Route: /ai-automation-glenwood-springs-colorado
- Source file: seo/landers/ai-automation-glenwood-springs-colorado.html
- Purpose: Town landing page for AI consulting, automation and websites for small service businesses in Glenwood Springs. Works remotely from Evergreen.
- H1: AI Consulting, Automation & Websites in Glenwood Springs, CO
- Key sections:
  - What Peak Signal does for Glenwood Springs businesses
  - Proof from a Colorado business
  - How we would start
  - Questions Glenwood Springs owners ask
  - Book a call
  - Nearby towns
  - Areas we serve
- CTAs:
  - Contact Peak Signal → /contact
- In-page links:
  - AI automation in Rifle → /ai-automation-rifle-colorado
  - AI automation in Silverthorne → /ai-automation-silverthorne-colorado
  - AI automation in Idaho Springs → /ai-automation-idaho-springs-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: none
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - Website → /ai-websites-evergreen-co
  - AI Harness → /ai-automation-evergreen-colorado
  - Voice & Email → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-automation-rifle-colorado

- Route: /ai-automation-rifle-colorado
- Source file: seo/landers/ai-automation-rifle-colorado.html
- Purpose: Town landing page for AI consulting, automation and websites for small service businesses in Rifle. Works remotely from Evergreen.
- H1: AI Consulting, Automation & Websites in Rifle, CO
- Key sections:
  - What Peak Signal does for Rifle businesses
  - Proof from a Colorado business
  - How we would start
  - Questions Rifle owners ask
  - Book a call
  - Nearby towns
  - Areas we serve
- CTAs:
  - Contact Peak Signal → /contact
- In-page links:
  - AI automation in Glenwood Springs → /ai-automation-glenwood-springs-colorado
  - AI automation in Grand Junction → /ai-automation-grand-junction-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: none
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - Website → /ai-websites-evergreen-co
  - AI Harness → /ai-automation-evergreen-colorado
  - Voice & Email → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-automation-grand-junction-colorado

- Route: /ai-automation-grand-junction-colorado
- Source file: seo/landers/ai-automation-grand-junction-colorado.html
- Purpose: Town landing page for AI consulting, automation and websites for small service businesses in Grand Junction. Works remotely from Evergreen.
- H1: AI Consulting, Automation & Websites in Grand Junction, CO
- Key sections:
  - What Peak Signal does for Grand Junction businesses
  - Proof from a Colorado business
  - How we would start
  - Questions Grand Junction owners ask
  - Book a call
  - Nearby towns
  - Areas we serve
- CTAs:
  - Contact Peak Signal → /contact
- In-page links:
  - AI automation in Rifle → /ai-automation-rifle-colorado
  - AI automation in Delta → /ai-automation-delta-colorado
  - AI automation in Glenwood Springs → /ai-automation-glenwood-springs-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: none
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - Website → /ai-websites-evergreen-co
  - AI Harness → /ai-automation-evergreen-colorado
  - Voice & Email → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-automation-delta-colorado

- Route: /ai-automation-delta-colorado
- Source file: seo/landers/ai-automation-delta-colorado.html
- Purpose: Town landing page for AI consulting, automation and websites for small service businesses in Delta. Works remotely from Evergreen.
- H1: AI Consulting, Automation & Websites in Delta, CO
- Key sections:
  - What Peak Signal does for Delta businesses
  - Proof from a Colorado business
  - How we would start
  - Questions Delta owners ask
  - Book a call
  - Nearby towns
  - Areas we serve
- CTAs:
  - Contact Peak Signal → /contact
- In-page links:
  - AI automation in Grand Junction → /ai-automation-grand-junction-colorado
  - AI automation in Rifle → /ai-automation-rifle-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: none
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - Website → /ai-websites-evergreen-co
  - AI Harness → /ai-automation-evergreen-colorado
  - Voice & Email → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /ai-agents-small-business-evergreen

- Route: /ai-agents-small-business-evergreen
- Source file: seo/landers/ai-agents-small-business-evergreen.html
- Purpose: Landing page for phone and text coverage in Evergreen.
- H1: Voice & Email Agents in Evergreen
- Key sections:
  - What an AI agent does (plain English)
  - Answer
  - Not a replacement for your team
  - Tied to the website
  - Fit for local verticals
  - FAQ
- CTAs:
  - See how Answer works → /contact
  - Contact Peak Signal → /contact
- In-page links:
  - Peak Signal → /
  - Answer → /ai-agents-small-business-evergreen
  - Capture → /ai-websites-evergreen-co
  - Keep → /ai-automation-evergreen-colorado
  - Capture Evergreen → /ai-websites-evergreen-co
  - AI automation Evergreen → /ai-automation-evergreen-colorado
  - AI agents Evergreen → /ai-agents-small-business-evergreen
- Forms: none
- JSON-LD @types: ProfessionalService, Person
- Nav links:
  - Capture → /ai-websites-evergreen-co
  - Keep → /ai-automation-evergreen-colorado
  - Answer → /ai-agents-small-business-evergreen
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - Contact → /contact
- Footer links:
  - getpeaksignal.com → /
  - Telecom → /telecom

## /guides/rural-mountain-business-internet-colorado

- Route: /guides/rural-mountain-business-internet-colorado
- Source file: static-site/guides/rural-mountain-business-internet-colorado.html
- Purpose: Buyer guide to business internet for rural and mountain Colorado: fiber, cable, DSL, fixed wireless, 5G/LTE, and satellite, what to check at an address, and a telecom quote. Not linked from other pages; listed in the sitemap and llms files.
- H1: Business internet options for rural and mountain Colorado
- Key sections:
  - The options, from most to least wired
  - What to check at your address
  - How Peak Signal helps
  - FAQ
  - Get a quote
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - Request a telecom quote → /telecom
  - book a call → /contact
- Forms: none
- JSON-LD @types: Article, FAQPage
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /guides/ucaas-vs-traditional-business-phone-line

- Route: /guides/ucaas-vs-traditional-business-phone-line
- Source file: static-site/guides/ucaas-vs-traditional-business-phone-line.html
- Purpose: Buyer guide comparing UCaaS with a traditional (POTS) business line, with questions to ask before switching and a telecom quote. Not linked from other pages; listed in the sitemap and llms files.
- H1: UCaaS vs. a traditional business phone line
- Key sections:
  - Side by side
  - What to ask before you switch
  - Where Peak Signal fits
  - FAQ
  - Compare options for your business
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - Request a telecom quote → /telecom
  - book a call → /contact
- Forms: none
- JSON-LD @types: Article, FAQPage
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /guides/how-a-telecom-agent-gets-paid

- Route: /guides/how-a-telecom-agent-gets-paid
- Source file: static-site/guides/how-a-telecom-agent-gets-paid.html
- Purpose: Buyer guide to how telecom agents are typically paid, questions to ask any agent, and how Peak Signal handles telecom requests. Not linked from other pages; listed in the sitemap and llms files.
- H1: How does a telecom agent get paid?
- Key sections:
  - How the common model works
  - Questions to ask any telecom agent
  - How Peak Signal handles telecom requests
  - FAQ
  - Get a quote
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - Request a telecom quote → /telecom
  - book a call → /contact
- Forms: none
- JSON-LD @types: Article, FAQPage
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /guides/what-an-ai-deployment-looks-like

- Route: /guides/what-an-ai-deployment-looks-like
- Source file: static-site/guides/what-an-ai-deployment-looks-like.html
- Purpose: Buyer guide to an AI deployment for a small or mid-size business: scoping call, assessment, deployment, what gets set up, and what stays the same. Not linked from other pages; listed in the sitemap and llms files.
- H1: What does an AI deployment look like for a small or mid-size business?
- Key sections:
  - The three steps
  - What gets set up (every client's mix is different)
  - What stays the same
  - FAQ
  - Start with a free scoping call
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - Book a call → /contact
- Forms: none
- JSON-LD @types: Article, FAQPage
- Nav links:
  - Peak Signal → /
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
  - Book a call → https://calendly.com/hello-peaksignal/30min
- Footer links:
  - 970-660-5088 → tel:+19706605088
  - hello.peaksignal@gmail.com → mailto:hello.peaksignal@gmail.com
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /sitemap.xml

- Route: /sitemap.xml
- Source file: seo/sitemap.xml
- Purpose: Crawler list of the public HTML URLs.
- H1: none
- Key sections: none
- CTAs: none
- Forms: none
- JSON-LD @types: none
- Nav links: none
- Footer links: none

## /robots.txt

- Route: /robots.txt
- Source file: static-site/robots.txt
- Also served from: seo/robots.txt
- Purpose: Crawler rules and the sitemap location.
- H1: none
- Key sections: none
- CTAs: none
- Forms: none
- JSON-LD @types: none
- Nav links: none
- Footer links: none
