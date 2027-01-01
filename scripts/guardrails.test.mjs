import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
// CI's unit-test step lists this file. These imports run the town-page and
// publish-manifest suites there too (the push token cannot edit workflows).
import "./town-pages.test.mjs";
import "./lead.test.mjs";
import "./quote-variant.test.mjs";
import "./quote-variant-c.test.mjs";
import "./web-lead-notion.test.mjs";
import "./replit-publish-manifest.test.mjs";
import "./openapi-route.test.mjs";
import "./change-report.test.mjs";
import "./allowlist-approvals.test.mjs";
import "./contact-rules.test.mjs";

const scriptsDir = dirname(fileURLToPath(import.meta.url));

function page({ title = "Hello", description = "A fine page.", head = "", body = "", h1 = "Hello" } = {}) {
  const descriptionTag =
    description == null ? "" : `<meta name="description" content="${description}">`;
  const titleTag = title == null ? "" : `<title>${title}</title>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${titleTag}
${descriptionTag}
${head}
</head>
<body>
${h1 == null ? "" : `<h1>${h1}</h1>`}
<p>The team answers quickly and keeps the notes. Price is $ later.</p>
${body}
</body>
</html>
`;
}

const ignored = `
<style>.Capture { color: red; }</style>
<script>var retired = "Capture"; var phrase = "AI receptionist";</script>
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"Capture"}'></script>
<script type="application/ld+json">
{
  "@type": "FAQPage",
  "acceptedAnswer": {
    "@type": "Answer",
    "text": "The shop answers the phone and keeps notes."
  }
}
</script>
`;

function cleanMap(h1 = "Hello", forms = "none") {
  return `# Feature map

## /

- Route: /
- Source file: static-site/index.html
- Purpose: Fixture page.
- H1: ${h1}
- Key sections: none
- CTAs: none
- Forms: ${forms}
- JSON-LD @types: none
- Nav links: none
- Footer links: none
`;
}

function writeFixture({ files, map = cleanMap(), config = { priceAllowlist: [] } }) {
  const root = mkdtempSync(join(tmpdir(), "guardrails-"));
  for (const [rel, body] of Object.entries(files)) {
    const abs = join(root, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, body);
  }
  writeFileSync(join(root, "FEATURE_MAP.md"), map);
  mkdirSync(join(root, "scripts"), { recursive: true });
  writeFileSync(join(root, "scripts/guardrails.config.json"), JSON.stringify(config));
  return root;
}

function run(script, root) {
  const res = spawnSync(process.execPath, [join(scriptsDir, script), root], { encoding: "utf8" });
  return {
    status: res.status,
    output: `${res.stdout ?? ""}${res.stderr ?? ""}`,
  };
}

function cleanup(root) {
  rmSync(root, { recursive: true, force: true });
}

test("a clean fixture page passes both checks", () => {
  const html = page({
    head: ignored,
    body: "<!-- Capture Answer Keep -->\n<label><input type=\"checkbox\" value=\"later\"> answers and keeps</label>",
  });
  const root = writeFixture({ files: { "static-site/index.html": html } });
  try {
    const guard = run("check-guardrails.mjs", root);
    const map = run("check-feature-map.mjs", root);
    assert.equal(guard.status, 0, guard.output);
    assert.match(guard.output, /OK:/);
    assert.equal(map.status, 0, map.output);
    assert.match(map.output, /OK:/);
    assert.doesNotMatch(guard.output, /\[banned-term\]|\[price\]|\[h1-count\]|\[meta-description\]/);
  } finally {
    cleanup(root);
  }
});

test("each new public ban fails on its own seeded phrase", () => {
  const seeds = [
    ["writer-note-invented", "<p>No invented totals.</p>", "writer-note phrase"],
    ["writer-note-fake", "<p>No fake example.</p>", "writer-note phrase"],
    ["writer-note-realistic", "<p>Realistic flows only.</p>", "writer-note phrase"],
    ["writer-note-prices", "<p>Invented package prices showed up.</p>", "writer-note phrase"],
    ["writer-note-case", "<p>Fake case-study numbers.</p>", "writer-note phrase"],
    ["writer-note-education", "<p>AI Education session.</p>", "writer-note phrase"],
    ["writer-note-phone", "<p>They never answer the phone.</p>", "writer-note phrase"],
    ["vendor-name", "<p>Pax8</p>", "banned vendor name"],
    ["vendor-loc8", "<p>loc8</p>", "banned vendor name"],
    ["vendor-locate", "<p>Locate</p>", "banned vendor name"],
    ["vendor-avant", "<p>Avant</p>", "banned vendor name"],
    ["vendor-spacex", "<p>SpaceX</p>", "banned vendor name"],
    ["vendor-spacexsi", "<p>SpaceXSI</p>", "banned vendor name"],
  ];
  for (const [label, body, message] of seeds) {
    const root = writeFixture({ files: { "static-site/index.html": page({ body }) } });
    try {
      const guard = run("check-guardrails.mjs", root);
      assert.notEqual(guard.status, 0, label);
      assert.match(guard.output, new RegExp(`static-site/index\\.html:\\d+ \\[banned-term\\] ${message}`));
      assert.doesNotMatch(
        guard.output,
        /Pax8|No invented|No fake|Realistic flows only|invented package prices|fake case-study|ai education|never answer the phone/i,
      );
    } finally {
      cleanup(root);
    }
  }
});

