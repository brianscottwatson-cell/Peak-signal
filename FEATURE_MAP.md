# Feature map

Each `##` heading is one public route. The heading is the route only, so `scripts/check-feature-map.mjs` can parse it.

The route list is `listPublicRoutes` in `scripts/public-html.mjs`; `.html` aliases are not extra sections. Nav links are the anchors in the header `<nav>` (or the lander header nav). CTAs are the button-style actions. A control that is both is listed in both places.

Analytics (GA4, LinkedIn Insight, Cloudflare) load for every visitor, with no Do Not Track or Global Privacy Control skip; `scripts/check-public-links.mjs` enforces the tags.

## /

- Route: /
- Source file: static-site/index.html
- Purpose: Homepage for AI-first modernization, with the Foundation, Solutions, Colorado Hot Tub case study, FAQ, a short note form, and a booked call.
- H1: Every call answered. Every lead followed up.
- Key sections:
  - Foundation
  - Solutions
  - Case study
  - Frequently Asked Questions
  - Send a note
  - Book a call
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
- In-page links:
  - coloradohottubllc.com → https://coloradohottubllc.com/
  - AI Deployments → /ai-deployments
  - privacy policy → /privacy
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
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
- Purpose: Launch-hold landing page for Grok Bot setup. noindex,nofollow; not in the sitemap, llms.txt or any nav until SpaceXSI approves in writing. The partner line and the SpaceXSI Transformation Partner badge are removed and get added back after that written approval. A small inline script copies utm_source, utm_medium, utm_campaign, utm_content and utm_term from the page URL onto every booking link. GA4 and the LinkedIn Insight Tag load site-wide (see above). Each booking click sends GA4 event book_setup_call_click (town grok, cta_position hero/pricing/closing, utm_source, utm_campaign, utm_content). A short Formspree form above the closing CTA sends generate_lead with town grok. peak-linkedin-conversion-id is 30849396. /privacy discloses Google Analytics and the Insight Tag.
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
- Forms: https://formspree.io/f/mgobgrlr
- JSON-LD @types: ProfessionalService, LocalBusiness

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
- H1: AI services and technology advice for businesses in Evergreen, CO
- Key sections:
  - The pain
  - What we automate (Keep)
  - Where the website & phone fit
  - Simple stack story
  - Example flows
  - FAQ
  - Send a note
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
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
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
- Purpose: Town landing page for AI services for small businesses in Idaho Springs. Built by scripts/town-pages/build.mjs from scripts/town-pages/data/idaho-springs.json.
- H1: AI services and technology advice for businesses in Idaho Springs, CO
- Key sections:
  - Breadcrumb
  - Hero and town intro
  - Case study
  - What Peak Signal does for Idaho Springs businesses
  - How we would start
  - Questions Idaho Springs owners ask
  - Book a call
  - Send a note
  - Nearby towns
  - Areas we serve
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Idaho Springs call and email links → tel:+19706605088, mailto:hello.peaksignal@gmail.com
- In-page links:
  - AI services in Silverthorne → /ai-automation-silverthorne-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /ai-automation-silverthorne-colorado

- Route: /ai-automation-silverthorne-colorado
- Source file: seo/landers/ai-automation-silverthorne-colorado.html
- Purpose: Town landing page for AI services for small businesses in Silverthorne. Built by scripts/town-pages/build.mjs from scripts/town-pages/data/silverthorne.json.
- H1: AI services and technology advice for businesses in Silverthorne, CO
- Key sections:
  - Breadcrumb
  - Hero and town intro
  - Case study
  - What Peak Signal does for Silverthorne businesses
  - How we would start
  - Questions Silverthorne owners ask
  - Book a call
  - Send a note
  - Nearby towns
  - Areas we serve
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Silverthorne call and email links → tel:+19706605088, mailto:hello.peaksignal@gmail.com
- In-page links:
  - AI services in Idaho Springs → /ai-automation-idaho-springs-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /ai-automation-glenwood-springs-colorado

- Route: /ai-automation-glenwood-springs-colorado
- Source file: seo/landers/ai-automation-glenwood-springs-colorado.html
- Purpose: Town landing page for AI services for small businesses in Glenwood Springs. Built by scripts/town-pages/build.mjs from scripts/town-pages/data/glenwood-springs.json.
- H1: AI services and technology advice for businesses in Glenwood Springs, CO
- Key sections:
  - Breadcrumb
  - Hero and town intro
  - Case study
  - What Peak Signal does for Glenwood Springs businesses
  - How we would start
  - Questions Glenwood Springs owners ask
  - Book a call
  - Send a note
  - Nearby towns
  - Areas we serve
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Glenwood Springs call and email links → tel:+19706605088, mailto:hello.peaksignal@gmail.com
- In-page links:
  - AI services in Rifle → /ai-automation-rifle-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /ai-automation-rifle-colorado

