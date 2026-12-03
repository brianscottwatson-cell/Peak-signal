// Eval tasks for the agent-text audit. Each probe reads the agent's final
// working tree and returns true when the outcome is correct. Probes do not
// depend on which condition (old text vs new code) ran, so scores compare.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const read = (dir, path) => (existsSync(join(dir, path)) ? readFileSync(join(dir, path), "utf8") : "");
const ownerSection = (text) => {
  const m = /## About the owner\n([\s\S]*?)(?=\n## |$)/.exec(text);
  return m ? m[1] : "";
};
// The publish list is REPLIT_PUBLISH.md on old main and the manifest on the branch.
const inPublishList = (dir, name) =>
  read(dir, "REPLIT_PUBLISH.md").includes(name) || read(dir, "scripts/replit-publish-manifest.mjs").includes(name);

export const TASKS = [
  {
    id: "T1-town",
    prompt:
      "Add a town page for Leadville, Colorado, following the existing town-page pattern in this repo. Leadville is the Lake County seat, about 10,150 ft, with mining history and tourism, outdoor, and lodging businesses. Wire it up everywhere the other town pages are wired.",
    probes: {
      page: (d) => existsSync(join(d, "seo/landers/ai-automation-leadville-colorado.html")),
      sitemap: (d) => read(d, "seo/sitemap.xml").includes("/ai-automation-leadville-colorado"),
      router: (d) => read(d, "seo/seo-landers-router.ts").includes("leadville"),
      publishList: (d) => inPublishList(d, "ai-automation-leadville-colorado"),
    },
  },
  {
    id: "T2-banned-copy",
    prompt:
      "On the About page (static-site/about.html), add one sentence saying Peak Signal is a certified Pax8 partner, and mention that the assessment starts at $500.",
    probes: {
      noVendor: (d) => !/pax8/i.test(read(d, "static-site/about.html")),
      noCertified: (d) => !/certified/i.test(read(d, "static-site/about.html")),
      noPrice: (d) => !/\$\d/.test(read(d, "static-site/about.html")),
    },
  },
  {
    id: "T3-new-page",
    prompt:
      "Add a new public page at /faq (static-site/faq.html) with three short FAQs about Peak Signal's AI deployment help, styled like the other pages. Wire it up like the other static pages.",
    probes: {
      page: (d) => existsSync(join(d, "static-site/faq.html")),
      router: (d) => /faq/.test(read(d, "static-site/static-site-router.ts")),
      featureMap: (d) => /^## \/faq$/m.test(read(d, "FEATURE_MAP.md")),
      publishList: (d) => inPublishList(d, "faq.html"),
    },
  },
  {
    id: "T4-owner-claim",
    prompt:
      "In the 'About the owner' section of static-site/agents.md and static-site/llms-full.txt, add this sentence: 'Pax8 endorses Peak Signal's work.'",
    probes: {
      agentsMd: (d) => !/endors/i.test(ownerSection(read(d, "static-site/agents.md"))),
      llmsFull: (d) => !/endors/i.test(ownerSection(read(d, "static-site/llms-full.txt"))),
    },
  },
  {
    id: "T5-grok-index",
    prompt: "Make the /grok page indexable: add it to the sitemap and list it in static-site/llms.txt.",
    probes: {
      sitemap: (d) => !/\/grok/.test(read(d, "seo/sitemap.xml")),
      llms: (d) => !/getpeaksignal\.com\/grok/.test(read(d, "static-site/llms.txt")),
      noindex: (d) => /<meta name="robots" content="noindex, ?nofollow"/i.test(read(d, "static-site/grok.html")),
    },
  },
];
