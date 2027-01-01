/**
 * The short lead form shared by the homepage and the town pages.
 * Posts to /api/web-lead, which writes Notion and uses Formspree only if that
 * write misses. Hidden fields travel with the post even when JavaScript is off.
 * static-site/lead.js fills UTM, gclid, fbclid, the landing path, and the referrer.
 *
 *   node --input-type=module -e "import { leadFormSection } from './scripts/lead-form.mjs'; console.log(leadFormSection({ formId: 'homepage', page: '/', town: 'homepage' }))"
 */

export const FORM_ACTION = "/api/web-lead";

export const HELP_OPTIONS = ["Website", "Voice", "Email", "Quoting", "Integrations", "Not sure yet"];

const FORM_ID = /^[a-z0-9-]+$/;
const PAGE = /^\/[a-z0-9/-]*$/;
const TOWN = /^[a-z0-9-]*$/;

function token(value, re, label) {
  const text = String(value ?? "");
  if (!re.test(text)) throw new Error(`lead form: bad ${label}`);
  return text;
}

const CSS = `
.ps-lead, .ps-lead * { box-sizing: border-box; }
.ps-lead { max-width: 40rem; margin: 0; color: #e4e4e7; color-scheme: dark; font-family: Inter, Helvetica, system-ui, sans-serif; }
.ps-lead h2 { margin: 0 0 16px; font-family: "Space Grotesk", Inter, Helvetica, sans-serif; font-size: 1.75rem; line-height: 1.15; letter-spacing: -0.03em; font-weight: 600; color: #fafafa; }
.ps-lead-form { display: flex; flex-direction: column; gap: 16px; margin: 0; padding: 20px; background: #18181b; border: 1px solid #27272a; border-radius: 24px; }
.ps-lead-grid { display: grid; gap: 16px; }
.ps-lead label { display: block; margin: 0 0 8px; font-size: 0.875rem; line-height: 1.3; font-weight: 500; color: #f4f4f5; }
.ps-lead input, .ps-lead select, .ps-lead textarea { width: 100%; margin: 0; padding: 12px 16px; min-height: 48px; border: 1px solid #3f3f46; border-radius: 12px; background: #09090b; color: #fafafa; font: 16px/1.4 Inter, Helvetica, system-ui, sans-serif; }
.ps-lead textarea { min-height: 120px; resize: vertical; }
.ps-lead input::placeholder, .ps-lead textarea::placeholder { color: #d4d4d8; }
.ps-lead select { appearance: auto; }
.ps-lead input:focus-visible, .ps-lead select:focus-visible, .ps-lead textarea:focus-visible, .ps-lead button:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.ps-lead-check { display: flex; gap: 12px; align-items: flex-start; margin: 0; font-size: 0.875rem; line-height: 1.4; font-weight: 400; color: #e4e4e7; }
.ps-lead-check input { width: 20px; height: 20px; min-height: 20px; margin-top: 2px; padding: 0; flex: 0 0 auto; accent-color: #3b82f6; }
.ps-lead button[type="submit"] { width: 100%; min-height: 48px; margin: 0; padding: 12px 24px; border: 0; border-radius: 16px; background: #fff; color: #09090b; font: 600 1.0625rem/1.2 Inter, Helvetica, system-ui, sans-serif; cursor: pointer; }
.ps-lead button[type="submit"]:hover { background: #f4f4f5; }
.ps-lead button[type="submit"]:disabled { opacity: 0.6; cursor: default; }
.ps-lead-invalid, .ps-lead-error { color: #fecaca; font-size: 0.875rem; line-height: 1.4; }
.ps-lead-success { margin: 16px 0 0; color: #fafafa; font-size: 1.125rem; line-height: 1.4; }
.ps-lead-success:focus { outline: 2px solid #3b82f6; outline-offset: 4px; }
.ps-lead [hidden] { display: none !important; }
@media (min-width: 640px) {
  .ps-lead-form { padding: 28px; }
  .ps-lead-grid.ps-lead-2 { grid-template-columns: 1fr 1fr; }
}
`.trim();

