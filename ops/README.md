# Peak Signal Ops / Harness (TASK-008)

Password-gated dashboard at `/ops` on the Peak Signal Replit Autoscale app. Routes are in `ops-router.ts`. Copy and mount it with the rest of the server: see `REPLIT_PUBLISH.md`. `cht-voice` (`voice/cht/cht-call-store.ts`, `cht-phone.ts`) is the writer of the call log; ops only reads the JSON file.

## Env
- `OPS_PASSWORD` — required to unlock (also accepts `HARNESS_PASSWORD`)
- `GITHUB_TOKEN` — read brain `clients/` (same secret as voice hangup)
- `CHT_CALLS_PATH` — optional override for the CHT call JSON (default `<cwd>/data/cht-calls.json`)

## CHT call log
cht-voice writes real Twilio calls only (`CA…` CallSid). The dashboard does not invent rows. Quotes / jobs / revenue show “not connected”. No Skimmer dollars. No send-as-shop.

## Publish Autoscale (Brian)
1. Confirm Autoscale secrets: `OPS_PASSWORD`, `XAI_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`.
2. **Publish** the Autoscale deployment. Pushing GitHub is not enough.
3. Twilio Voice URL: `+17207800753` → `POST https://getpeaksignal.com/api/cht-voice`. Do not point it at the shop line and do not Dial `+19705312897`. `CHT_RING_SHOP` unset or `0` goes straight to Grok. Owner cells, if any, belong in `CHT_RING_NUMBERS` with `CHT_RING_SHOP=1` (press 1 to accept).

## Heather confirm
1. Open `https://getpeaksignal.com/ops` and log in with `OPS_PASSWORD`.
2. Open Colorado Hot Tub (`/ops/c/colorado-hot-tub-llc`).
3. Call **+1 720 780 0753**, leave a name + need, hang up.
4. Refresh the dashboard — the call row and recording link should appear. Wait a minute if recording still says Processing.

Read-only. From-line Brian at Peak Signal.

## Telecom intake queue

`/ops/telecom` lists quote requests (flags: `REPLIT_PUBLISH.md`). Approving a row does not email the customer and does not order service. “Save vendor results” pastes vendor or pricing results onto the queued request; this repo does not run a pricing lookup.

Autoscale disk is ephemeral. When `REPLIT_DB_URL` is set, the queue is stored in Replit DB under `peak-telecom-requests` and that copy is the record; otherwise `TELECOM_REQUESTS_PATH` or `data/telecom-requests.json`.

On submit, Peak gets one machine-readable notice (Resend to `PEAK_INTAKE_TO`, optional `PEAK_INTAKE_FROM`, else `PEAK_FORMSPREE`). The customer is never a recipient; a branded customer quote is deferred. The subject, body lines, JSON and loc8 opportunity draft (`LOC8_PARTNER_NAME`, `LOC8_PARTNER_EMAIL`, `LOC8_PARTNER_PHONE`, never hardcoded) are specified by `telecom/intake/business-intake.test.mjs`. `data/loc8/` is internal reference data and is never copied onto the public site.
