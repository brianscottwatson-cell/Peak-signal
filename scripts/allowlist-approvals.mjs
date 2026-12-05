/**
 * Every allowlist entry in scripts/guardrails.config.json needs an approval
 * record in "allowlistApprovals": which list, the exact entry, why, who
 * approved it, and when it expires (YYYY-MM-DD, must be in the future).
 * The check scripts keep reading the lists as before; this only audits them.
 */
export const APPROVAL_FIELDS = ["reason", "approvedBy", "expires"];

/** The entries the config allows, as { list, page?, value } records. */
export function allowlistEntries(config) {
  const entries = [];
  for (const value of config.priceAllowlist ?? []) entries.push({ list: "priceAllowlist", value });
  if (typeof config.brianAllowlist === "string") entries.push({ list: "brianAllowlist", value: config.brianAllowlist });
  else for (const value of config.brianAllowlist ?? []) entries.push({ list: "brianAllowlist", value });
  for (const [page, values] of Object.entries(config.pagePriceAllowlist ?? {})) {
    for (const value of values) entries.push({ list: "pagePriceAllowlist", page, value });
  }
  return entries;
}

const keyOf = (e) => JSON.stringify([e.list, e.page ?? "", e.value]);
const label = (e) => `${e.list}${e.page ? ` ${e.page}` : ""} ${JSON.stringify(e.value)}`;

/** Returns a list of problems; empty means every entry is approved and current. */
export function checkAllowlistApprovals(config, today = new Date().toISOString().slice(0, 10)) {
  const problems = [];
  const approvals = config.allowlistApprovals ?? [];
  if (!Array.isArray(approvals)) return ["allowlistApprovals must be an array"];
  const byKey = new Map();
  for (const a of approvals) {
    const k = keyOf(a);
    if (byKey.has(k)) problems.push(`duplicate approval for ${label(a)}`);
    byKey.set(k, a);
  }
  const entries = allowlistEntries(config);
  const known = new Set(entries.map(keyOf));
  for (const e of entries) {
    const a = byKey.get(keyOf(e));
    if (!a) {
      problems.push(`${label(e)} has no allowlistApprovals record (needs reason, approvedBy, expires)`);
      continue;
    }
    for (const f of APPROVAL_FIELDS) {
      if (typeof a[f] !== "string" || !a[f].trim()) problems.push(`${label(e)}: approval needs a non-empty ${f}`);
    }
    if (typeof a.expires === "string" && a.expires.trim()) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(a.expires) || Number.isNaN(Date.parse(a.expires))) {
        problems.push(`${label(e)}: expires must be YYYY-MM-DD, got ${JSON.stringify(a.expires)}`);
      } else if (a.expires <= today) {
        problems.push(`${label(e)}: approval expired ${a.expires}; remove the entry or get a new approval and expiry`);
      }
    }
  }
  for (const a of approvals) {
    if (!known.has(keyOf(a))) problems.push(`approval for ${label(a)} matches no allowlist entry; remove it`);
  }
  return problems;
}
