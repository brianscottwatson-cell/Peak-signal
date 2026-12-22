# Replit publish

getpeaksignal.com is served by the Replit Autoscale api-server. A GitHub merge does not update it; a Replit Publish does. `artifacts/api-server/build.mjs` lives in the Replit app, not here.

## What to copy

```
node scripts/replit-publish-manifest.mjs          # build.mjs snippet to paste
node scripts/replit-publish-manifest.mjs --list   # every src -> dest path
```

That manifest is the only copy list. CI (`--check`) fails if a served file, or a file a router imports, is missing from it. Back up `build.mjs` before replacing its copy block; keep the variable names already in that file.

## Steps

1. Copy each server source from the manifest into `artifacts/api-server/src/<path>`.
2. Paste the snippet into `build.mjs` in place of the existing static-file copies.
3. Mount, before the SPA catch-all and after `express.json()`:
   ```ts
   app.use(staticSiteRouter);
   app.use(seoLandersRouter);
   app.use("/api/telecom", telecomChatRouter); // even with both flags off: the /telecom form posts here
   app.use("/ops", opsRouter);
   ```
4. Rebuild the api-server, then Publish Autoscale.
5. Check (each should print `200`):
   ```
   for p in / about telecom guides/what-an-ai-deployment-looks-like ai-automation-delta-colorado tailwind.css lead.js llms.txt agents.md telecom/catalog.json images/telecom/ringcentral.webp 561e3578a4683d5290c4773ae1de5a76.txt; do curl -sS -o /dev/null -w "%{http_code} $p\n" "https://getpeaksignal.com/${p#/}"; done
   curl -sI -H 'Host: www.getpeaksignal.com' https://getpeaksignal.com/telecom   # expect 301 to the apex
   ```
6. From a machine that can reach the public site: `node scripts/indexnow-ping.mjs --publish`. Without `--publish` it only prints the body. Do not add this command to GitHub Actions.

Town landers are generated: edit `scripts/town-pages/data/<town>.json` or `scripts/town-pages/build.mjs`, run `node scripts/town-pages/build.mjs`, commit the output.

## Flags and secrets (Replit workspace + Autoscale)

Both flags default to off and turn on only at exactly `1`. Leave them unset in production until Peak Signal turns them on. Neither emails the visitor, orders service, or contacts a vendor or carrier; approve/decline on `/ops/telecom` only updates the queue.

| Name | Effect |
|---|---|
| `PEAK_TELECOM_CHAT` | In-page chat on `/telecom` and its `/api/telecom/*` routes |
| `PEAK_TELECOM_INTAKE_ENABLED` | `POST /api/telecom/quote-request` writes the queue; `GET /openapi.json` is served |
| either flag | `/ops/telecom` review page (behind `OPS_PASSWORD`, or `HARNESS_PASSWORD`) |
| `PEAK_TELECOM_KILL` | `1` makes the quote endpoint answer `503` and send nothing |
| `PEAK_FORMSPREE` | Optional Peak Signal notice inbox. Leave unset so telecom traffic does not use the Formspree monthly cap. |
| `RESEND_API_KEY`, `PEAK_INTAKE_TO` | When both are set, telecom notices and phone-call summaries go by Resend. Missing either one skips that mail and does not break routing. |
| `TELECOM_REQUESTS_PATH` | Queue file; default `<cwd>/data/telecom-requests.json` (Replit DB when `REPLIT_DB_URL` is set) |
| `NOTION_TOKEN`, `NOTION_LEADS_DB` | Same secrets as the phone agent. Website forms post to `/api/web-lead`, which writes a Peak Leads row when both are set. If that write misses, `/api/web-lead` falls back to Formspree so the lead is not dropped. |

With both flags off, the `/telecom` quote form still sends Peak Signal one notice and stores nothing.

Preview the chat without writing anything: on a Vercel preview (`*-git-*.vercel.app`) open `/telecom?chat=1`, or locally run `PEAK_TELECOM_CHAT=1 PEAK_FORMSPREE=http://127.0.0.1:9/none OPS_PASSWORD=local node telecom/dev-server.mjs` and open `http://127.0.0.1:4173/telecom`.
