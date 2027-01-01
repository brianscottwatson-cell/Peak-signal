/**
 * Quote-page headline test keys.
 * Control is the default /business-internet-quote page and utm_content=qp-control.
 * Variant B is the same path when utm_content=qp-b-compare.
 * Variant C is the same path when utm_content=qp-c-compare.
 */

export const QUOTE_CONTROL = "qp-control";
export const QUOTE_VARIANT_B = "qp-b-compare";
export const QUOTE_VARIANT_C = "qp-c-compare";
export const QUOTE_VARIANT_CLASS = "ps-quote-b";
export const QUOTE_VARIANT_C_CLASS = "ps-quote-c";

export const VARIANT_B_H1 = "Moving your Colorado business into a new office or storefront?";
export const VARIANT_B_SUBHEAD =
  "Send the new address. We email you a quote that compares business internet providers for that address, with the monthly price and install fee for each.";
export const VARIANT_B_LOGO_CAPTION = "Providers we can check for your address";
export const CONTROL_H1 = "Get a Business Internet Quote";
export const CONTROL_SUBHEAD =
  "Enter the business address and an email. We email a quote for business internet at that address. The price depends on the address.";
export const CONTROL_TITLE = "Get a Business Internet Quote | Peak Signal";

export const VARIANT_C_H1 = "Colorado business owners: get a business internet quote";
export const VARIANT_C_SUBHEAD =
  "Moving, opening, or checking your current service? Peak Signal emails you a comparison of business internet providers for your address.";
export const VARIANT_C_TITLE = "Get a Business Internet Quote in Colorado | Peak Signal";
export const VARIANT_C_BUTTON = "Email me a quick quote";
export const VARIANT_C_NOTE = "No obligation. Your quote goes to your email.";
export const VARIANT_C_TRUST = "Based in Evergreen, Colorado. We quote business internet across Colorado.";
export const VARIANT_C_LOGO_CAPTION = "Providers we can check for your address";
export const VARIANT_C_WHATS_HEADING = "What's in the quote";
export const VARIANT_C_WHATS_ITEMS = [
  "Business internet providers for your address",
  "Monthly price for each",
  "Install fee for each",
];
export const VARIANT_C_FAQ = [
  { q: "What do you need for the quote?", a: "The business address and an email." },
  { q: "Is the price the same at every address?", a: "No. What can be ordered, and the price, depend on the service address." },
];
export const VARIANT_C_ADDRESS_ERROR = "Enter the business address.";
export const VARIANT_C_EMAIL_ERROR = "Enter an email address.";
export const VARIANT_C_SENDING = "Sending…";
export const VARIANT_C_SUCCESS =
  "Thanks. Peak Signal has your request. We'll email a quick quote for that address.";
export const VARIANT_C_ERROR = "We could not send that. Try again or call 970-660-5088.";

/** Current URL only. First-touch session UTMs do not switch the page. */
export function quoteVariantFromSearch(search) {
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const content = params.get("utm_content");
  if (content === QUOTE_VARIANT_B) return "b";
  if (content === QUOTE_VARIANT_C) return "c";
  return "control";
}

