/**
 * Peak Signal SEO static landers (HTML-first).
 * Mount BEFORE SPA catch-all: app.use(seoLandersRouter)
 */
import { Router, type Request, type Response } from "express";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { installBrotliMitigation, rejectBrotliContentEncoding } from "../voice/brotli-guard";
import { wwwApexRedirect } from "../static-site/www-apex-redirect";

installBrotliMitigation(typeof __filename === "string" ? __filename : undefined);

const PAGES: Record<string, string> = {
  "/ai-websites-evergreen-co": "ai-websites-evergreen-co.html",
  "/ai-automation-evergreen-colorado": "ai-automation-evergreen-colorado.html",
  "/ai-agents-small-business-evergreen": "ai-agents-small-business-evergreen.html",
  "/ai-automation-idaho-springs-colorado": "ai-automation-idaho-springs-colorado.html",
  "/ai-automation-silverthorne-colorado": "ai-automation-silverthorne-colorado.html",
  "/ai-automation-glenwood-springs-colorado": "ai-automation-glenwood-springs-colorado.html",
  "/ai-automation-rifle-colorado": "ai-automation-rifle-colorado.html",
  "/ai-automation-grand-junction-colorado": "ai-automation-grand-junction-colorado.html",
  "/ai-automation-delta-colorado": "ai-automation-delta-colorado.html",
};

function load(name: string): string | null {
  const candidates = [
    join(__dirname, "landers", name),
    join(__dirname, "seo", "landers", name),
    join(process.cwd(), "src", "seo", "landers", name),
    join(process.cwd(), "dist", "seo", "landers", name),
    join(process.cwd(), "public", name),
  ];
  for (const p of candidates) {
    if (existsSync(p)) return readFileSync(p, "utf8");
  }
  return null;
}

function loadSitemap(): string | null {
  const candidates = [
    join(__dirname, "sitemap.xml"),
    join(__dirname, "seo", "sitemap.xml"),
    join(process.cwd(), "src", "seo", "sitemap.xml"),
    join(process.cwd(), "dist", "seo", "sitemap.xml"),
    join(process.cwd(), "public", "sitemap.xml"),
  ];
  for (const p of candidates) {
    if (existsSync(p)) return readFileSync(p, "utf8");
  }
  return null;
}

function loadRobots(): string | null {
  const candidates = [
    join(__dirname, "robots.txt"),
    join(__dirname, "seo", "robots.txt"),
    join(process.cwd(), "src", "seo", "robots.txt"),
    join(process.cwd(), "dist", "seo", "robots.txt"),
    join(process.cwd(), "public", "robots.txt"),
  ];
  for (const p of candidates) {
    if (existsSync(p)) return readFileSync(p, "utf8");
  }
  return null;
}

export const seoLandersRouter = Router();
seoLandersRouter.use(rejectBrotliContentEncoding);
seoLandersRouter.use(wwwApexRedirect);

for (const [route, file] of Object.entries(PAGES)) {
  seoLandersRouter.get(route, (_req: Request, res: Response) => {
    const html = load(file);
    if (!html) {
      res.status(404).type("text").send("Not found");
      return;
    }
    res.type("html").send(html);
  });
  seoLandersRouter.get(route + ".html", (req: Request, res: Response) => {
    const query = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
    res.redirect(301, route + query);
  });
}

seoLandersRouter.get("/sitemap.xml", (_req: Request, res: Response) => {
  const xml = loadSitemap();
  if (!xml) {
    res.status(404).type("text").send("Not found");
    return;
  }
  res.type("application/xml").send(xml);
});

seoLandersRouter.get("/robots.txt", (_req: Request, res: Response) => {
  const body = loadRobots();
  if (!body) {
    res.status(404).type("text").send("Not found");
    return;
  }
  res.type("text/plain").send(body);
});


seoLandersRouter.get("/google166e848c42566a74.html", (_req: Request, res: Response) => {
  const candidates = [
    join(__dirname, "google166e848c42566a74.html"),
    join(__dirname, "seo", "google166e848c42566a74.html"),
    join(process.cwd(), "src", "seo", "google166e848c42566a74.html"),
    join(process.cwd(), "src", "static-site", "google166e848c42566a74.html"),
    join(process.cwd(), "dist", "seo", "google166e848c42566a74.html"),
    join(process.cwd(), "dist", "static-site", "google166e848c42566a74.html"),
    join(process.cwd(), "public", "google166e848c42566a74.html"),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      res.type("html").send(readFileSync(p, "utf8"));
      return;
    }
  }
  res.status(404).type("text").send("Not found");
});

export default seoLandersRouter;