test("Golden stays allowed on a public page", () => {
  const html = page({
    title: "Golden",
    h1: "Golden",
    description: "Serving Golden.",
    body: "<p>Golden, Evergreen, and the foothills.</p>",
  });
  const root = writeFixture({ files: { "static-site/index.html": html } });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.equal(guard.status, 0, guard.output);
    assert.doesNotMatch(guard.output, /\[banned-term\]/);
  } finally {
    cleanup(root);
  }
});

test("the same phrases in an ops page are outside the public check", () => {
  const root = writeFixture({
    files: {
      "static-site/index.html": page(),
      "ops/ops.html": page({
        body: "<p>No invented. No fake. Realistic flows only. Pax8. Invented package prices. Fake case-study. AI education. Never answer the phone.</p>",
      }),
    },
  });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.equal(guard.status, 0, guard.output);
  } finally {
    cleanup(root);
  }
});

test("a banned term fails with banned-term", () => {
  const html = page({ body: "<p>Please no Capture here.</p><p>signal site</p>" });
  const root = writeFixture({ files: { "static-site/index.html": html } });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.notEqual(guard.status, 0);
    assert.match(guard.output, /\[banned-term\][^\n]*'Capture' is a retired product name/);
    assert.match(guard.output, /\[banned-term\][^\n]*'Signal Site' is a retired product name/);
    assert.doesNotMatch(guard.output, /\[price\]|\[h1-count\]|\[meta-description\]|\[title\]/);
  } finally {
    cleanup(root);
  }
});

test("FAQPage schema Answer is ignored and visible Answer is not", () => {
  const html = page({
    head: `<script type="application/ld+json">
{
  "@type": "FAQPage",
  "acceptedAnswer": {
    "@type": "Answer",
    "text": "Use Answer after hours."
  }
}
</script>`,
  });
  const typeLine = html.split("\n").findIndex((line) => line.includes('"@type": "Answer"')) + 1;
  const textLine = html.split("\n").findIndex((line) => line.includes("Use Answer")) + 1;
  const root = writeFixture({ files: { "static-site/index.html": html } });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.notEqual(typeLine, textLine);
    assert.notEqual(guard.status, 0);
    assert.match(guard.output, new RegExp(`static-site/index\\.html:${textLine} \\[banned-term\\]`));
    assert.doesNotMatch(guard.output, new RegExp(`static-site/index\\.html:${typeLine} \\[banned-term\\]`));
  } finally {
    cleanup(root);
  }
});

test("two h1 elements fail with h1-count", () => {
  const html = page({ body: "<h1>Second</h1>" });
  const root = writeFixture({ files: { "static-site/index.html": html } });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.notEqual(guard.status, 0);
    assert.match(guard.output, /\[h1-count\] expected exactly one <h1>, found 2/);
    assert.doesNotMatch(guard.output, /\[banned-term\]|\[price\]|\[meta-description\]/);
  } finally {
    cleanup(root);
  }
});

test("a missing meta description fails with meta-description", () => {
  const html = page({ description: null });
  const root = writeFixture({ files: { "static-site/index.html": html } });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.notEqual(guard.status, 0);
    assert.match(guard.output, /\[meta-description\] missing <meta name="description">/);
    assert.doesNotMatch(guard.output, /\[banned-term\]|\[price\]|\[h1-count\]|\[title\]/);
  } finally {
    cleanup(root);
  }
});

test("a $49 price fails with price", () => {
  const html = page({ body: "<p>Plan $49 today.</p>" });
  const root = writeFixture({ files: { "static-site/index.html": html } });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.notEqual(guard.status, 0);
    assert.match(guard.output, /\[price\] '\$49' is not on the price allowlist/);
    assert.doesNotMatch(guard.output, /\[banned-term\]|\[h1-count\]|\[meta-description\]/);
  } finally {
    cleanup(root);
  }
});