- Route: /ai-automation-rifle-colorado
- Source file: seo/landers/ai-automation-rifle-colorado.html
- Purpose: Town landing page for AI services for small businesses in Rifle. Built by scripts/town-pages/build.mjs from scripts/town-pages/data/rifle.json.
- H1: AI services and technology advice for businesses in Rifle, CO
- Key sections:
  - Breadcrumb
  - Hero and town intro
  - Case study
  - What Peak Signal does for Rifle businesses
  - How we would start
  - Questions Rifle owners ask
  - Book a call
  - Send a note
  - Nearby towns
  - Areas we serve
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Rifle call and email links → tel:+19706605088, mailto:hello.peaksignal@gmail.com
- In-page links:
  - AI services in Glenwood Springs → /ai-automation-glenwood-springs-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /ai-automation-grand-junction-colorado

- Route: /ai-automation-grand-junction-colorado
- Source file: seo/landers/ai-automation-grand-junction-colorado.html
- Purpose: Town landing page for AI services for small businesses in Grand Junction. Built by scripts/town-pages/build.mjs from scripts/town-pages/data/grand-junction.json.
- H1: AI services and technology advice for businesses in Grand Junction, CO
- Key sections:
  - Breadcrumb
  - Hero and town intro
  - Case study
  - What Peak Signal does for Grand Junction businesses
  - How we would start
  - Questions Grand Junction owners ask
  - Book a call
  - Send a note
  - Nearby towns
  - Areas we serve
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Grand Junction call and email links → tel:+19706605088, mailto:hello.peaksignal@gmail.com
- In-page links:
  - AI services in Delta → /ai-automation-delta-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

## /ai-automation-delta-colorado

- Route: /ai-automation-delta-colorado
- Source file: seo/landers/ai-automation-delta-colorado.html
- Purpose: Town landing page for AI services for small businesses in Delta. Built by scripts/town-pages/build.mjs from scripts/town-pages/data/delta.json.
- H1: AI services and technology advice for businesses in Delta, CO
- Key sections:
  - Breadcrumb
  - Hero and town intro
  - Case study
  - What Peak Signal does for Delta businesses
  - How we would start
  - Questions Delta owners ask
  - Book a call
  - Send a note
  - Nearby towns
  - Areas we serve
- CTAs:
  - Book a call → https://calendly.com/hello-peaksignal/30min
  - Delta call and email links → tel:+19706605088, mailto:hello.peaksignal@gmail.com
- In-page links:
  - AI services in Grand Junction → /ai-automation-grand-junction-colorado
  - Areas we serve → each town page and /ai-automation-evergreen-colorado
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Send
- JSON-LD @types: ProfessionalService, LocalBusiness, Service, FAQPage
- Nav links:
  - The System → /#system
  - Offers → /#offers
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - How it Works → /#how
  - About → /about
  - Contact → /contact
- Footer links:
  - Evergreen → /ai-websites-evergreen-co
  - AI Deployments → /ai-deployments
  - Telecom → /telecom
  - About → /about
  - Contact → /contact
  - Privacy → /privacy
  - Terms → /terms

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

## /ai-services

- Route: /ai-services
- Source file: static-site/rebuild/ai-services.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: AI services for Colorado businesses
- Forms: https://formspree.io/f/mgobgrlr

## /ai-services/ai-receptionist

- Route: /ai-services/ai-receptionist
- Source file: static-site/rebuild/ai-services/ai-receptionist.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: A voice agent for business calls
- Forms: https://formspree.io/f/mgobgrlr

## /ai-services/workflow-automation

- Route: /ai-services/workflow-automation
- Source file: static-site/rebuild/ai-services/workflow-automation.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Workflow automation for service businesses
- Forms: https://formspree.io/f/mgobgrlr

## /ai-services/website-builds

- Route: /ai-services/website-builds
- Source file: static-site/rebuild/ai-services/website-builds.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Website builds for service businesses
- Forms: https://formspree.io/f/mgobgrlr

## /ai-services/enterprise

- Route: /ai-services/enterprise
- Source file: static-site/rebuild/ai-services/enterprise.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Enterprise projects
- Forms: https://formspree.io/f/mgobgrlr

## /business-internet-quote

- Route: /business-internet-quote
- Source file: static-site/rebuild/business-internet-quote.html
- Purpose: Landing page for the business internet quote ad. Address and email only. Not in the main nav.
- H1: Get a Business Internet Quote
- Forms: https://formspree.io/f/mgobgrlr

## /technology-advisor

- Route: /technology-advisor
- Source file: static-site/rebuild/technology-advisor.html
- Purpose: Phase 2 page. Wording approved (Approve ship87). A logo strip under the hero uses the placeholder heading "Providers we can help you with".
- H1: Technology advice for internet, phone, and cloud
- Forms: https://formspree.io/f/mgobgrlr