export function quoteVariantHead() {
  return `<script>
(function () {
  try {
    var params = new URLSearchParams(location.search || "");
    if (params.get("utm_content") === "${QUOTE_VARIANT_B}") {
      document.documentElement.classList.add("${QUOTE_VARIANT_CLASS}");
    } else if (params.get("utm_content") === "${QUOTE_VARIANT_C}") {
      document.documentElement.classList.add("${QUOTE_VARIANT_C_CLASS}");
      document.title = ${JSON.stringify(VARIANT_C_TITLE)};
    }
  } catch (e) {}
})();
</script>
<style>
  .ps-quote-b-only { display: none !important; }
  html.${QUOTE_VARIANT_CLASS} .ps-quote-control-only { display: none !important; }
  html.${QUOTE_VARIANT_CLASS} .ps-quote-b-only { display: block !important; }
  html.${QUOTE_VARIANT_CLASS} main { display: flex; flex-direction: column; }
  html.${QUOTE_VARIANT_CLASS} .ps-quote-hero { order: 1; padding-bottom: 0.75rem; }
  html.${QUOTE_VARIANT_CLASS} .ps-quote-form { order: 2; padding-top: 0.5rem; }
  html.${QUOTE_VARIANT_CLASS} .ps-quote-logos { order: 3; padding-top: 1.5rem; }
  html.${QUOTE_VARIANT_CLASS} .ps-quote-crumb { display: none !important; }
  html.${QUOTE_VARIANT_CLASS} .ps-quote-faq { order: 5; }
  html.${QUOTE_VARIANT_CLASS} a[data-ps-event="scoping"][data-ps-location="header"] { display: none !important; }
  html.${QUOTE_VARIANT_CLASS} .ps-sticky-call { display: none !important; }
  @media (max-width: 767px) {
    html.${QUOTE_VARIANT_CLASS} body { padding-bottom: 0; }
    html.${QUOTE_VARIANT_CLASS} .ps-quote-hero { padding-top: 1.25rem; }
    html.${QUOTE_VARIANT_CLASS} .ps-quote-hero h1 { font-size: 1.875rem; line-height: 1.2; }
  }
  .ps-quote-c-only { display: none !important; }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-control-only,
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-b-only { display: none !important; }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-only { display: block !important; }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-crumb,
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-form,
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-faq,
  html.${QUOTE_VARIANT_C_CLASS} .ps-sticky-call,
  html.${QUOTE_VARIANT_C_CLASS} .ps-nav-toggle,
  html.${QUOTE_VARIANT_C_CLASS} #ps-desktop-nav,
  html.${QUOTE_VARIANT_C_CLASS} #ps-mobile-nav,
  html.${QUOTE_VARIANT_C_CLASS} a[data-ps-event="scoping"][data-ps-location="header"] { display: none !important; }
  html.${QUOTE_VARIANT_C_CLASS} body { padding-bottom: 0; }
  html.${QUOTE_VARIANT_C_CLASS} .ps-lead { max-width: none; }
  html.${QUOTE_VARIANT_C_CLASS} nav.sticky {
    height: 57px;
    box-sizing: border-box;
  }
  html.${QUOTE_VARIANT_C_CLASS} nav.sticky > div {
    height: 56px;
    max-width: none;
    padding: 0 16px;
    flex-wrap: nowrap;
    gap: 12px;
    box-sizing: border-box;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-nav-book {
    width: auto;
    margin-left: auto;
    flex: 0 0 auto;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-nav-book > a[href^="tel:"] {
    display: inline-flex !important;
    align-items: center;
    padding: 0;
    font-size: 14px;
    line-height: 1.2;
    white-space: nowrap;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-hero {
    max-width: none;
    padding: 16px 16px 0;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-hero h1 {
    font-size: 28px;
    line-height: 1.15;
    letter-spacing: -0.03em;
    max-width: none;
    text-align: left;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-subhead {
    margin: 10px 0 16px;
    font-size: 16px;
    line-height: 1.4;
    color: #d4d4d8;
    text-align: left;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-form {
    padding: 0 16px 16px;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-whats,
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-faq {
    padding: 16px;
    text-align: left;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-logos {
    max-width: none;
    padding: 16px;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-whats h2,
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-faq h2 {
    margin: 0 0 12px;
    font-size: 20px;
    line-height: 1.2;
    text-align: left;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-whats ul {
    margin: 0;
    padding: 0 0 0 1.15rem;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-whats li {
    margin: 0 0 6px;
    font-size: 16px;
    line-height: 1.4;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-faq article { margin: 0 0 12px; }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-faq h3 {
    margin: 0 0 4px;
    font-size: 16px;
    line-height: 1.3;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-faq p,
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-call {
    margin: 0;
    font-size: 14px;
    line-height: 1.4;
  }
  html.${QUOTE_VARIANT_C_CLASS} .ps-quote-c-call { display: inline-block; margin-top: 8px; }
</style>`;
}

export function quoteVariantH1Script() {
  return `<script>
(function () {
  try {
    var h1 = document.getElementById("quote-h1");
    if (!h1) return;
    if (document.documentElement.classList.contains("${QUOTE_VARIANT_CLASS}")) {
      h1.textContent = ${JSON.stringify(VARIANT_B_H1)};
      return;
    }
    if (document.documentElement.classList.contains("${QUOTE_VARIANT_C_CLASS}")) {
      h1.textContent = ${JSON.stringify(VARIANT_C_H1)};
    }
  } catch (e) {}
})();
</script>`;
}