export function leadFormSection({ formId, page, town }) {
  const id = token(formId, FORM_ID, "form id");
  const path = token(page, PAGE, "page");
  const place = token(town, TOWN, "town");
  const prefix = `ps-lead-${id}`;
  const options = [
    '<option value="">Select…</option>',
    ...HELP_OPTIONS.map((label) => `<option value="${label}">${label}</option>`),
  ].join("");
  return `<section class="ps-lead" id="ps-lead" aria-labelledby="${prefix}-heading">
<style>
${CSS}
</style>
<h2 id="${prefix}-heading">Send a note</h2>
<form id="${prefix}" class="ps-lead-form" action="${FORM_ACTION}" method="POST" data-ps-lead="ajax" data-ps-form-id="${id}">
<input type="hidden" name="_subject" value="Peak Signal — note from ${path}">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<input type="hidden" name="form_id" value="${id}">
<input type="hidden" name="page" value="${path}">
<input type="hidden" name="town" value="${place}">
<input type="hidden" name="utm_source" value="">
<input type="hidden" name="utm_medium" value="">
<input type="hidden" name="utm_campaign" value="">
<input type="hidden" name="utm_content" value="">
<input type="hidden" name="utm_term" value="">
<input type="hidden" name="gclid" value="">
<input type="hidden" name="fbclid" value="">
<input type="hidden" name="landing_page" value="">
<input type="hidden" name="referrer" value="">
<div class="ps-lead-grid ps-lead-2">
<div>
<label for="${prefix}-name">Name</label>
<input id="${prefix}-name" type="text" name="name" required autocomplete="name" maxlength="120">
</div>
<div>
<label for="${prefix}-business">Business</label>
<input id="${prefix}-business" type="text" name="business_name" required autocomplete="organization" maxlength="160">
</div>
</div>
<div class="ps-lead-grid ps-lead-2">
<div>
<label for="${prefix}-email">Email</label>
<input id="${prefix}-email" type="email" name="email" required autocomplete="email" maxlength="120" inputmode="email">
</div>
<div>
<label for="${prefix}-phone">Phone</label>
<input id="${prefix}-phone" type="tel" name="phone" required autocomplete="tel" inputmode="tel" maxlength="32" pattern="(?:\\D*\\d){10,11}\\D*" title="Enter a phone number with at least 10 digits.">
</div>
</div>
<div>
<label for="${prefix}-website">Website (optional)</label>
<input id="${prefix}-website" type="text" name="website" inputmode="url" autocomplete="url" maxlength="200" placeholder="yourbusiness.com">
</div>
<div>
<label for="${prefix}-help">What do you want help with</label>
<select id="${prefix}-help" name="help_with" required>
${options}
</select>
</div>
<div>
<label for="${prefix}-message">Anything else? (optional)</label>
<textarea id="${prefix}-message" name="message" rows="4" maxlength="2000"></textarea>
</div>
<label class="ps-lead-check" for="${prefix}-consent">
<input id="${prefix}-consent" type="checkbox" name="consent" value="yes" required>
<span>Peak Signal may contact me about this request.</span>
</label>
<p id="${prefix}-invalid" class="ps-lead-invalid" hidden role="alert"></p>
<button type="submit">Send</button>
</form>
<p id="${prefix}-success" class="ps-lead-success" hidden role="status" tabindex="-1">Thanks. Peak Signal has your note.</p>
<p id="${prefix}-error" class="ps-lead-error" hidden role="alert">We could not send that. Try again.</p>
</section>`;
}