## /technology-advisor/business-internet

- Route: /technology-advisor/business-internet
- Source file: static-site/rebuild/technology-advisor/business-internet.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Business internet
- Forms: https://formspree.io/f/mgobgrlr

## /technology-advisor/business-phone

- Route: /technology-advisor/business-phone
- Source file: static-site/rebuild/technology-advisor/business-phone.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Business phone
- Forms: https://formspree.io/f/mgobgrlr

## /technology-advisor/cloud

- Route: /technology-advisor/cloud
- Source file: static-site/rebuild/technology-advisor/cloud.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Cloud software for a business
- Forms: https://formspree.io/f/mgobgrlr

## /pricing

- Route: /pricing
- Source file: static-site/rebuild/pricing.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Pricing
- Forms: https://formspree.io/f/mgobgrlr

## /free-scoping-call

- Route: /free-scoping-call
- Source file: static-site/rebuild/free-scoping-call.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: A free scoping call
- Forms: https://formspree.io/f/mgobgrlr

## /thank-you

- Route: /thank-you
- Source file: static-site/rebuild/thank-you.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Thanks, we will call or email you
- Forms: https://formspree.io/f/mgobgrlr

## /colorado

- Route: /colorado
- Source file: static-site/rebuild/colorado.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Colorado towns we serve
- Forms: https://formspree.io/f/mgobgrlr

## /proof

- Route: /proof
- Source file: static-site/rebuild/proof.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Work we can show
- Forms: https://formspree.io/f/mgobgrlr

## /proof/colorado-hot-tub

- Route: /proof/colorado-hot-tub
- Source file: static-site/rebuild/proof/colorado-hot-tub.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Colorado Hot Tub, one month of results
- Forms: https://formspree.io/f/mgobgrlr

## /guides

- Route: /guides
- Source file: static-site/rebuild/guides.html
- Purpose: Phase 2 page. Wording approved (Approve ship87).
- H1: Guides for businesses
- Forms: https://formspree.io/f/mgobgrlr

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

## /hot-tub-dealers

- Route: /hot-tub-dealers
- Source file: static-site/hot-tub-dealers.html
- Purpose: Dedicated showroom-first landing page for independent hot tub and spa dealers, with value pillars, unnamed dealer proof, 3-tier pricing, Calendly booking, and a UTM-capturing scoping call form.
- H1: Drive traffic, capture every lead. Never miss a call or an email. Generate quotes quickly.
- Key sections:
  - Showroom hero with proof ribbon
  - Where showroom revenue slips
  - Capabilities
  - How it starts
  - Three-tier packages
  - Free scoping call (Calendly + form)
  - FAQ
- CTAs:
  - Free Scoping Call → #scoping-call
  - Book a Free Scoping Call → #scoping-call
  - Pick a Time on Calendly → https://calendly.com/hello-peaksignal/30min
  - Schedule on Calendly → https://calendly.com/hello-peaksignal/30min
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Request Free Scoping Call
- JSON-LD @types: Service, FAQPage
- Nav links:
  - Capabilities → #capabilities
  - Packages → #packages
  - FAQ → #faq
  - (970) 660-5088 → tel:+19706605088
  - Free Scoping Call → #scoping-call
- Footer links:
  - Peak Signal → /
  - (970) 660-5088 → tel:+19706605088
  - Peak Signal Home → /
  - Calendly → https://calendly.com/hello-peaksignal/30min
  - Privacy → /privacy
  - Terms → /terms
## /coworking

- Route: /coworking
- Source file: static-site/coworking.html
- Purpose: Hospitality-forward vertical landing page for independent coworking operators highlighting Proximity, Cobot, Nexudus, and hardware access control integrations, 24/7 AI tour booking, three-tier packages, a direct Calendly link, and a UTM-tracked scoping call form.
- H1: Grow your revenue. Gain efficiencies. Increase traffic, bookings, and tours.
- Key sections:
  - Integrations
  - Capabilities
  - Cross-Industry Proof
  - Packages
  - Free Scoping Call
- CTAs:
  - Schedule a Free Scoping Call → #book-call
  - Pick a Time on Calendly → https://calendly.com/hello-peaksignal/30min
  - Book Directly on Calendly → https://calendly.com/hello-peaksignal/30min
- Forms: https://formspree.io/f/mgobgrlr
  - Method: POST
  - Submit: Request Free Scoping Call
- JSON-LD @types: Service
- Nav links:
  - Coworking Operations → #top
  - by Peak Signal → /
  - Integrations → #integrations
  - Capabilities → #capabilities
  - Packages → #packages
  - Free Scoping Call → #book-call
