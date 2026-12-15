# GA4 events

Measurement ID `G-KKCMQKGMM3`. Property `565908050`.

The site sends these through the existing `gtag` snippet (`static-site/lead.js`). Mark them as key events in GA4: Admin → Data display → Events → Mark as key event.

| Event | When it fires | Parameters |
| --- | --- | --- |
| `generate_lead` | A short lead form is accepted by Formspree, the contact form is accepted by Formspree, or a telecom quote is saved | `form_id`, `page`, `town`, `transport_type` |
| `click_to_call` | A click on any `tel:` link | `form_id` (empty), `page`, `town`, `link_url`, `transport_type` |
| `book_call` | A click on a `calendly.com` link (`booking_status=click`), or a Calendly `calendly.event_scheduled` postMessage (`booking_status=scheduled`) | `form_id` (empty), `page`, `town`, `link_url`, `booking_status`, `transport_type` |
| `demo_call_click` | A click on a link with `data-ps-event="demo_call"` (the "Hear our voice agent" control). That click does not also send `click_to_call`. | `link_url`, `link_location` |
| `scoping_cta_click` | A click on a link with `data-ps-event="scoping"` | `link_url`, `link_location` |
| `pricing_tier_click` | A click on a link with `data-ps-event="pricing_tier"` | `link_url`, `tier` |

Meta Pixel 1819688889287989 loads on every page and sends `PageView`. Each `generate_lead` also sends `fbq('track','Lead')` with no parameters, from the same `send()` in `/lead.js`.

`page` is the path (`/`, `/contact`, `/ai-automation-delta-colorado`). `town` is `homepage` on `/`, the town key on `/ai-automation-<town>-colorado` (for example `delta`), `grok` on `/grok`, and empty on other pages. `transport_type` is `beacon` so the hit can leave with the click.

## form_id

| form_id | Page |
| --- | --- |
| `homepage` | `/` |
| `town-<key>` | `/ai-automation-<town>-colorado` |
| `contact` | `/contact` |
| `telecom-quote` | `/telecom` quote form |
| `business-internet-quote` | `/business-internet-quote` |

The short form also posts `form_id`, `page`, `town`, and the UTM / `gclid` / `fbclid` values to the same Formspree endpoint as `/contact` (`https://formspree.io/f/mgobgrlr`), so the email shows where the lead came from. Those values, plus the landing path and referrer, are first-touch for the browser tab (`sessionStorage`). The same payload is posted to `POST /api/web-lead`, which writes a Peak Leads row when `NOTION_TOKEN` and `NOTION_LEADS_DB` are set. A Notion miss does not change the Formspree email, the on-page thank-you, or `generate_lead`.

## What is not a completed booking yet

Book a call links open Calendly in a new tab. A new tab does not post `calendly.event_scheduled` back to the page, so production `book_call` events are clicks (`booking_status=click`) until a Calendly embed is added on the page. The listener is already in place for that embed. An embed would also fire the click, so do not mark both statuses as separate key events without deciding which one should count.

`/grok` still sends its existing `book_setup_call_click` and a `generate_lead` with only `town=grok`. With `/lead.js` loaded it also sends `book_call`. Keep `book_setup_call_click` out of the new key events so those clicks are not counted twice.

## Checking that an event fired

Open any page with `?ps_debug=1`. The console shows `[peak-signal]` and the event parameters, and the same line is written into the panel at the bottom of the page. `window.__PEAK_EVENTS` is the same list. GA4 DebugView shows the same hits when the browser is not blocking `gtag`.

JavaScript is required for the events, the same as the rest of GA4. With JavaScript off, the short form still posts to Formspree and still includes `page`, `town`, and `form_id`.