test("an allowlisted price passes and a different price still fails", () => {
  const html = page({ body: "<p>$49 and $490</p>" });
  const root = writeFixture({
    files: { "static-site/index.html": html },
    config: { priceAllowlist: ["$49"] },
  });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.notEqual(guard.status, 0);
    assert.match(guard.output, /\[price\] '\$490' is not on the price allowlist/);
    assert.doesNotMatch(guard.output, /'\$49' is not on the price allowlist/);
  } finally {
    cleanup(root);
  }
});

test("a page price allowlist allows its tokens on that page only", () => {
  const grok = page({ body: "<p>$1,000 a month plus $2,500 setup, or $999</p>" });
  const index = page({ body: "<p>$1,000 a month</p>" });
  const root = writeFixture({
    files: { "static-site/grok.html": grok, "static-site/index.html": index },
    config: { priceAllowlist: [], pagePriceAllowlist: { "static-site/grok.html": ["$1,000", "$2,500"] } },
  });
  try {
    const guard = run("check-guardrails.mjs", root);
    assert.notEqual(guard.status, 0);
    assert.match(guard.output, /static-site\/grok\.html:\d+ \[price\] '\$999' is not on the price allowlist/);
    assert.match(guard.output, /static-site\/index\.html:\d+ \[price\] '\$1,000' is not on the price allowlist/);
    assert.doesNotMatch(guard.output, /grok\.html:\d+ \[price\] '\$(1,000|2,500)'/);
  } finally {
    cleanup(root);
  }
});

test("a public route missing from the map fails with missing-route", () => {
  const root = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/extra.html": page({ h1: "Extra", title: "Extra" }),
    },
  });
  try {
    const map = run("check-feature-map.mjs", root);
    assert.notEqual(map.status, 0);
    assert.match(map.output, /\[missing-route\] public route \/extra has no FEATURE_MAP\.md entry/);
    assert.doesNotMatch(map.output, /\[orphan-route\]|\[h1-mismatch\]/);
  } finally {
    cleanup(root);
  }
});

test("a map entry with no route fails with orphan-route", () => {
  const map = `${cleanMap()}
## /ghost

- Route: /ghost
- Source file: static-site/ghost.html
- Purpose: Missing page.
- H1: Ghost
- Forms: none
`;
  const root = writeFixture({ files: { "static-site/index.html": page() }, map });
  try {
    const result = run("check-feature-map.mjs", root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[orphan-route\] entry \/ghost has no public route/);
  } finally {
    cleanup(root);
  }
});

test("an H1 that does not match the map fails with h1-mismatch", () => {
  const root = writeFixture({
    files: { "static-site/index.html": page() },
    map: cleanMap("Goodbye"),
  });
  try {
    const result = run("check-feature-map.mjs", root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[h1-mismatch\]/);
  } finally {
    cleanup(root);
  }
});

test("a public Brian fails, including JSON-LD, llms, and the catalog", () => {
  const cases = [
    {
      label: "html",
      files: { "static-site/index.html": page({ body: "<p>Ask Brian.</p>" }) },
      file: "static-site/index.html",
    },
    {
      label: "jsonld",
      files: {
        "static-site/index.html": page({
          head: '<script type="application/ld+json">{ "founder": { "@type": "Person", "name": "Brian" } }</script>',
        }),
      },
      file: "static-site/index.html",
    },
    {
      label: "llms",
      files: {
        "static-site/index.html": page(),
        "static-site/llms.txt": "Brian at Peak Signal reviews every quote.\n",
      },
      file: "static-site/llms.txt",
    },
    {
      label: "catalog",
      files: {
        "static-site/index.html": page(),
        "static-site/telecom/catalog.json": '{ "summary": "Brian reviews it" }\n',
      },
      file: "static-site/telecom/catalog.json",
    },
  ];
  for (const item of cases) {
    const root = writeFixture({ files: item.files });
    try {
      const guard = run("check-guardrails.mjs", root);
      assert.notEqual(guard.status, 0, item.label);
      assert.match(guard.output, new RegExp(`${item.file.replaceAll(".", "\\.")}:\\d+ \\[brian\\] personal name is not public copy`), item.label);
    } finally {
      cleanup(root);
    }
  }
});

