/**
 * Serve the public static pages before the SPA.
 * Mount FIRST on the public Express/static host:
 *   app.use(staticSiteRouter)
 */
import { Router, type Request, type Response } from "express";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { installBrotliMitigation, rejectBrotliContentEncoding } from "../voice/brotli-guard";
import { wwwApexRedirect } from "./www-apex-redirect";
import { applyQuoteLinks, formAvailable, quoteRedirectTarget, readTelecomAsset } from "../telecom/telecom-chat.mjs";
import { saveWebLead } from "../telecom/web-lead-notion.mjs";

const moduleDir = typeof __dirname === "string" ? __dirname : dirname(fileURLToPath(import.meta.url));

installBrotliMitigation(typeof __filename === "string" ? __filename : undefined);

const fileCandidates = (name: string) => [
  join(moduleDir, name),
  join(moduleDir, "static-site", name),
  join(process.cwd(), "static-site", name),
  join(process.cwd(), "src", "static-site", name),
  join(process.cwd(), "dist", "static-site", name),
  join(process.cwd(), "public", name),
];

function load(name: string): string | null {
  for (const p of fileCandidates(name)) {
    if (existsSync(p)) return readFileSync(p, "utf8");
  }
  return null;
}

function loadBuffer(name: string): Buffer | null {
  for (const p of fileCandidates(name)) {
    if (existsSync(p)) return readFileSync(p);
  }
  return null;
}