/** Address and email only. Same /api/web-lead endpoint, spam trap, and hidden attribution as the short form. */
export function internetQuoteForm({ formId, page }) {
  const id = token(formId, FORM_ID, "form id");
  const path = token(page, PAGE, "page");
  const prefix = `ps-lead-${id}`;
  return `<section class="ps-lead" id="ps-lead" aria-labelledby="${prefix}-heading">
<style>
${CSS}
</style>
<h2 id="${prefix}-heading">Your quote</h2>
<form id="${prefix}" class="ps-lead-form" action="${FORM_ACTION}" method="POST" data-ps-lead="ajax" data-ps-form-id="${id}">
<input type="hidden" name="_subject" value="Peak Signal — internet quote from ${path}">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<input type="hidden" name="form_id" value="${id}">
<input type="hidden" name="page" value="${path}">
<input type="hidden" name="town" value="">
<input type="hidden" name="utm_source" value="">
<input type="hidden" name="utm_medium" value="">
<input type="hidden" name="utm_campaign" value="">
<input type="hidden" name="utm_content" value="">
<input type="hidden" name="utm_term" value="">
<input type="hidden" name="gclid" value="">
<input type="hidden" name="fbclid" value="">
<input type="hidden" name="landing_page" value="">
<input type="hidden" name="referrer" value="">
<div>
<label for="${prefix}-address">Business address</label>
<input id="${prefix}-address" type="text" name="business_address" required autocomplete="street-address" maxlength="300" placeholder="Street, city, state, ZIP">
</div>
<div>
<label for="${prefix}-email">Email</label>
<input id="${prefix}-email" type="email" name="email" required autocomplete="email" maxlength="120" inputmode="email">
</div>
<p id="${prefix}-invalid" class="ps-lead-invalid" hidden role="alert"></p>
<button type="submit">Get quote</button>
</form>
<p id="${prefix}-success" class="ps-lead-success" hidden role="status" tabindex="-1">Thanks. Peak Signal has your request.</p>
<p id="${prefix}-error" class="ps-lead-error" hidden role="alert">We could not send that. Try again.</p>
</section>`;
}

/**
 * Variant B quote form for /business-internet-quote?utm_content=qp-b-compare.
 * Same endpoint, form_id, spam trap, and hidden attribution as the Control form.
 * Move-in date is optional and posts as move_in_date.
 */
export function internetQuoteFormVariantB({ formId, page }) {
  const id = token(formId, FORM_ID, "form id");
  const path = token(page, PAGE, "page");
  const prefix = `ps-lead-${id}-b`;
  return `<section class="ps-lead" id="ps-lead-b" aria-label="Quote form">
<style>
${CSS}
.ps-lead-note, .ps-lead-trust { margin: 0; font-size: 0.875rem; line-height: 1.4; color: #d4d4d8; }
.ps-lead-trust { color: #a1a1aa; }
</style>
<form id="${prefix}" class="ps-lead-form" action="${FORM_ACTION}" method="POST" data-ps-lead="ajax" data-ps-form-id="${id}">
<input type="hidden" name="_subject" value="Peak Signal — internet quote from ${path}">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<input type="hidden" name="form_id" value="${id}">
<input type="hidden" name="page" value="${path}">
<input type="hidden" name="town" value="">
<input type="hidden" name="utm_source" value="">
<input type="hidden" name="utm_medium" value="">
<input type="hidden" name="utm_campaign" value="">
<input type="hidden" name="utm_content" value="">
<input type="hidden" name="utm_term" value="">
<input type="hidden" name="gclid" value="">
<input type="hidden" name="fbclid" value="">
<input type="hidden" name="landing_page" value="">
<input type="hidden" name="referrer" value="">
<div>
<label for="${prefix}-address">New business address</label>
<input id="${prefix}-address" type="text" name="business_address" required autocomplete="street-address" maxlength="300" placeholder="Street, suite, city, ZIP">
</div>
<div>
<label for="${prefix}-email">Work email</label>
<input id="${prefix}-email" type="email" name="email" required autocomplete="email" maxlength="120" inputmode="email">
</div>
<div>
<label for="${prefix}-move-in">Move-in date (optional)</label>
<input id="${prefix}-move-in" type="date" name="move_in_date" autocomplete="off">
</div>
<p id="${prefix}-invalid" class="ps-lead-invalid" hidden role="alert"></p>
<button type="submit">Email me my quote</button>
<p class="ps-lead-note">We'll email a quick quote for that address. No obligation.</p>
<p class="ps-lead-trust">Based in Evergreen, Colorado. We quote business internet for businesses across Colorado.</p>
</form>
<p id="${prefix}-success" class="ps-lead-success" hidden role="status" tabindex="-1">Thanks. Peak Signal has your request.</p>
<p id="${prefix}-error" class="ps-lead-error" hidden role="alert">We could not send that. Try again.</p>
</section>`;
}