test("the from-line allowlist is one exact string in privacy and terms", () => {
  const allowed = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/privacy.html": page({ body: "<p>The from-line is Brian at Peak Signal.</p><p>From-line on texts: Brian at Peak Signal.</p>" }),
      "static-site/terms.html": page({ body: "<p>From-line: Brian at Peak Signal.</p>" }),
      "seo/README.md": "Voice: Brian at Peak Signal.\n",
    },
  });
  const wrongCase = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/privacy.html": page({ body: "<p>The from-line is brian at Peak Signal.</p>" }),
    },
  });
  const otherName = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/terms.html": page({ body: "<p>Ask Brian.</p>" }),
    },
  });
  const home = writeFixture({
    files: { "static-site/index.html": page({ body: "<p>Brian at Peak Signal</p>" }) },
  });
  const extended = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/privacy.html": page({ body: "<p>Brian at Peak Signal reviews it.</p>" }),
    },
  });
  try {
    const pass = run("check-guardrails.mjs", allowed);
    assert.equal(pass.status, 0, pass.output);
    assert.doesNotMatch(pass.output, /\[brian\]/);

    for (const [label, root, file] of [
      ["case", wrongCase, "static-site/privacy.html"],
      ["other", otherName, "static-site/terms.html"],
      ["home", home, "static-site/index.html"],
      ["extended", extended, "static-site/privacy.html"],
    ]) {
      const guard = run("check-guardrails.mjs", root);
      assert.notEqual(guard.status, 0, label);
      assert.match(guard.output, new RegExp(`${file.replaceAll(".", "\\.")}:\\d+ \\[brian\\]`), label);
    }
  } finally {
    cleanup(allowed);
    cleanup(wrongCase);
    cleanup(otherName);
    cleanup(home);
    cleanup(extended);
  }
});

test("public copy fails if it calls the assessment free or paid", () => {
  const seeds = [
    ["free assessment", "We offer a free assessment."],
    ["assessment is free", "The assessment is free."],
    ["paid assessment", "It starts with a paid assessment."],
    ["assessment is paid", "The deep-dive assessment is paid."],
    ["paid engagement", "An assessment is a paid engagement."],
    ["assessment itself is free", "The assessment itself is free."],
    ["assessment itself is paid", "The assessment itself is paid."],
    ["free assessment across a line break", "We offer a free\nassessment today."],
    ["assessment is free across a line break", "The assessment is\nfree to start."],
    ["free assessment with nbsp", "We offer a free&nbsp;assessment today."],
    ["paid engagement with nbsp", "This is a paid&nbsp;engagement."],
  ];
  for (const [label, sentence] of seeds) {
    const root = writeFixture({
      files: { "static-site/index.html": page({ body: `<p>${sentence}</p>` }) },
    });
    try {
      const guard = run("check-guardrails.mjs", root);
      assert.notEqual(guard.status, 0, `${label}: ${guard.output}`);
      assert.match(guard.output, /\[assessment-claim\]/, label);
    } finally {
      cleanup(root);
    }
  }
  const allowed = writeFixture({
    files: {
      "static-site/index.html": page({
        body: "<p>Every engagement starts with a free scoping call. The deep-dive assessment is scoped and quoted after the free scoping call.</p>",
      }),
    },
  });
  try {
    const pass = run("check-guardrails.mjs", allowed);
    assert.equal(pass.status, 0, pass.output);
    assert.doesNotMatch(pass.output, /\[assessment-claim\]/);
  } finally {
    cleanup(allowed);
  }
});

test("public copy fails on owner-run in any case or spacing, and plain owner wording passes", () => {
  const seeds = [
    ["static-site/index.html", page({ body: "<p>We help owner-run shops.</p>" }), null],
    ["static-site/index.html", page({ body: "<p>Owner-Run businesses in town.</p>" }), null],
    ["static-site/index.html", page({ body: "<p>For owner run businesses.</p>" }), null],
    ["static-site/index.html", page({ body: "<p>For owner&nbsp;run firms.</p>" }), null],
    ["seo/landers/ai-automation-test-colorado.html", page({ body: "<p>Peak Signal helps owner-run service businesses.</p>" }), null],
    ["static-site/llms.txt", "# Peak Signal\n\nWe work with OWNER-RUN teams.\n", 3],
  ];
  for (const [file, body, line] of seeds) {
    const files = { "static-site/index.html": page(), [file]: body };
    const root = writeFixture({ files });
    try {
      const guard = run("check-guardrails.mjs", root);
      assert.equal(guard.status, 1, `${file}: ${guard.output}`);
      assert.match(guard.output, new RegExp(`${file.replaceAll(".", "\\.")}:${line ?? "\\d+"} \\[owner-run\\]`), guard.output);
    } finally {
      cleanup(root);
    }
  }
  const clean = writeFixture({
    files: {
      "static-site/index.html": page({ body: "<p>Peak Signal helps businesses. The owner runs the shop; we run the phones.</p>" }),
      "static-site/llms.txt": "# Peak Signal\n\nWe help businesses in Idaho Springs.\n",
    },
  });
  try {
    const guard = run("check-guardrails.mjs", clean);
    assert.equal(guard.status, 0, guard.output);
  } finally {
    cleanup(clean);
  }
});