function asFieldMap(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Buffer.isBuffer(value) || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function parseLeadBody(raw: string, contentType: string): Record<string, unknown> {
  const text = String(raw || "").trim();
  if (!text) return {};
  const type = String(contentType || "").toLowerCase();
  if (type.includes("application/x-www-form-urlencoded")) {
    return Object.fromEntries(new URLSearchParams(text));
  }
  try {
    const parsed = JSON.parse(text) as unknown;
    return asFieldMap(parsed) || {};
  } catch {
    if (text.includes("=") && !text.startsWith("{")) return Object.fromEntries(new URLSearchParams(text));
    throw new Error("json");
  }
}

function readLeadBody(req: Request): Promise<Record<string, unknown>> {
  const existing = asFieldMap(req.body);
  if (existing && Object.keys(existing).length) return Promise.resolve(existing);
  if (req.readableEnded) return Promise.resolve(existing || {});
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buf.length;
      if (size > 20000) {
        reject(new Error("too big"));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on("end", () => {
      try {
        resolve(parseLeadBody(Buffer.concat(chunks).toString("utf8"), String(req.headers["content-type"] || "")));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function wantsJson(req: Request): boolean {
  const accept = String(req.headers.accept || "");
  const type = String(req.headers["content-type"] || "");
  return accept.includes("application/json") || type.includes("application/json");
}

export const staticSiteRouter = Router();
staticSiteRouter.use(rejectBrotliContentEncoding);
staticSiteRouter.use(wwwApexRedirect);

// Website lead forms post here first. Notion is the store. Formspree runs only
// when that write misses, so a normal submission does not use the monthly cap.
staticSiteRouter.post("/api/web-lead", (req: Request, res: Response) => {
  const json = wantsJson(req);
  readLeadBody(req)
    .then((fields) => saveWebLead(fields, { ip: req.ip || req.socket?.remoteAddress || "" }))
    .then((result) => {
      if (!json) {
        if (result.status === 200) {
          res.redirect(303, "/thank-you");
          return;
        }
        res.redirect(303, "/contact");
        return;
      }
      res.status(result.status).json(result.body);
    })
    .catch(() => {
      if (res.headersSent) return;
      if (!json) {
        res.redirect(303, "/contact");
        return;
      }
      res.status(400).json({ ok: false });
    });
});

function redirectClean(cleanPath: string) {
  return (req: Request, res: Response) => {
    const query = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
    res.redirect(301, cleanPath + query);
  };
}

staticSiteRouter.get("/tailwind.css", (_req: Request, res: Response) => {
  const body = load("tailwind.css");
  if (!body) return res.status(404).type("text").send("css missing");
  res.type("text/css").send(body);
});

staticSiteRouter.get("/robots.txt", (_req: Request, res: Response) => {
  const body = load("robots.txt");
  if (!body) return res.status(404).type("text").send("robots missing");
  res.type("text/plain").send(body);
});

// IndexNow key. Public by design. build.mjs must copy this filename too.
staticSiteRouter.get("/561e3578a4683d5290c4773ae1de5a76.txt", (_req: Request, res: Response) => {
  const body = load("561e3578a4683d5290c4773ae1de5a76.txt");
  if (!body) return res.status(404).type("text").send("indexnow key missing");
  res.type("text/plain").send(body.trim() + "\n");
});

staticSiteRouter.get("/", (_req: Request, res: Response) => {
  const html = load("index.html");
  if (!html) return res.status(404).type("text").send("index missing");
  res.type("html").send(html);
});

staticSiteRouter.get("/index.html", redirectClean("/"));

staticSiteRouter.get("/google166e848c42566a74.html", (_req: Request, res: Response) => {
  const html = load("google166e848c42566a74.html");
  if (!html) return res.status(404).type("text").send("gsc verify missing");
  res.type("html").send(html);
});

staticSiteRouter.get("/contact", (_req: Request, res: Response) => {
  const html = load("contact.html");
  if (!html) return res.status(404).type("text").send("contact missing");
  res.type("html").send(html);
});

staticSiteRouter.get("/contact.html", redirectClean("/contact"));

staticSiteRouter.get("/hot-tub-dealers", (_req: Request, res: Response) => {
  const html = load("hot-tub-dealers.html");
  if (!html) return res.status(404).type("text").send("hot-tub-dealers missing");
  res.type("html").send(html);
});
staticSiteRouter.get("/hot-tub-dealers.html", redirectClean("/hot-tub-dealers"));
staticSiteRouter.get("/coworking", (_req: Request, res: Response) => {
  const html = load("coworking.html");
  if (!html) return res.status(404).type("text").send("coworking missing");
  res.type("html").send(html);
});

staticSiteRouter.get("/coworking.html", redirectClean("/coworking"));

staticSiteRouter.get("/images/coworking/:file", (req: Request, res: Response) => {
  const raw = req.params.file;
  const file = Array.isArray(raw) ? raw[0] : raw;
  if (file !== "hero.webp" && file !== "lounge.webp") {
    return res.status(404).type("text").send("image missing");
  }
  const body = loadBuffer(`images/coworking/${file}`);
  if (!body) return res.status(404).type("text").send("image missing");
  res.type("image/webp").send(body);
});

// /grok sold a separate setup page. It now goes to the AI services hub in one hop.
staticSiteRouter.get("/grok", redirectClean("/ai-services"));
staticSiteRouter.get("/grok.html", redirectClean("/ai-services"));

// Official Grok Bot wordmark, served byte-identical. Allow-listed filename only.
staticSiteRouter.get("/images/grok/:file", (req: Request, res: Response) => {
  const raw = req.params.file;
  const file = Array.isArray(raw) ? raw[0] : raw;
  if (file !== "GrokBot-Wordmark-Wht.png") {
    return res.status(404).type("text").send("image missing");
  }
  const body = loadBuffer(`images/grok/${file}`);
  if (!body) return res.status(404).type("text").send("image missing");
  res.type("image/png").send(body);
});

staticSiteRouter.get("/privacy", (_req: Request, res: Response) => {
  const html = load("privacy.html");
  if (!html) return res.status(404).type("text").send("privacy missing");
  res.type("html").send(html);
});

staticSiteRouter.get("/privacy.html", redirectClean("/privacy"));

staticSiteRouter.get("/terms", (_req: Request, res: Response) => {
  const html = load("terms.html");
  if (!html) return res.status(404).type("text").send("terms missing");
  res.type("html").send(html);
});

staticSiteRouter.get("/terms.html", redirectClean("/terms"));

staticSiteRouter.get("/about", (_req: Request, res: Response) => {
  const html = load("about.html");
  if (!html) return res.status(404).type("text").send("about missing");
  res.type("html").send(html);
});

staticSiteRouter.get("/about.html", redirectClean("/about"));

staticSiteRouter.get("/ai-deployments", redirectClean("/ai-services/enterprise"));
staticSiteRouter.get("/ai-deployments.html", redirectClean("/ai-services/enterprise"));

const REBUILD_PAGES: Record<string, string> = {
  "/ai-services": "rebuild/ai-services.html",
  "/ai-services/ai-receptionist": "rebuild/ai-services/ai-receptionist.html",
  "/ai-services/workflow-automation": "rebuild/ai-services/workflow-automation.html",
  "/ai-services/website-builds": "rebuild/ai-services/website-builds.html",
  "/ai-services/enterprise": "rebuild/ai-services/enterprise.html",
  "/business-internet-quote": "rebuild/business-internet-quote.html",
  "/technology-advisor": "rebuild/technology-advisor.html",
  "/technology-advisor/business-internet": "rebuild/technology-advisor/business-internet.html",
  "/technology-advisor/business-phone": "rebuild/technology-advisor/business-phone.html",
  "/technology-advisor/cloud": "rebuild/technology-advisor/cloud.html",
  "/pricing": "rebuild/pricing.html",
  "/free-scoping-call": "rebuild/free-scoping-call.html",
  "/thank-you": "rebuild/thank-you.html",
  "/colorado": "rebuild/colorado.html",
  "/proof": "rebuild/proof.html",
  "/proof/colorado-hot-tub": "rebuild/proof/colorado-hot-tub.html",
  "/guides": "rebuild/guides.html",
};

for (const [route, file] of Object.entries(REBUILD_PAGES)) {
  staticSiteRouter.get(route, (_req: Request, res: Response) => {
    const html = load(file);
    if (!html) return res.status(404).type("text").send("page missing");
    res.type("html").send(html);
  });
  staticSiteRouter.get(`${route}.html`, redirectClean(route));
}

staticSiteRouter.get("/telecom", (_req: Request, res: Response) => {
  const html = load("telecom.html");
  if (!html) return res.status(404).type("text").send("telecom missing");
  res.type("html").send(applyQuoteLinks(html));
});

staticSiteRouter.get("/telecom.html", redirectClean("/telecom"));

// Buyer guides. Replit build.mjs must copy static-site/guides/*.html into
// dist/static-site/guides/ (the top-level HTML list does not include them).
export const GUIDE_SLUGS = [
  "rural-mountain-business-internet-colorado",
  "ucaas-vs-traditional-business-phone-line",
  "how-a-telecom-agent-gets-paid",
  "what-an-ai-deployment-looks-like",
] as const;

for (const slug of GUIDE_SLUGS) {
  staticSiteRouter.get(`/guides/${slug}`, (_req: Request, res: Response) => {
    const html = load(`guides/${slug}.html`);
    if (!html) return res.status(404).type("text").send("guide missing");
    res.type("html").send(html);
  });

  staticSiteRouter.get(`/guides/${slug}.html`, redirectClean(`/guides/${slug}`));
}

// The quote form is on /telecom (#quote). Old links keep their ?vendor= query.
staticSiteRouter.get("/telecom/quote", (req: Request, res: Response) => {
  res.redirect(301, quoteRedirectTarget(req.originalUrl));
});

staticSiteRouter.get("/openapi.json", (_req: Request, res: Response) => {
  if (!formAvailable()) {
    res.status(404).json({ ok: false, error: "disabled" });
    return;
  }
  const body = readTelecomAsset("openapi.json");
  if (!body) {
    res.status(404).json({ ok: false, error: "disabled" });
    return;
  }
  res.type("application/json").send(body);
});

function sendScript(res: Response, name: string) {
  const body = load(name);
  if (!body) return res.status(404).type("text").send("missing");
  res.setHeader("Content-Type", "text/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.send(body);
}

staticSiteRouter.get("/telecom-chat.js", (_req: Request, res: Response) => {
  sendScript(res, "telecom-chat.js");
});

staticSiteRouter.get("/lead.js", (_req: Request, res: Response) => {
  sendScript(res, "lead.js");
});

staticSiteRouter.get("/contact-rules.mjs", (_req: Request, res: Response) => {
  sendScript(res, "contact-rules.mjs");
});

staticSiteRouter.get("/telecom-visitor-copy.mjs", (_req: Request, res: Response) => {
  sendScript(res, "telecom-visitor-copy.mjs");
});

staticSiteRouter.get("/telecom-carrier-rules.mjs", (_req: Request, res: Response) => {
  sendScript(res, "telecom-carrier-rules.mjs");
});

staticSiteRouter.get("/llms.txt", (_req: Request, res: Response) => {
  const body = load("llms.txt");
  if (!body) return res.status(404).type("text").send("llms missing");
  res.type("text/plain; charset=utf-8").send(body);
});

staticSiteRouter.get("/llms-full.txt", (_req: Request, res: Response) => {
  const body = load("llms-full.txt");
  if (!body) return res.status(404).type("text").send("llms-full missing");
  res.type("text/plain; charset=utf-8").send(body);
});

staticSiteRouter.get("/agents.md", (_req: Request, res: Response) => {
  const body = load("agents.md");
  if (!body) return res.status(404).type("text").send("agents missing");
  res.type("text/markdown; charset=utf-8").send(body);
});

// Public vendor list. Replit build.mjs must also copy
// src/static-site/telecom/catalog.json to dist/static-site/telecom/catalog.json.
staticSiteRouter.get("/telecom/catalog.json", (_req: Request, res: Response) => {
  const body = load("telecom/catalog.json");
  if (!body) return res.status(404).type("text").send("catalog missing");
  res.type("application/json; charset=utf-8").send(body);
});

// Provider marks for /technology-advisor. Replit build.mjs must copy
// static-site/assets/logos/* into dist/static-site/assets/logos/.
staticSiteRouter.get("/assets/logos/:file", (req: Request, res: Response) => {
  const raw = req.params.file;
  const file = Array.isArray(raw) ? raw[0] : raw;
  if (!file || !/^[a-z0-9-]+\.(png|svg)$/.test(file)) return res.status(404).type("text").send("image missing");
  const body = loadBuffer(`assets/logos/${file}`);
  if (!body) return res.status(404).type("text").send("image missing");
  res.type(file.endsWith(".svg") ? "image/svg+xml" : "image/png").send(body);
});

// Logos. Replit build.mjs must copy static-site/images/telecom/*.webp and the
// PNG fallbacks into dist/static-site/images/telecom/ (the HTML list does not).
staticSiteRouter.get("/images/telecom/:file", (req: Request, res: Response) => {
  const raw = req.params.file;
  const file = Array.isArray(raw) ? raw[0] : raw;
  if (!file || !/^[a-z0-9-]+\.(png|webp)$/.test(file)) return res.status(404).type("text").send("image missing");
  const body = loadBuffer(`images/telecom/${file}`);
  if (!body) return res.status(404).type("text").send("image missing");
  res.type(file.endsWith(".webp") ? "image/webp" : "image/png").send(body);
});

// Binary. Replit build.mjs must also copy src/static-site/images/cht-before-after.webp
// to dist/static-site/images/cht-before-after.webp (the HTML copy glob does not).
staticSiteRouter.get("/images/peak-signal-logo.svg", (_req: Request, res: Response) => {
  const body = loadBuffer("images/peak-signal-logo.svg");
  if (!body) return res.status(404).type("text").send("logo missing");
  res.type("image/svg+xml").send(body);
});

staticSiteRouter.get("/images/cht-before-after.webp", (_req: Request, res: Response) => {
  const body = loadBuffer("images/cht-before-after.webp");
  if (!body) return res.status(404).type("text").send("image missing");
  res.type("image/webp").send(body);
});

staticSiteRouter.get("/images/hot-tub-dealers-hero.webp", (_req: Request, res: Response) => {
  const body = loadBuffer("images/hot-tub-dealers-hero.webp");
  if (!body) return res.status(404).type("text").send("image missing");
  res.type("image/webp").send(body);
});

staticSiteRouter.get("/images/hot-tub-dealers-hero.jpg", (_req: Request, res: Response) => {
  const body = loadBuffer("images/hot-tub-dealers-hero.jpg");
  if (!body) return res.status(404).type("text").send("image missing");
  res.type("image/jpeg").send(body);
});

export default staticSiteRouter;
