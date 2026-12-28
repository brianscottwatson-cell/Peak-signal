/**
 * Quote-page headline test keys.
 * Control is the default /business-internet-quote page and utm_content=qp-control.
 * Variant B is the same path when utm_content=qp-b-compare.
 */

export const QUOTE_CONTROL = "qp-control";
export const QUOTE_VARIANT_B = "qp-b-compare";
export const QUOTE_VARIANT_CLASS = "ps-quote-b";

export const VARIANT_B_H1 = "Moving your Colorado business into a new office or storefront?";
export const VARIANT_B_SUBHEAD =
  "Send the new address. We email you a quote that compares business internet providers for that address, with the monthly price and install fee for each.";
export const VARIANT_B_LOGO_CAPTION = "Providers we can check for your address";
export const CONTROL_H1 = "Get a Business Internet Quote";
export const CONTROL_SUBHEAD =
  "Enter the business address and an email. We email a quote for business internet at that address. The price depends on the address.";

/** Current URL only. First-touch session UTMs do not switch the page. */
export function quoteVariantFromSearch(search) {
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  return params.get("utm_content") === QUOTE_VARIANT_B ? "b" : "control";
}

export function quoteVariantHead() {
  return `<script>
(function () {
  try {
    var params = new URLSearchParams(location.search || "");
    if (params.get("utm_content") === "${QUOTE_VARIANT_B}") {
      document.documentElement.classList.add("${QUOTE_VARIANT_CLASS}");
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
</style>`;
}

export function quoteVariantH1Script() {
  return `<script>
(function () {
  try {
    if (!document.documentElement.classList.contains("${QUOTE_VARIANT_CLASS}")) return;
    var h1 = document.getElementById("quote-h1");
    if (h1) h1.textContent = ${JSON.stringify(VARIANT_B_H1)};
  } catch (e) {}
})();
</script>`;
}