test("the public site has no Brian outside the texting from-line", () => {
  const guard = run("check-guardrails.mjs", join(scriptsDir, ".."));
  assert.equal(guard.status, 0, guard.output);
  assert.doesNotMatch(guard.output, /\[brian\]/);
});

test("Brian Watson, Pax8, and loc8 are allowed only in the About the owner section of agents.md and llms-full.txt", () => {
  const allowedBody = `# Peak Signal

## About the owner

Brian Watson owns Peak Signal LLC and helped start an AI agent company as an equal partner.

At Pax8 since May 2022, he has been Director of loc8 since October 2024.

## What we offer

Core services and other offerings.
`;
  const allowed = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/agents.md": allowedBody,
      "static-site/llms-full.txt": allowedBody,
    },
  });

  function seeded(files) {
    return writeFixture({
      files: { "static-site/index.html": page(), ...files },
    });
  }

  const cases = [
    {
      label: "other-section-brian",
      files: { "static-site/agents.md": `## What we offer\n\nBrian Watson owns the firm.\n` },
      file: "static-site/agents.md",
      rule: "brian",
    },
    {
      label: "other-section-pax8",
      files: { "static-site/agents.md": `## What we offer\n\nPax8 platform work.\n` },
      file: "static-site/agents.md",
      rule: "banned-term",
    },
    {
      label: "llms-txt-brian",
      files: { "static-site/llms.txt": `## About the owner\n\nBrian Watson owns the firm.\n` },
      file: "static-site/llms.txt",
      rule: "brian",
    },
    {
      label: "llms-txt-pax8",
      files: { "static-site/llms.txt": `## About the owner\n\nAt Pax8 since May 2022.\n` },
      file: "static-site/llms.txt",
      rule: "banned-term",
    },
    {
      label: "homepage",
      files: { "static-site/index.html": page({ body: "<p>Brian Watson owns the firm.</p>" }) },
      file: "static-site/index.html",
      rule: "brian",
    },
    {
      label: "ask-brian",
      files: { "static-site/agents.md": `## About the owner\n\nAsk Brian.\n` },
      file: "static-site/agents.md",
      rule: "brian",
    },
    {
      label: "lone-watson",
      files: { "static-site/llms-full.txt": `## About the owner\n\nDirector Watson leads the work.\n` },
      file: "static-site/llms-full.txt",
      rule: "banned-term",
    },
    {
      label: "locate-in-owner",
      files: { "static-site/agents.md": `## About the owner\n\nBrian Watson uses Locate daily.\n` },
      file: "static-site/agents.md",
      rule: "banned-term",
    },
    {
      label: "from-line-in-owner",
      files: { "static-site/agents.md": `## About the owner\n\nBrian at Peak Signal.\n` },
      file: "static-site/agents.md",
      rule: "brian",
    },
    {
      label: "wrong-case",
      files: { "static-site/agents.md": `## About the owner\n\nbrian Watson owns the firm.\n` },
      file: "static-site/agents.md",
      rule: "brian",
    },
    {
      label: "no-heading",
      files: { "static-site/llms-full.txt": `Brian Watson owns the firm.\n` },
      file: "static-site/llms-full.txt",
      rule: "brian",
    },
    {
      label: "loc8-outside-owner",
      files: { "static-site/llms-full.txt": `## What we offer\n\nDirector of loc8.\n` },
      file: "static-site/llms-full.txt",
      rule: "banned-term",
    },
    {
      label: "pax8-certified",
      files: { "static-site/agents.md": `## About the owner\n\nBrian Watson is a certified Pax8 engineer.\n` },
      file: "static-site/agents.md",
      rule: "banned-term",
    },
    {
      label: "pax8-partner",
      files: { "static-site/llms-full.txt": `## About the owner\n\nBrian Watson is a Pax8 partner.\n` },
      file: "static-site/llms-full.txt",
      rule: "banned-term",
    },
    {
      label: "pax8-endorsed",
      files: { "static-site/agents.md": `## About the owner\n\nBrian Watson is endorsed by Pax8.\n` },
      file: "static-site/agents.md",
      rule: "banned-term",
    },
    {
      label: "pax8-official",
      files: { "static-site/llms-full.txt": `## About the owner\n\nBrian Watson is an official Pax8 representative.\n` },
      file: "static-site/llms-full.txt",
      rule: "banned-term",
    },
  ];

  const roots = cases.map((item) => ({ ...item, root: seeded(item.files) }));
  try {
    const pass = run("check-guardrails.mjs", allowed);
    assert.equal(pass.status, 0, pass.output);
    assert.doesNotMatch(pass.output, /\[brian\]|\[banned-term\]/);

    for (const item of roots) {
      const guard = run("check-guardrails.mjs", item.root);
      assert.notEqual(guard.status, 0, item.label);
      assert.match(
        guard.output,
        new RegExp(`${item.file.replaceAll(".", "\\.")}:\\d+ \\[${item.rule}\\]`),
        `${item.label}: ${guard.output}`,
      );
    }
  } finally {
    cleanup(allowed);
    for (const item of roots) cleanup(item.root);
  }
});

