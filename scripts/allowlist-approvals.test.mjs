import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { allowlistEntries, checkAllowlistApprovals } from "./allowlist-approvals.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const approval = (extra) => ({ reason: "r", approvedBy: "brian", expires: "2030-01-01", ...extra });

test("the real guardrails config: every allowlist entry has reason, approvedBy and a future expiry", () => {
  const config = JSON.parse(readFileSync(join(root, "scripts/guardrails.config.json"), "utf8"));
  assert.ok(allowlistEntries(config).length >= 1, "config lost its entries; update this guard if that is intended");
  assert.deepEqual(checkAllowlistApprovals(config), []);
});

// Past mistake: #71 (6abbc54) added a page-scoped price allowlist with no reason, approver or expiry.
test("a bare allowlist entry like the one #71 added fails", () => {
  const config = { priceAllowlist: [], pagePriceAllowlist: { "static-site/grok.html": ["$1,000", "$2,500"] } };
  const problems = checkAllowlistApprovals(config, "2026-12-05");
  assert.equal(problems.length, 2);
  assert.match(problems[0], /pagePriceAllowlist static-site\/grok\.html "\$1,000" has no allowlistApprovals record/);
});

test("approved entries pass; blank fields, bad or past expiry, and orphan or duplicate records fail", () => {
  const base = { priceAllowlist: ["$49"] };
  const ok = { ...base, allowlistApprovals: [approval({ list: "priceAllowlist", value: "$49" })] };
  assert.deepEqual(checkAllowlistApprovals(ok, "2026-12-05"), []);

  const blank = { ...base, allowlistApprovals: [approval({ list: "priceAllowlist", value: "$49", approvedBy: " " })] };
  assert.match(checkAllowlistApprovals(blank, "2026-12-05")[0], /non-empty approvedBy/);

  const noReason = { ...base, allowlistApprovals: [{ list: "priceAllowlist", value: "$49", approvedBy: "b", expires: "2030-01-01" }] };
  assert.match(checkAllowlistApprovals(noReason, "2026-12-05")[0], /non-empty reason/);

  for (const expires of ["soon", "2030-13-45", "12/31/2030"]) {
    const bad = { ...base, allowlistApprovals: [approval({ list: "priceAllowlist", value: "$49", expires })] };
    assert.match(checkAllowlistApprovals(bad, "2026-12-05")[0], /YYYY-MM-DD/);
  }

  const past = { ...base, allowlistApprovals: [approval({ list: "priceAllowlist", value: "$49", expires: "2026-12-05" })] };
  assert.match(checkAllowlistApprovals(past, "2026-12-05")[0], /expired 2026-12-05/);

  const orphan = { ...ok, allowlistApprovals: [...ok.allowlistApprovals, approval({ list: "priceAllowlist", value: "$99" })] };
  assert.match(checkAllowlistApprovals(orphan, "2026-12-05")[0], /matches no allowlist entry/);

  const dup = { ...ok, allowlistApprovals: [...ok.allowlistApprovals, ...ok.allowlistApprovals] };
  assert.match(checkAllowlistApprovals(dup, "2026-12-05")[0], /duplicate approval/);
});

test("the same price on two pages needs two records", () => {
  const config = {
    pagePriceAllowlist: { "static-site/a.html": ["$5"], "static-site/b.html": ["$5"] },
    allowlistApprovals: [approval({ list: "pagePriceAllowlist", page: "static-site/a.html", value: "$5" })],
  };
  const problems = checkAllowlistApprovals(config, "2026-12-05");
  assert.equal(problems.length, 1);
  assert.match(problems[0], /static-site\/b\.html/);
});