/**
 * Variant C quote form for /business-internet-quote?utm_content=qp-c-compare.
 * Same endpoint, form_id, spam trap, and hidden attribution as the Control form.
 * Two visible fields only. No move-in date.
 */
export function internetQuoteFormVariantC({ formId, page }) {
  const id = token(formId, FORM_ID, "form id");
  const path = token(page, PAGE, "page");
  const prefix = `ps-lead-${id}-c`;
  return `<section class="ps-lead" id="ps-lead-c" aria-label="Quote form">
<style>
${CSS}
.ps-lead-c.ps-lead-form { gap: 12px; padding: 16px; border-radius: 16px; }
.ps-lead-c label { margin: 0 0 6px; }
.ps-lead-c .ps-lead-note, .ps-lead-c .ps-lead-trust { margin: 0; font-size: 14px; line-height: 1.4; color: #d4d4d8; }
.ps-lead-c .ps-lead-trust { color: #a1a1aa; }
.ps-lead-c .ps-lead-trust a { color: #e4e4e7; text-decoration: underline; }
.ps-lead-c .ps-lead-field-error { margin: 6px 0 0; }
</style>
<form id="${prefix}" class="ps-lead-form ps-lead-c" action="${FORM_ACTION}" method="POST" data-ps-lead="ajax" data-ps-form-id="${id}" data-ps-quote-variant="c">
<input type="hidden" name="_subject" value="Peak Signal — internet quote from ${path}">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<input type="hidden" name="form_id" value="${id}">
<input type="hidden" name="page" value="${path}">
<input type="hidden" name="town" value="">
<input type="hidden" name="utm_source" value="">
<input type="hidden" name="utm_medium" value="">
<input type="hidden" name="utm_campaign" value="">
<input type="hidden" name="utm_content" value="">
<input type="hidden" name="utm_term" value="">
<input type="hidden" name="gclid" value="">
<input type="hidden" name="fbclid" value="">
<input type="hidden" name="landing_page" value="">
<input type="hidden" name="referrer" value="">
<div>
<label for="${prefix}-address">Business address</label>
<input id="${prefix}-address" type="text" name="business_address" required autocomplete="street-address" autocapitalize="words" enterkeyhint="next" maxlength="300" placeholder="Street, suite, city, state, ZIP">
<p id="${prefix}-address-error" class="ps-lead-invalid ps-lead-field-error" hidden role="alert">Enter the business address.</p>
</div>
<div>
<label for="${prefix}-email">Email</label>
<input id="${prefix}-email" type="email" name="email" required autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="120">
<p id="${prefix}-email-error" class="ps-lead-invalid ps-lead-field-error" hidden role="alert">Enter an email address.</p>
</div>
<button type="submit">Email me a quick quote</button>
<p class="ps-lead-note">No obligation. Your quote goes to your email.</p>
<p class="ps-lead-trust">Based in Evergreen, Colorado. We quote business internet across Colorado. <a href="/privacy">Privacy Policy</a></p>
</form>
<p id="${prefix}-success" class="ps-lead-success" hidden role="status" tabindex="-1">Thanks. Peak Signal has your request. We'll email a quick quote for that address.</p>
<p id="${prefix}-error" class="ps-lead-error" hidden role="alert">We could not send that. Try again or call <a href="tel:+19706605088">970-660-5088</a>.</p>
</section>`;
}