test("Pax8 claim word families fail in the owner section, and the real About text passes", () => {
  const ownerFile = (sentence) => `## About the owner\n\nBrian Watson owns Peak Signal LLC. ${sentence}\n`;
  const cases = [
    ["endorses", "Pax8 endorses Peak Signal.", "endorses"],
    ["certifies", "Pax8 certifies the work.", "certifies"],
    ["approved", "He is a Pax8-approved advisor.", "approved"],
    ["partnership", "He has a Pax8 partnership.", "partnership"],
    ["sponsored", "The work is sponsored by Pax8.", "sponsored"],
    ["accredited", "He is accredited by Pax8.", "accredited"],
    ["affiliated", "He is affiliated with Pax8.", "affiliated"],
    ["backed", "The firm is Pax8 backed.", "backed"],
    ["officially", "Pax8 officially works with him.", "officially"],
  ];
  for (const [label, sentence, word] of cases) {
    for (const file of ["static-site/agents.md", "static-site/llms-full.txt"]) {
      const root = writeFixture({ files: { "static-site/index.html": page(), [file]: ownerFile(sentence) } });
      try {
        const guard = run("check-guardrails.mjs", root);
        assert.notEqual(guard.status, 0, `${label} ${file}`);
        assert.ok(
          guard.output.includes(`${file}:3 [banned-term] '${word}' next to Pax8 is not allowed in the owner section`),
          `${label} ${file}: ${guard.output}`,
        );
      } finally {
        cleanup(root);
      }
    }
  }

  const repo = join(scriptsDir, "..");
  const real = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/agents.md": readFileSync(join(repo, "static-site/agents.md"), "utf8"),
      "static-site/llms-full.txt": readFileSync(join(repo, "static-site/llms-full.txt"), "utf8"),
    },
  });
  try {
    const guard = run("check-guardrails.mjs", real);
    assert.equal(guard.status, 0, guard.output);
    assert.doesNotMatch(guard.output, /next to Pax8/);
  } finally {
    cleanup(real);
  }
});

test("only lowercase loc8 is allowed, and only in the owner section", () => {
  const cases = [
    ["Loc8 in owner section", "static-site/agents.md", "## About the owner\n\nBrian Watson has been Director of Loc8 since October 2024.\n"],
    ["LOC8 in owner section", "static-site/llms-full.txt", "## About the owner\n\nBrian Watson has been Director of LOC8 since October 2024.\n"],
    ["Loc8 in llms.txt", "static-site/llms.txt", "## About the owner\n\nDirector of Loc8.\n"],
    ["LOC8 on a page", "static-site/index.html", page({ body: "<p>LOC8</p>" })],
    ["Loc8 on a page", "static-site/index.html", page({ body: "<p>Loc8</p>" })],
  ];
  for (const [label, file, body] of cases) {
    const root = writeFixture({ files: { "static-site/index.html": page(), [file]: body } });
    try {
      const guard = run("check-guardrails.mjs", root);
      assert.notEqual(guard.status, 0, label);
      assert.match(
        guard.output,
        new RegExp(`${file.replaceAll(".", "\\.")}:\\d+ \\[banned-term\\] banned vendor name`),
        `${label}: ${guard.output}`,
      );
    } finally {
      cleanup(root);
    }
  }
});

test("HTML pages fail on loc8, Locate, Avant, SpaceX, SpaceXSI, and the retired phone number", () => {
  const phoneSeeds = [
    ["hyphen", "<p>Call 970-201-1236.</p>"],
    ["parens", "<p>Call (970) 201-1236.</p>"],
    ["dots", "<p>Call 970.201.1236.</p>"],
    ["digits", "<p>Call 9702011236.</p>"],
    ["tel-href", `<p><a href="tel:+1-970-201-1236">Call</a></p>`],
  ];
  for (const [label, body] of phoneSeeds) {
    const root = writeFixture({ files: { "static-site/index.html": page({ body }) } });
    try {
      const guard = run("check-guardrails.mjs", root);
      assert.notEqual(guard.status, 0, label);
      assert.match(
        guard.output,
        /static-site\/index\.html:\d+ \[banned-term\] retired phone number '970-201-1236'/,
        `${label}: ${guard.output}`,
      );
    } finally {
      cleanup(root);
    }
  }

  const currentOk = writeFixture({
    files: { "static-site/index.html": page({ body: "<p>Call (970) 660-5088.</p>" }) },
  });
  try {
    const guard = run("check-guardrails.mjs", currentOk);
    assert.equal(guard.status, 0, guard.output);
    assert.doesNotMatch(guard.output, /retired phone number/);
  } finally {
    cleanup(currentOk);
  }
});

test("SpaceX and SpaceXSI are exempted only on grok.html", () => {
  const allowed = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/grok.html": page({
        title: "Your team's new crew. | Peak Signal",
        h1: "Your team's new crew.",
        body: "<p>We map your work and connect you with SpaceXSI</p><p>Services provided by Peak Signal, not SpaceXSI. Grok is purchased directly from SpaceXSI.</p><p>SpaceX</p>",
      }),
    },
  });
  const onHome = writeFixture({
    files: { "static-site/index.html": page({ body: "<p>SpaceXSI</p>" }) },
  });
  const grokStillBans = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/grok.html": page({
        title: "Your team's new crew. | Peak Signal",
        h1: "Your team's new crew.",
        body: "<p>Avant and loc8 and Locate and 970-201-1236</p>",
      }),
    },
  });
  try {
    const pass = run("check-guardrails.mjs", allowed);
    assert.equal(pass.status, 0, pass.output);
    assert.doesNotMatch(pass.output, /\[banned-term\]/);

    const home = run("check-guardrails.mjs", onHome);
    assert.notEqual(home.status, 0, home.output);
    assert.match(home.output, /static-site\/index\.html:\d+ \[banned-term\] banned vendor name/);

    const other = run("check-guardrails.mjs", grokStillBans);
    assert.notEqual(other.status, 0, other.output);
    assert.match(other.output, /static-site\/grok\.html:\d+ \[banned-term\] banned vendor name/);
    assert.match(other.output, /static-site\/grok\.html:\d+ \[banned-term\] retired phone number '970-201-1236'/);
  } finally {
    cleanup(allowed);
    cleanup(onHome);
    cleanup(grokStillBans);
  }
});

test("absent agent URLs and unpublished notes fail in public copy", () => {
  const seeds = [
    ["openapi", "See https://getpeaksignal.com/openapi.json.\n", "absent-url", "/openapi.json"],
    ["quote", "Form: https://getpeaksignal.com/telecom/quote\n", "absent-url", "/telecom/quote"],
    ["post", "POST https://getpeaksignal.com/api/telecom/quote-request\n", "absent-url", "/api/telecom/quote-request"],
    ["live", "Those pages may not be live yet.\n", "writer-note", "may not be live yet"],
    ["change", "They come in a Separate Change.\n", "writer-note", "separate change"],
  ];
  const hosts = [
    ["llms", "static-site/llms.txt", (seed) => seed],
    ["llms-full", "static-site/llms-full.txt", (seed) => seed],
    ["seo-llms", "seo/llms.txt", (seed) => seed],
    ["catalog", "static-site/telecom/catalog.json", (seed) => seed],
    ["sitemap", "seo/sitemap.xml", (seed) => seed],
    ["html", "static-site/index.html", (seed) => page({ body: `<p>${seed.trim()}</p>` })],
    ["jsonld", "static-site/telecom.html", (seed) => page({
      head: `<script type="application/ld+json">{ "urlTemplate": ${JSON.stringify(seed.trim())} }</script>`,
    })],
  ];
  for (const [seedLabel, seed, rule, shown] of seeds) {
    for (const [hostLabel, file, render] of hosts) {
      const label = `${seedLabel} in ${hostLabel}`;
      const root = writeFixture({
        files: {
          "static-site/index.html": file === "static-site/index.html" ? render(seed) : page(),
          [file]: render(seed),
        },
      });
      try {
        const guard = run("check-guardrails.mjs", root);
        assert.notEqual(guard.status, 0, label);
        const escaped = file.replaceAll(".", "\\.");
        assert.match(guard.output, new RegExp(`${escaped}:\\d+ \\[${rule}\\] '${shown.replaceAll("/", "\\/")}'`), label);
      } finally {
        cleanup(root);
      }
    }
  }
});

test("a quote API path is not the quote page, and the catalog path is live copy", () => {
  const api = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/llms.txt": "POST https://getpeaksignal.com/api/telecom/quote-request\n",
    },
  });
  const catalog = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/llms.txt": "Catalog: https://getpeaksignal.com/telecom/catalog.json\n",
      "seo/sitemap.xml": "<url><loc>https://getpeaksignal.com/telecom</loc></url>\n",
    },
  });
  try {
    const apiGuard = run("check-guardrails.mjs", api);
    assert.notEqual(apiGuard.status, 0);
    assert.match(apiGuard.output, /static-site\/llms\.txt:1 \[absent-url\] '\/api\/telecom\/quote-request' is not a live route/);
    assert.doesNotMatch(apiGuard.output, /'\/telecom\/quote' is not a live route/);

    const catalogGuard = run("check-guardrails.mjs", catalog);
    assert.equal(catalogGuard.status, 0, catalogGuard.output);
    assert.doesNotMatch(catalogGuard.output, /\[absent-url\]|\[writer-note\]/);
  } finally {
    cleanup(api);
    cleanup(catalog);
  }
});

test("an exact served route may be named, and a catch-all API proxy may not", () => {
  const served = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/openapi.json": "{}\n",
      "static-site/llms.txt": "API description: https://getpeaksignal.com/openapi.json\n",
      "vercel.json": JSON.stringify({
        rewrites: [{ source: "/openapi.json", destination: "/static-site/openapi.json" }],
      }),
    },
  });
  const routed = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/llms.txt": "Form: https://getpeaksignal.com/telecom/quote\n",
      "static-site/static-site-router.ts": 'staticSiteRouter.get("/telecom/quote", handler);\n',
    },
  });
  const noted = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/llms-full.txt": "The form may not be live yet.\n",
      "static-site/static-site-router.ts": 'staticSiteRouter.get("/telecom/quote", handler);\n',
    },
  });
  const catchAll = writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/telecom/catalog.json": '{ "post": "https://getpeaksignal.com/api/telecom/quote-request" }\n',
      "vercel.json": JSON.stringify({
        rewrites: [{ source: "/api/(.*)", destination: "https://peak-signal.replit.app/api/$1" }],
      }),
    },
  });
  try {
    const servedGuard = run("check-guardrails.mjs", served);
    assert.equal(servedGuard.status, 0, servedGuard.output);

    const routedGuard = run("check-guardrails.mjs", routed);
    assert.equal(routedGuard.status, 0, routedGuard.output);

    const notedGuard = run("check-guardrails.mjs", noted);
    assert.notEqual(notedGuard.status, 0);
    assert.match(notedGuard.output, /static-site\/llms-full\.txt:1 \[writer-note\] 'may not be live yet' is not public copy/);
    assert.doesNotMatch(notedGuard.output, /\[absent-url\]/);

    const catchGuard = run("check-guardrails.mjs", catchAll);
    assert.notEqual(catchGuard.status, 0);
    assert.match(catchGuard.output, /catalog\.json:1 \[absent-url\] '\/api\/telecom\/quote-request' is not a live route/);
  } finally {
    cleanup(served);
    cleanup(routed);
    cleanup(noted);
    cleanup(catchAll);
  }
});

test("an API route counts as served only when its router marks it always answered", () => {
  const fixture = (router) => writeFixture({
    files: {
      "static-site/index.html": page(),
      "static-site/telecom.html": page({ body: '<script>fetch("/api/telecom/quote-request")</script>' }),
      "telecom/telecom-chat-router.ts": router,
    },
  });
  const always = fixture('// Always answered: the form posts here.\ntelecomChatRouter.post("/quote-request", handler);\n');
  const gated = fixture('telecomChatRouter.post("/quote-request", (req, res) => { if (!on()) return res.status(404); });\n');
  try {
    const ok = run("check-guardrails.mjs", always);
    assert.doesNotMatch(ok.output, /\[absent-url\]/, ok.output);
    const flagged = run("check-guardrails.mjs", gated);
    assert.match(flagged.output, /telecom\.html:\d+ \[absent-url\] '\/api\/telecom\/quote-request' is not a live route/);
  } finally {
    cleanup(always);
    cleanup(gated);
  }
});

test("public agent files do not name absent routes or unpublished notes", () => {
  const guard = run("check-guardrails.mjs", join(scriptsDir, ".."));
  assert.equal(guard.status, 0, guard.output);
  assert.doesNotMatch(guard.output, /\[absent-url\]|\[writer-note\]/);
});

test("a form endpoint that does not match the map fails with form-action-mismatch", () => {
  const html = page({ body: '<form action="https://example.com/post"></form>' });
  const root = writeFixture({
    files: { "static-site/index.html": html },
    map: cleanMap("Hello", "https://formspree.io/f/expected"),
  });
  try {
    const result = run("check-feature-map.mjs", root);
    assert.notEqual(result.status, 0);
    assert.match(result.output, /\[form-action-mismatch\]/);
    assert.match(result.output, /https:\/\/example\.com\/post/);
  } finally {
    cleanup(root);
  }
});
