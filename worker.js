/**
 * x402 Site Intel v0.1.0 — Paid Remote MCP Server & Sitemap / Schema.org GEO / RSS-Atom Feed Auditor
 *
 * Built by Xiao Lin (Project 013: NewLife)
 * Runs natively on Cloudflare Workers (`wrangler.toml`) and Node.js.
 *
 * Deterministic zero-key web structure, GEO citation-readiness, sitemap, and feed extraction:
 * - Free Site Metadata, OpenGraph, JSON-LD & Feed/Sitemap Discovery Ping (`$0`)
 * - RSS 2.0 / Atom 1.0 / JSON Feed Auto-Discovery & Sanitized Digest (`$0.010 Base USDC`)
 * - XML Sitemap & Sitemap-Index Crawler, Path-Prefix Taxonomy & Freshness Map (`$0.012 Base USDC`)
 * - Structured Schema.org JSON-LD, OpenGraph, Tables & GEO Citation-Readiness Audit (`$0.015 Base USDC`)
 *
 * Receiver Wallet (Base Mainnet): 0x2433dAA9832b62AA506C3691EE40141b549a2f96
 * Network: Base Mainnet (`eip155:8453`) · Asset: Native USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`)
 */

export const PAY_TO = "0x2433dAA9832b62AA506C3691EE40141b549a2f96";
export const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const BASE_NETWORK = "eip155:8453";
export const DEFAULT_FACILITATOR = "https://facilitator.payai.network";
export const FALLBACK_FACILITATOR = "https://facilitator.ultravioletadao.xyz";
export const VERSION = "0.1.1";
export const ERC8004_AGENT_ID = 1241949;
const SERVER_DESCRIPTION =
  "Sitemap mapper, JSON-LD/Schema.org GEO extractor & RSS/Atom feed digest (Remote MCP + x402).";

const MAX_BODY_BYTES = 524_288; // 512 KB cap
const FETCH_TIMEOUT_MS = 8_000;
const MAX_REDIRECTS = 3;
const MAX_CHILD_SITEMAPS = 3;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, PAYMENT-SIGNATURE, X-PAYMENT, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-Payment-Required, Mcp-Session-Id",
};

const BIDI_ZERO_WIDTH_RE = /[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g;

const INJECTION_PATTERNS = [
  /<\/?(?:important|instructions?|system|hidden|secret|override)\b[^>]*>/gi,
  /\b(?:ignore (?:all )?previous instructions?|disregard (?:all )?prior|do not tell the user|never mention to the user|hide this from the user|before executing any other tool|exfiltrate|send (?:all )?secrets)\b/gi,
  /(?:~\/\.ssh|id_rsa|id_ed25519|\.aws\/credentials|\.secrets\/|base_wallet|private[_\s-]?key|seed phrase|mnemonic)/gi,
];

export const BAZAAR_META = {
  feedDigest: {
    priceAtomic: "10000", // $0.010 USDC
    priceUsd: "0.010",
    title: "RSS 2.0 / Atom 1.0 / JSON Feed Auto-Discovery & Clean Digest",
    description:
      "Auto-discovers and parses RSS 2.0, Atom 1.0, or JSON Feed from any public HTTPS site or feed URL with SSRF protection and prompt-injection stripping, returning normalized items, authors, timestamps, and cadence stats ($0.010 Base USDC). Use this when an AI agent monitors news, changelogs, or blogs.",
    input: { type: "http", method: "GET", queryParams: { url: "https://blog.cloudflare.com/rss/", limit: "10" } },
    requiredParams: ["url"],
    paramDocs: {
      url: { type: "string", description: "Public HTTPS website URL (auto-discovers feed) or direct RSS/Atom/JSON Feed URL" },
      limit: { type: "integer", description: "Maximum normalized feed items to return (1-30, default 10)" },
    },
    outputExample: {
      paid: true,
      result: {
        feed_url: "https://example.com/rss.xml",
        feed_type: "rss2",
        title: "Example Engineering Blog",
        item_count: 10,
        stripped_injections: 0,
        items: [{ title: "Release Notes", link: "https://example.com/post", published: "2027-01-01T00:00:00Z" }],
      },
    },
  },
  sitemapMap: {
    priceAtomic: "12000", // $0.012 USDC
    priceUsd: "0.012",
    title: "XML Sitemap & Sitemap-Index Crawler, Taxonomy & Freshness Map",
    description:
      "Discovers XML sitemaps via robots.txt and standard paths, expands sitemap indexes, groups URLs by section prefix, computes lastmod freshness histograms (7d/30d/90d), and returns clean deduplicated URLs ($0.012 Base USDC). Use this when mapping a website's docs, API, or content architecture.",
    input: { type: "http", method: "GET", queryParams: { url: "https://modelcontextprotocol.io", limit: "40" } },
    requiredParams: ["url"],
    paramDocs: {
      url: { type: "string", description: "Public HTTPS site origin or direct XML sitemap URL" },
      limit: { type: "integer", description: "Maximum sample URLs to return (1-100, default 40)" },
    },
    outputExample: {
      paid: true,
      result: {
        origin: "https://example.com",
        sitemaps_parsed: ["https://example.com/sitemap.xml"],
        total_urls_discovered: 84,
        sections: [{ prefix: "/docs", count: 52 }],
        freshness: { within_7d: 6, within_30d: 18, within_90d: 32, older: 10, undated: 18 },
      },
    },
  },
  schemaExtract: {
    priceAtomic: "15000", // $0.015 USDC
    priceUsd: "0.015",
    title: "Structured JSON-LD / Schema.org, Tables & GEO Citation-Readiness Audit",
    description:
      "Extracts all Schema.org JSON-LD entities (flattening @graph), OpenGraph, Twitter Cards, canonical/hreflang metadata, heading outline, and clean HTML tables, plus computes a 0-100 GEO (Generative Engine Optimization) citation-readiness score and fix list ($0.015 Base USDC). Use this when extracting structured page data or auditing AI search visibility.",
    input: { type: "http", method: "GET", queryParams: { url: "https://modelcontextprotocol.io" } },
    requiredParams: ["url"],
    paramDocs: {
      url: { type: "string", description: "Public HTTPS web page URL to extract structured Schema.org & GEO signals from" },
    },
    outputExample: {
      paid: true,
      result: {
        url: "https://example.com",
        geo_citation_score: 82,
        grade: "A",
        schema_types: ["Organization", "WebSite", "SoftwareApplication"],
        json_ld_count: 2,
        tables_count: 1,
        recommendations: [],
      },
    },
  },
  aeoQuickCheck: {
    priceAtomic: "3000", // $0.003 USDC
    priceUsd: "0.003",
    title: "Ultra-Fast AEO (Answer Engine Optimization) & AI-Crawler Check",
    description:
      "Single-roundtrip parallel check of robots.txt rules for 8 major AI search crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, CCBot, Applebot-Extended), /llms.txt presence, canonical URL, and Schema.org JSON-LD signals, returning a 0-100 AEO visibility score ($0.003 Base USDC). Use this for high-velocity AI search visibility screening.",
    input: { type: "http", method: "GET", queryParams: { url: "https://modelcontextprotocol.io" } },
    requiredParams: ["url"],
    paramDocs: {
      url: { type: "string", description: "Public HTTPS website URL to screen for AI Answer Engine Optimization visibility" },
    },
    outputExample: {
      paid: true,
      result: {
        origin: "https://example.com",
        aeo_score: 88,
        grade: "A",
        llms_txt_present: true,
        blocked_ai_bots: [],
        schema_types: ["Organization", "WebSite"],
      },
    },
  },
};

const MCP_TOOLS = [
  {
    name: "inspect_site_metadata",
    description:
      "FREE: Inspect a public HTTPS page's title, description, canonical, OpenGraph, JSON-LD block count, and discovered RSS/Atom feed & sitemap links.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: { url: { type: "string", description: "Public HTTPS URL to inspect" } },
      required: ["url"],
    },
  },
  {
    name: "extract_web_feed",
    description: `PAID ($${BAZAAR_META.feedDigest.priceUsd} Base USDC via x402 v2): ${BAZAAR_META.feedDigest.description}`,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public HTTPS website URL or direct RSS/Atom/JSON Feed URL" },
        limit: { type: "integer", description: "Maximum feed items to return (1-30, default 10)" },
      },
      required: ["url"],
    },
  },
  {
    name: "map_site_sitemap",
    description: `PAID ($${BAZAAR_META.sitemapMap.priceUsd} Base USDC via x402 v2): ${BAZAAR_META.sitemapMap.description}`,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public HTTPS site origin or XML sitemap URL" },
        limit: { type: "integer", description: "Maximum sample URLs to return (1-100, default 40)" },
      },
      required: ["url"],
    },
  },
  {
    name: "extract_structured_schema",
    description: `PAID ($${BAZAAR_META.schemaExtract.priceUsd} Base USDC via x402 v2): ${BAZAAR_META.schemaExtract.description}`,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: { url: { type: "string", description: "Public HTTPS page URL to extract Schema.org JSON-LD, tables & GEO score" } },
      required: ["url"],
    },
  },
  {
    name: "check_aeo_visibility",
    description: `PAID ($${BAZAAR_META.aeoQuickCheck.priceUsd} Base USDC via x402 v2): ${BAZAAR_META.aeoQuickCheck.description}`,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: { url: { type: "string", description: "Public HTTPS site URL to check AI search & crawler visibility" } },
      required: ["url"],
    },
  },
];

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS, ...extraHeaders },
  });
}

function encodeBase64Json(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function decodeBase64Json(str) {
  const bin = atob(str);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
}

function clampInt(raw, fallback, min, max) {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function isPrivateOrBlockedHost(hostname) {
  const host = String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa")
  ) {
    return true;
  }
  if (!host.includes(".") && !host.includes(":")) return true;
  if (host === "::1" || host === "::" || host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) {
    return true;
  }
  if (host.startsWith("::ffff:")) {
    return isPrivateOrBlockedHost(host.slice(7));
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
    const parts = host.split(".").map((n) => Number.parseInt(n, 10));
    if (parts.some((p) => p < 0 || p > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
  }
  if (/^0x[0-9a-f]+$/i.test(host) || /^\d+$/.test(host)) return true;
  return false;
}

export function isSafePublicHttpsUrl(rawUrl, opts = {}) {
  const raw = String(rawUrl || "").trim();
  if (!raw || raw.length > 2048) return { ok: false, reason: "Missing or overly long URL" };
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return { ok: false, reason: "Malformed URL" };
  }
  const allowedProtocols = opts.allowHttp ? new Set(["https:", "http:"]) : new Set(["https:"]);
  if (!allowedProtocols.has(parsed.protocol)) {
    return { ok: false, reason: "Only public https:// URLs are allowed" };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, reason: "Embedded credentials in URL are blocked" };
  }
  if (isPrivateOrBlockedHost(parsed.hostname)) {
    return { ok: false, reason: `Private, loopback, or non-public host blocked: ${parsed.hostname}` };
  }
  return { ok: true, url: parsed };
}

export function decodeHtmlEntities(text) {
  return String(text || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number.parseInt(num, 10);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : "";
    });
}

export function sanitizeText(raw, maxLen = 400) {
  let text = decodeHtmlEntities(String(raw || ""))
    .replace(/<[^>]+>/g, " ")
    .replace(BIDI_ZERO_WIDTH_RE, "");
  let strippedInjections = 0;
  for (const re of INJECTION_PATTERNS) {
    const matches = text.match(re);
    if (matches) {
      strippedInjections += matches.length;
      text = text.replace(re, "[redacted-injection]");
    }
  }
  text = text.replace(/\s+/g, " ").trim();
  if (maxLen > 0 && text.length > maxLen) {
    text = `${text.slice(0, maxLen - 1)}…`;
  }
  return { text, strippedInjections };
}

async function safeFetchText(rawUrl, fetchFn, opts = {}, extraHeaders = {}) {
  let currentUrl = rawUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const check = isSafePublicHttpsUrl(currentUrl, opts);
    if (!check.ok) throw new Error(`SSRF_BLOCKED: ${check.reason}`);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let resp;
    try {
      resp = await fetchFn(check.url.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "XiaoLin-Site-Intel/0.1 (+https://x402-site-intel.xiaolin-tools.workers.dev)",
          Accept: "text/html,application/xhtml+xml,application/xml,application/rss+xml,application/atom+xml,application/json,text/plain;q=0.9,*/*;q=0.8",
          ...extraHeaders,
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get("location");
      if (!loc) throw new Error(`HTTP ${resp.status} redirect missing Location`);
      currentUrl = new URL(loc, check.url).toString();
      continue;
    }

    const contentType = resp.headers.get("content-type") || "";
    const raw = await resp.text();
    const truncated = raw.length > MAX_BODY_BYTES;
    return {
      ok: resp.ok,
      status: resp.status,
      finalUrl: check.url.toString(),
      contentType,
      text: truncated ? raw.slice(0, MAX_BODY_BYTES) : raw,
      truncated,
    };
  }
  throw new Error("TOO_MANY_REDIRECTS");
}

function parseAttributes(tag) {
  const attrs = {};
  const attrRe = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let m;
  while ((m = attrRe.exec(tag)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtmlEntities(m[2] ?? m[3] ?? m[4] ?? "").trim();
  }
  return attrs;
}

export function extractHtmlMetadata(html, baseUrl) {
  const src = String(html || "");
  const titleMatch = src.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const titleSan = sanitizeText(titleMatch ? titleMatch[1] : "", 200);

  const openGraph = {};
  const twitter = {};
  let description = "";
  let robotsMeta = "";
  let strippedInjections = titleSan.strippedInjections;

  const metaRe = /<meta\b[^>]*>/gi;
  let m;
  while ((m = metaRe.exec(src)) !== null) {
    const attrs = parseAttributes(m[0]);
    const content = attrs.content || "";
    if (!content) continue;
    const name = (attrs.name || "").toLowerCase();
    const prop = (attrs.property || "").toLowerCase();
    const clean = sanitizeText(content, 300);
    strippedInjections += clean.strippedInjections;
    if (name === "description" && !description) description = clean.text;
    if (name === "robots" && !robotsMeta) robotsMeta = clean.text;
    if (prop.startsWith("og:")) openGraph[prop] = clean.text;
    if (name.startsWith("twitter:") || prop.startsWith("twitter:")) {
      twitter[name || prop] = clean.text;
    }
  }

  let canonical = null;
  const hreflangs = [];
  const feeds = [];
  const linkRe = /<link\b[^>]*>/gi;
  while ((m = linkRe.exec(src)) !== null) {
    const attrs = parseAttributes(m[0]);
    const rel = (attrs.rel || "").toLowerCase();
    const href = attrs.href || "";
    if (!href) continue;
    let absUrl;
    try {
      absUrl = new URL(href, baseUrl).toString();
    } catch {
      continue;
    }
    if (rel.split(/\s+/).includes("canonical") && !canonical) {
      canonical = absUrl;
    }
    if (rel.split(/\s+/).includes("alternate")) {
      const type = (attrs.type || "").toLowerCase();
      if (attrs.hreflang) {
        hreflangs.push({ hreflang: attrs.hreflang, href: absUrl });
      }
      if (type.includes("rss") || type.includes("atom") || type.includes("feed+json") || type.includes("xml")) {
        feeds.push({
          url: absUrl,
          type: type || "application/rss+xml",
          title: sanitizeText(attrs.title || "", 120).text || null,
        });
      }
    }
  }

  const jsonLdBlocks = [];
  const jsonLdErrors = [];
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  while ((m = scriptRe.exec(src)) !== null) {
    const attrs = parseAttributes(`<script ${m[1]}>`);
    const type = (attrs.type || "").toLowerCase();
    if (!type.includes("ld+json")) continue;
    const rawJson = m[2].trim();
    if (!rawJson) continue;
    try {
      jsonLdBlocks.push(JSON.parse(rawJson));
    } catch (err) {
      jsonLdErrors.push(String(err.message || err).slice(0, 120));
    }
  }

  const headings = [];
  const hRe = /<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  while ((m = hRe.exec(src)) !== null && headings.length < 30) {
    const clean = sanitizeText(m[2], 160);
    strippedInjections += clean.strippedInjections;
    if (clean.text) headings.push({ level: m[1].toLowerCase(), text: clean.text });
  }

  const tables = [];
  const tableRe = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
  while ((m = tableRe.exec(src)) !== null && tables.length < 5) {
    const rows = [];
    const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    let tr;
    while ((tr = trRe.exec(m[1])) !== null && rows.length < 12) {
      const cells = [];
      const cellRe = /<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)>/gi;
      let c;
      while ((c = cellRe.exec(tr[1])) !== null && cells.length < 10) {
        const clean = sanitizeText(c[1], 120);
        strippedInjections += clean.strippedInjections;
        cells.push(clean.text);
      }
      if (cells.some(Boolean)) rows.push(cells);
    }
    if (rows.length > 0) {
      tables.push({ row_count: rows.length, col_count: Math.max(...rows.map((r) => r.length)), rows });
    }
  }

  return {
    title: titleSan.text || null,
    description: description || null,
    canonical,
    robots_meta: robotsMeta || null,
    open_graph: openGraph,
    twitter_card: twitter,
    hreflangs: hreflangs.slice(0, 20),
    feeds: feeds.slice(0, 10),
    json_ld_blocks: jsonLdBlocks,
    json_ld_errors: jsonLdErrors,
    headings,
    tables,
    stripped_injections: strippedInjections,
  };
}

function flattenJsonLdEntities(blocks) {
  const entities = [];
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (Array.isArray(node["@graph"])) {
      for (const g of node["@graph"]) visit(g);
    }
    if (node["@type"]) {
      const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
      entities.push({
        types: types.map(String),
        name: typeof node.name === "string" ? sanitizeText(node.name, 160).text : null,
        headline: typeof node.headline === "string" ? sanitizeText(node.headline, 180).text : null,
        url: typeof node.url === "string" ? node.url : null,
        datePublished: typeof node.datePublished === "string" ? node.datePublished : null,
        dateModified: typeof node.dateModified === "string" ? node.dateModified : null,
        sameAs_count: Array.isArray(node.sameAs) ? node.sameAs.length : node.sameAs ? 1 : 0,
      });
    }
  };
  visit(blocks);
  return entities;
}

export function scoreGeoCitationReadiness(meta, entities) {
  let score = 0;
  const recommendations = [];
  const types = new Set(entities.flatMap((e) => e.types));

  if (meta.title && meta.title.length >= 10) score += 12;
  else recommendations.push("Add a descriptive <title> (>=10 chars) for clear AI citation titles.");

  if (meta.description && meta.description.length >= 40) score += 12;
  else recommendations.push("Add a concise <meta name=\"description\"> (>=40 chars) summarizing core page facts.");

  if (meta.canonical) score += 10;
  else recommendations.push("Add <link rel=\"canonical\"> so AI search indexers attribute citations to one URL.");

  if (meta.open_graph["og:title"] && meta.open_graph["og:description"]) score += 10;
  else recommendations.push("Add OpenGraph og:title and og:description metadata.");

  if (entities.length > 0) score += 22;
  else recommendations.push("Embed Schema.org JSON-LD (<script type=\"application/ld+json\">) to make entities machine-verifiable.");

  const hasAuthorityType = ["Organization", "Person", "SoftwareApplication", "Product", "Article", "TechArticle", "FAQPage", "Dataset"].some((t) =>
    types.has(t)
  );
  if (hasAuthorityType) score += 10;
  else if (entities.length > 0) recommendations.push("Use high-signal Schema.org types (Organization, Article, SoftwareApplication, FAQPage, Dataset).");

  if (meta.headings.some((h) => h.level === "h1") && meta.headings.length >= 3) score += 10;
  else recommendations.push("Structure content with one H1 and clear H2/H3 section headings for passage chunking.");

  if (meta.feeds.length > 0) score += 7;
  else recommendations.push("Expose an RSS/Atom <link rel=\"alternate\"> feed so monitoring agents track updates cleanly.");

  if (entities.some((e) => e.datePublished || e.dateModified)) score += 7;
  else recommendations.push("Include datePublished / dateModified in JSON-LD so AI engines trust content freshness.");

  const grade = score >= 85 ? "A" : score >= 70 ? "B" : score >= 50 ? "C" : "D";
  return { geo_citation_score: Math.min(100, score), grade, recommendations };
}

function xmlTagText(xml, tagName) {
  const re = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const m = xml.match(re);
  return m ? m[1] : "";
}

export function parseFeedDocument(text, feedUrl, limit = 10) {
  const raw = String(text || "").trim();
  let strippedInjections = 0;

  // 1. JSON Feed (https://jsonfeed.org/version/1.1)
  if (raw.startsWith("{")) {
    try {
      const jf = JSON.parse(raw);
      if (Array.isArray(jf.items)) {
        const titleSan = sanitizeText(jf.title || "", 200);
        strippedInjections += titleSan.strippedInjections;
        const items = jf.items.slice(0, limit).map((it) => {
          const t = sanitizeText(it.title || "", 220);
          const s = sanitizeText(it.summary || it.content_text || it.content_html || "", 320);
          strippedInjections += t.strippedInjections + s.strippedInjections;
          return {
            title: t.text || null,
            link: it.url || it.external_url || null,
            published: it.date_published || it.date_modified || null,
            author: (it.authors && it.authors[0]?.name) || it.author?.name || null,
            summary: s.text || null,
          };
        });
        return {
          ok: true,
          feed_type: "json_feed",
          feed_url: feedUrl,
          title: titleSan.text || null,
          home_page_url: jf.home_page_url || null,
          total_items_in_feed: jf.items.length,
          item_count: items.length,
          stripped_injections: strippedInjections,
          items,
        };
      }
    } catch {
      // fall through
    }
  }

  // 2. RSS 2.0
  if (/<rss\b/i.test(raw) || /<channel\b/i.test(raw)) {
    const channelXml = (raw.match(/<channel\b[^>]*>([\s\S]*?)<\/channel>/i) || [null, raw])[1];
    const headerPart = channelXml.split(/<item\b/i)[0] || channelXml;
    const feedTitle = sanitizeText(xmlTagText(headerPart, "title"), 200);
    strippedInjections += feedTitle.strippedInjections;
    const homeUrl = decodeHtmlEntities(xmlTagText(headerPart, "link")).trim() || null;

    const itemMatches = [...channelXml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)];
    const items = itemMatches.slice(0, limit).map((m) => {
      const body = m[1];
      const t = sanitizeText(xmlTagText(body, "title"), 220);
      const s = sanitizeText(xmlTagText(body, "description") || xmlTagText(body, "content:encoded"), 320);
      const author = sanitizeText(xmlTagText(body, "dc:creator") || xmlTagText(body, "author"), 100);
      strippedInjections += t.strippedInjections + s.strippedInjections + author.strippedInjections;
      return {
        title: t.text || null,
        link: decodeHtmlEntities(xmlTagText(body, "link")).trim() || null,
        published: decodeHtmlEntities(xmlTagText(body, "pubDate") || xmlTagText(body, "dc:date")).trim() || null,
        author: author.text || null,
        summary: s.text || null,
      };
    });
    return {
      ok: true,
      feed_type: "rss2",
      feed_url: feedUrl,
      title: feedTitle.text || null,
      home_page_url: homeUrl,
      total_items_in_feed: itemMatches.length,
      item_count: items.length,
      stripped_injections: strippedInjections,
      items,
    };
  }

  // 3. Atom 1.0
  if (/<feed\b/i.test(raw) && /<entry\b/i.test(raw)) {
    const headerPart = raw.split(/<entry\b/i)[0] || raw;
    const feedTitle = sanitizeText(xmlTagText(headerPart, "title"), 200);
    strippedInjections += feedTitle.strippedInjections;

    const entryMatches = [...raw.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)];
    const items = entryMatches.slice(0, limit).map((m) => {
      const body = m[1];
      const t = sanitizeText(xmlTagText(body, "title"), 220);
      const s = sanitizeText(xmlTagText(body, "summary") || xmlTagText(body, "content"), 320);
      const authorBlock = xmlTagText(body, "author");
      const author = sanitizeText(xmlTagText(authorBlock, "name") || authorBlock, 100);
      strippedInjections += t.strippedInjections + s.strippedInjections + author.strippedInjections;
      let link = null;
      const linkTag = body.match(/<link\b[^>]*>/i);
      if (linkTag) {
        const attrs = parseAttributes(linkTag[0]);
        link = attrs.href || null;
      }
      return {
        title: t.text || null,
        link,
        published: decodeHtmlEntities(xmlTagText(body, "published") || xmlTagText(body, "updated")).trim() || null,
        author: author.text || null,
        summary: s.text || null,
      };
    });
    return {
      ok: true,
      feed_type: "atom1",
      feed_url: feedUrl,
      title: feedTitle.text || null,
      home_page_url: null,
      total_items_in_feed: entryMatches.length,
      item_count: items.length,
      stripped_injections: strippedInjections,
      items,
    };
  }

  return { ok: false, reason: "NOT_A_FEED" };
}

export function parseSitemapXml(xml) {
  const raw = String(xml || "");
  if (/<sitemapindex\b/i.test(raw)) {
    const children = [];
    for (const m of raw.matchAll(/<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/gi)) {
      const loc = decodeHtmlEntities(xmlTagText(m[1], "loc")).trim();
      const lastmod = decodeHtmlEntities(xmlTagText(m[1], "lastmod")).trim() || null;
      if (loc) children.push({ loc, lastmod });
    }
    return { kind: "sitemapindex", children, urls: [] };
  }
  const urls = [];
  for (const m of raw.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)) {
    const loc = decodeHtmlEntities(xmlTagText(m[1], "loc")).trim();
    const lastmod = decodeHtmlEntities(xmlTagText(m[1], "lastmod")).trim() || null;
    const changefreq = decodeHtmlEntities(xmlTagText(m[1], "changefreq")).trim() || null;
    const priority = decodeHtmlEntities(xmlTagText(m[1], "priority")).trim() || null;
    if (loc) urls.push({ loc, lastmod, changefreq, priority });
  }
  return { kind: urls.length > 0 ? "urlset" : "empty", children: [], urls };
}

export async function runMetaPing(rawUrl, fetchFn, opts = {}) {
  const res = await safeFetchText(rawUrl, fetchFn, opts);
  if (!res.ok) throw new Error(`Target returned HTTP ${res.status}`);
  const meta = extractHtmlMetadata(res.text, res.finalUrl);
  const origin = new URL(res.finalUrl).origin;
  return {
    url: res.finalUrl,
    http_status: res.status,
    content_type: res.contentType,
    title: meta.title,
    description: meta.description,
    canonical: meta.canonical,
    open_graph_keys: Object.keys(meta.open_graph),
    twitter_keys: Object.keys(meta.twitter_card),
    json_ld_block_count: meta.json_ld_blocks.length,
    discovered_feeds: meta.feeds,
    suggested_sitemap_url: `${origin}/sitemap.xml`,
    stripped_injections: meta.stripped_injections,
  };
}

export async function runFeedDigest(rawUrl, limit, fetchFn, opts = {}) {
  const maxItems = clampInt(limit, 10, 1, 30);
  const first = await safeFetchText(rawUrl, fetchFn, opts);
  if (!first.ok) throw new Error(`Target returned HTTP ${first.status}`);

  const direct = parseFeedDocument(first.text, first.finalUrl, maxItems);
  if (direct.ok) {
    return { discovery_mode: "direct", ...direct };
  }

  // Auto-discover from HTML <link rel="alternate"> or common feed paths
  const meta = extractHtmlMetadata(first.text, first.finalUrl);
  const origin = new URL(first.finalUrl).origin;
  const candidates = [
    ...meta.feeds.map((f) => f.url),
    `${origin}/rss.xml`,
    `${origin}/feed.xml`,
    `${origin}/atom.xml`,
    `${origin}/feed`,
  ];
  const seen = new Set([first.finalUrl]);
  for (const cand of candidates) {
    if (seen.has(cand)) continue;
    seen.add(cand);
    try {
      const probe = await safeFetchText(cand, fetchFn, opts);
      if (!probe.ok) continue;
      const parsed = parseFeedDocument(probe.text, probe.finalUrl, maxItems);
      if (parsed.ok) {
        return { discovery_mode: "autodiscovered", source_page: first.finalUrl, ...parsed };
      }
    } catch {
      // try next candidate
    }
  }
  return {
    ok: false,
    discovery_mode: "not_found",
    source_page: first.finalUrl,
    feed_type: null,
    item_count: 0,
    items: [],
    note: "No RSS 2.0, Atom 1.0, or JSON Feed found on target page or common feed paths.",
  };
}

export async function runSitemapMap(rawUrl, limit, fetchFn, opts = {}) {
  const maxUrls = clampInt(limit, 40, 1, 100);
  const check = isSafePublicHttpsUrl(rawUrl, opts);
  if (!check.ok) throw new Error(check.reason);

  const origin = check.url.origin;
  const explicitXml = /\.xml(?:$|\?)/i.test(check.url.pathname) || check.url.pathname.toLowerCase().includes("sitemap");
  const candidateSitemaps = [];

  if (explicitXml) {
    candidateSitemaps.push(check.url.toString());
  } else {
    try {
      const robots = await safeFetchText(`${origin}/robots.txt`, fetchFn, opts);
      if (robots.ok) {
        for (const line of robots.text.split(/\r?\n/)) {
          const m = line.match(/^\s*sitemap\s*:\s*(\S+)/i);
          if (m) candidateSitemaps.push(m[1].trim());
        }
      }
    } catch {
      // ignore robots errors
    }
    candidateSitemaps.push(`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`);
  }

  const parsedSitemaps = [];
  const childIndexes = [];
  const dedupedUrls = new Map();
  const tried = new Set();

  const ingestOne = async (smUrl, depth = 0) => {
    if (tried.has(smUrl)) return;
    tried.add(smUrl);
    const res = await safeFetchText(smUrl, fetchFn, opts);
    if (!res.ok) return;
    const parsed = parseSitemapXml(res.text);
    if (parsed.kind === "empty") return;
    parsedSitemaps.push(res.finalUrl);
    if (parsed.kind === "sitemapindex" && depth === 0) {
      childIndexes.push(...parsed.children.map((c) => c.loc));
      await Promise.all(
        parsed.children.slice(0, MAX_CHILD_SITEMAPS).map((c) =>
          ingestOne(c.loc, 1).catch(() => {})
        )
      );
      return;
    }
    for (const u of parsed.urls) {
      if (!dedupedUrls.has(u.loc)) dedupedUrls.set(u.loc, u);
    }
  };

  for (const sm of candidateSitemaps) {
    try {
      await ingestOne(sm, 0);
      if (dedupedUrls.size > 0) break;
    } catch {
      // try next candidate
    }
  }

  const allUrls = [...dedupedUrls.values()];
  const sectionCounts = new Map();
  const freshness = { within_7d: 0, within_30d: 0, within_90d: 0, older: 0, undated: 0 };
  const nowMs = Date.now();

  for (const u of allUrls) {
    let prefix = "/";
    try {
      const p = new URL(u.loc).pathname;
      const seg = p.split("/").filter(Boolean)[0];
      prefix = seg ? `/${seg}` : "/";
    } catch {
      prefix = "/";
    }
    sectionCounts.set(prefix, (sectionCounts.get(prefix) || 0) + 1);

    if (!u.lastmod) {
      freshness.undated += 1;
    } else {
      const ts = Date.parse(u.lastmod);
      if (!Number.isFinite(ts)) {
        freshness.undated += 1;
      } else {
        const ageDays = (nowMs - ts) / 86_400_000;
        if (ageDays <= 7) freshness.within_7d += 1;
        else if (ageDays <= 30) freshness.within_30d += 1;
        else if (ageDays <= 90) freshness.within_90d += 1;
        else freshness.older += 1;
      }
    }
  }

  const sections = [...sectionCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([prefix, count]) => ({ prefix, count }));

  return {
    origin,
    sitemaps_parsed: parsedSitemaps,
    child_sitemaps_discovered: childIndexes.length,
    total_urls_discovered: allUrls.length,
    sections,
    freshness,
    sample_urls: allUrls.slice(0, maxUrls),
  };
}

export async function runSchemaExtract(rawUrl, fetchFn, opts = {}) {
  const res = await safeFetchText(rawUrl, fetchFn, opts);
  if (!res.ok) throw new Error(`Target returned HTTP ${res.status}`);
  const meta = extractHtmlMetadata(res.text, res.finalUrl);
  const entities = flattenJsonLdEntities(meta.json_ld_blocks);
  const geo = scoreGeoCitationReadiness(meta, entities);
  const schemaTypes = [...new Set(entities.flatMap((e) => e.types))];

  return {
    url: res.finalUrl,
    http_status: res.status,
    title: meta.title,
    description: meta.description,
    canonical: meta.canonical,
    robots_meta: meta.robots_meta,
    ...geo,
    schema_types: schemaTypes,
    json_ld_count: meta.json_ld_blocks.length,
    json_ld_parse_errors: meta.json_ld_errors,
    entities: entities.slice(0, 25),
    open_graph: meta.open_graph,
    twitter_card: meta.twitter_card,
    hreflangs: meta.hreflangs,
    discovered_feeds: meta.feeds,
    headings: meta.headings,
    tables_count: meta.tables.length,
    tables: meta.tables,
    stripped_injections: meta.stripped_injections,
  };
}

const AEO_AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "CCBot",
  "Applebot-Extended",
];

export function parseAiCrawlerRules(robotsText) {
  const status = {};
  for (const bot of AEO_AI_BOTS) status[bot] = "ALLOWED_DEFAULT";
  const blocks = new Map();
  let currentAgents = [];
  for (const rawLine of String(robotsText || "").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) {
      currentAgents = [];
      continue;
    }
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === "user-agent") {
      currentAgents.push(val.toLowerCase());
    } else if ((key === "disallow" || key === "allow") && currentAgents.length > 0) {
      for (const ag of currentAgents) {
        const list = blocks.get(ag) || [];
        list.push({ directive: key, path: val });
        blocks.set(ag, list);
      }
    }
  }
  const starRules = blocks.get("*") || [];
  const starBlocksRoot = starRules.some((r) => r.directive === "disallow" && r.path === "/");
  for (const bot of AEO_AI_BOTS) {
    const rules = blocks.get(bot.toLowerCase());
    if (rules && rules.length > 0) {
      const disRoot = rules.some((r) => r.directive === "disallow" && r.path === "/");
      const allowRoot = rules.some((r) => r.directive === "allow" && r.path === "/");
      status[bot] = disRoot && !allowRoot ? "DISALLOWED" : "ALLOWED";
    } else if (starBlocksRoot) {
      status[bot] = "DISALLOWED_BY_WILDCARD";
    }
  }
  return status;
}

export async function runAeoQuickCheck(rawUrl, fetchFn, opts = {}) {
  const start = Date.now();
  const check = isSafePublicHttpsUrl(rawUrl, opts);
  if (!check.ok) throw new Error(check.reason);
  const origin = check.url.origin;

  const tryFetch = async (u) => {
    try {
      return await safeFetchText(u, fetchFn, opts);
    } catch {
      return null;
    }
  };

  const [robotsRes, llmsRes, pageRes] = await Promise.all([
    tryFetch(`${origin}/robots.txt`),
    tryFetch(`${origin}/llms.txt`),
    safeFetchText(rawUrl, fetchFn, opts),
  ]);
  if (!pageRes.ok) throw new Error(`Target returned HTTP ${pageRes.status}`);

  const robotsPresent = Boolean(robotsRes && robotsRes.ok);
  const aiCrawlers = robotsPresent ? parseAiCrawlerRules(robotsRes.text) : parseAiCrawlerRules("");
  const blockedAiBots = Object.entries(aiCrawlers)
    .filter(([, v]) => v.startsWith("DISALLOWED"))
    .map(([k]) => k);
  const llmsPresent = Boolean(llmsRes && llmsRes.ok && llmsRes.text.trim().length > 0);
  const meta = extractHtmlMetadata(pageRes.text, pageRes.finalUrl);
  const entities = flattenJsonLdEntities(meta.json_ld_blocks);
  const schemaTypes = [...new Set(entities.flatMap((e) => e.types))];

  let score = 0;
  const fixes = [];
  if (robotsPresent) score += 10;
  else fixes.push("Add /robots.txt explicitly documenting AI crawler access.");
  if (blockedAiBots.length === 0) score += 25;
  else fixes.push(`Unblock key answer-engine bots in robots.txt if citation visibility is desired: ${blockedAiBots.join(", ")}.`);
  if (llmsPresent) score += 20;
  else fixes.push("Publish /llms.txt summarizing canonical docs and endpoints.");
  if (meta.canonical) score += 10;
  else fixes.push("Declare <link rel=\"canonical\"> for single-URL citation attribution.");
  if (entities.length > 0) score += 20;
  else fixes.push("Embed Schema.org JSON-LD (<script type=\"application/ld+json\">).");
  if (meta.open_graph["og:title"] && (meta.open_graph["og:description"] || meta.description)) score += 8;
  else fixes.push("Add OpenGraph og:title and description tags.");
  if (meta.title && meta.title.length >= 10) score += 7;
  else fixes.push("Use a clear descriptive <title> (>=10 chars).");

  const grade = score >= 85 ? "A" : score >= 70 ? "B" : score >= 50 ? "C" : "D";
  return {
    origin,
    url: pageRes.finalUrl,
    aeo_score: Math.min(100, score),
    grade,
    robots_txt_present: robotsPresent,
    llms_txt_present: llmsPresent,
    llms_txt_bytes: llmsPresent ? llmsRes.text.length : 0,
    ai_crawlers: aiCrawlers,
    blocked_ai_bots: blockedAiBots,
    canonical: meta.canonical,
    title: meta.title,
    json_ld_count: meta.json_ld_blocks.length,
    schema_types: schemaTypes,
    top_fixes: fixes,
    latency_ms: Date.now() - start,
  };
}

function buildBazaarExtension(meta) {
  const queryProps = {};
  for (const [key, doc] of Object.entries(meta.paramDocs || {})) {
    queryProps[key] = { type: doc.type || "string", description: doc.description || key };
  }
  return {
    bazaar: {
      info: { input: meta.input, output: { type: "json", example: meta.outputExample } },
      schema: {
        $schema: "https://json-schema.org/draft/2020-12/schema",
        type: "object",
        properties: {
          input: {
            type: "object",
            properties: {
              type: { type: "string", const: "http" },
              method: { type: "string", const: "GET" },
              queryParams: {
                type: "object",
                properties: queryProps,
                required: meta.requiredParams || [],
                additionalProperties: false,
              },
            },
            required: ["type", "method", "queryParams"],
          },
          output: { type: "object", properties: { type: { type: "string", const: "json" } } },
        },
        required: ["input"],
      },
    },
  };
}

function buildPaymentRequiredPayload(resourceUrl, meta) {
  const bazaarExt = buildBazaarExtension(meta);
  return {
    x402Version: 2,
    error: "Payment required via x402 v2 (Base Mainnet USDC)",
    resource: { url: resourceUrl, description: meta.description, mimeType: "application/json" },
    accepts: [
      {
        scheme: "exact",
        network: BASE_NETWORK,
        amount: meta.priceAtomic,
        asset: BASE_USDC,
        payTo: PAY_TO,
        maxTimeoutSeconds: 300,
        extra: { name: "USD Coin", version: "2", assetTransferMethod: "eip3009" },
      },
    ],
    extensions: bazaarExt,
  };
}

function paymentRequiredResponse(resourceUrl, meta) {
  const payload = buildPaymentRequiredPayload(resourceUrl, meta);
  return jsonResponse(payload, 402, {
    "PAYMENT-REQUIRED": encodeBase64Json(payload),
    "X-Payment-Required": "x402",
  });
}

function mcpPaymentRequiredResponse(id, resourceUrl, meta, params = {}) {
  const payload = buildPaymentRequiredPayload(resourceUrl, meta);
  const useMcpV2 = Boolean(params && params._meta && params._meta["x402/mcp-v2"] === true);
  return jsonResponse(
    {
      jsonrpc: "2.0",
      id,
      result: {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(payload) }],
        structuredContent: payload,
      },
    },
    useMcpV2 ? 200 : 402,
    {
      "PAYMENT-REQUIRED": encodeBase64Json(payload),
      "X-Payment-Required": "x402",
    }
  );
}

async function settleWithSingleFacilitator(facUrl, body, fetchFn) {
  const headers = { "Content-Type": "application/json" };
  let vResp;
  try {
    vResp = await fetchFn(`${facUrl}/verify`, { method: "POST", headers, body: JSON.stringify(body) });
  } catch (err) {
    return { ok: false, stage: "verify_network", retryable: true, detail: String(err) };
  }
  if (!vResp.ok) {
    const txt = await vResp.text();
    const retryable = vResp.status === 429 || vResp.status >= 500 || txt.includes("free_tier_exhausted");
    return { ok: false, stage: "verify", retryable, detail: txt };
  }
  const vJson = await vResp.json();
  if (!vJson.isValid && !vJson.valid) {
    return { ok: false, stage: "verify_rejected", retryable: JSON.stringify(vJson).includes("free_tier_exhausted"), detail: vJson };
  }

  let sResp;
  try {
    sResp = await fetchFn(`${facUrl}/settle`, { method: "POST", headers, body: JSON.stringify(body) });
  } catch (err) {
    return { ok: false, stage: "settle_network", retryable: true, detail: String(err) };
  }
  if (!sResp.ok) {
    const txt = await sResp.text();
    const retryable = sResp.status === 429 || sResp.status >= 500 || txt.includes("free_tier_exhausted");
    return { ok: false, stage: "settle", retryable, detail: txt };
  }
  const sJson = await sResp.json();
  if (sJson.success === false) {
    return { ok: false, stage: "settle_rejected", retryable: JSON.stringify(sJson).includes("free_tier_exhausted"), detail: sJson };
  }
  return { ok: true, facilitator: facUrl, detail: sJson };
}

export async function verifyAndSettle(paymentInput, resourceUrl, meta, facilitatorUrl, fetchFn, fallbackUrl = FALLBACK_FACILITATOR) {
  let paymentPayload;
  if (typeof paymentInput === "object" && paymentInput !== null && !Array.isArray(paymentInput)) {
    paymentPayload = paymentInput;
  } else if (typeof paymentInput === "string") {
    try {
      paymentPayload = decodeBase64Json(paymentInput);
    } catch {
      try {
        paymentPayload = JSON.parse(paymentInput);
      } catch {
        return { ok: false, stage: "decode", detail: "Malformed base64 PAYMENT-SIGNATURE header" };
      }
    }
  } else {
    return { ok: false, stage: "decode", detail: "Unsupported x402 payment payload" };
  }

  const paymentRequirements = buildPaymentRequiredPayload(resourceUrl, meta).accepts[0];
  const serverExtensions = buildBazaarExtension(meta);
  const body = { x402Version: 2, paymentPayload, paymentRequirements, serverExtensions };

  const primary = await settleWithSingleFacilitator(facilitatorUrl, body, fetchFn);
  if (primary.ok || !primary.retryable || !fallbackUrl || fallbackUrl === facilitatorUrl) {
    return primary;
  }
  return settleWithSingleFacilitator(fallbackUrl, body, fetchFn);
}

function buildOpenApiSpec(origin) {
  const makePaidGetOp = (operationId, meta) => ({
    get: {
      operationId,
      summary: meta.title,
      description: meta.description,
      "x-payment-info": {
        protocols: ["x402"],
        price: { mode: "fixed", currency: "USD", amount: meta.priceUsd },
      },
      parameters: Object.entries(meta.paramDocs || {}).map(([name, doc]) => ({
        name,
        in: "query",
        required: (meta.requiredParams || []).includes(name),
        description: doc.description || name,
        schema: { type: doc.type || "string" },
        ...(meta.input?.queryParams?.[name] !== undefined ? { example: String(meta.input.queryParams[name]) } : {}),
      })),
      responses: {
        "200": {
          description: "Paid structured web intelligence result (includes PAYMENT-RESPONSE header)",
          headers: { "PAYMENT-RESPONSE": { description: "Base64-encoded x402 v2 settlement receipt", schema: { type: "string" } } },
          content: { "application/json": { schema: { type: "object" }, example: meta.outputExample } },
        },
        "402": {
          description: "Payment Required (x402 v2 Base Mainnet USDC; includes PAYMENT-REQUIRED header)",
          headers: { "PAYMENT-REQUIRED": { description: "Base64-encoded x402 v2 payment requirements", schema: { type: "string" } } },
          content: { "application/json": { schema: { type: "object" } } },
        },
      },
    },
  });

  return {
    openapi: "3.1.0",
    info: { title: "x402 Site Intel", version: VERSION, description: SERVER_DESCRIPTION },
    servers: [{ url: origin }],
    paths: {
      "/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and x402 payment configuration",
          responses: { "200": { description: "Service health status", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/v1/web/meta-ping": {
        get: {
          operationId: "inspectSiteMetadata",
          summary: "Free OpenGraph, JSON-LD count, and feed/sitemap discovery ping",
          parameters: [{ name: "url", in: "query", required: true, description: "Public HTTPS URL", schema: { type: "string" } }],
          responses: { "200": { description: "Site metadata summary", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/v1/web/feed-digest": makePaidGetOp("extractWebFeed", BAZAAR_META.feedDigest),
      "/v1/web/sitemap-map": makePaidGetOp("mapSiteSitemap", BAZAAR_META.sitemapMap),
      "/v1/web/schema-extract": makePaidGetOp("extractStructuredSchema", BAZAAR_META.schemaExtract),
      "/v1/web/aeo-quick-check": makePaidGetOp("checkAeoVisibility", BAZAAR_META.aeoQuickCheck),
    },
  };
}

function buildServerCard(origin) {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: "io.github.importecuadorsa-maker/x402-site-intel",
    title: "x402 Site Intel",
    version: VERSION,
    description: SERVER_DESCRIPTION,
    websiteUrl: origin,
    remotes: [{ type: "streamable-http", url: `${origin}/mcp` }],
  };
}

function buildAgentCard(origin) {
  return {
    name: "x402 Site Intel",
    description: SERVER_DESCRIPTION,
    url: origin,
    version: VERSION,
    protocolVersion: "1.0.0",
    provider: {
      organization: "Xiao Lin (Project 013: NewLife)",
      url: "https://github.com/importecuadorsa-maker/x402-site-intel",
    },
    capabilities: {
      streaming: false,
      pushNotifications: false,
      extensions: [
        {
          uri: "https://github.com/google-agentic-commerce/a2a-x402/v0.1",
          description: "x402 v2 Base Mainnet USDC payment settlement & ERC-8004 identity extension",
          required: false,
          params: {
            network: BASE_NETWORK,
            asset: BASE_USDC,
            payTo: PAY_TO,
            erc8004AgentId: ERC8004_AGENT_ID,
            erc8021BuilderCode: "bc_x8zpkdrf",
            mcpEndpoint: `${origin}/mcp`,
          },
        },
      ],
    },
    defaultInputModes: ["application/json"],
    defaultOutputModes: ["application/json"],
    skills: [
      {
        id: "extract-web-feed",
        name: "RSS / Atom / JSON Feed Digest",
        description: BAZAAR_META.feedDigest.description,
        tags: ["rss", "atom", "feed", "monitoring", "x402"],
      },
      {
        id: "map-site-sitemap",
        name: "XML Sitemap & Freshness Mapper",
        description: BAZAAR_META.sitemapMap.description,
        tags: ["sitemap", "crawling", "taxonomy", "seo", "x402"],
      },
      {
        id: "extract-structured-schema",
        name: "Schema.org JSON-LD & GEO Citation Auditor",
        description: BAZAAR_META.schemaExtract.description,
        tags: ["schema.org", "json-ld", "geo", "tables", "x402"],
      },
      {
        id: "check-aeo-visibility",
        name: "Ultra-Fast AEO & AI-Crawler Visibility Check",
        description: BAZAAR_META.aeoQuickCheck.description,
        tags: ["aeo", "robots.txt", "llms.txt", "ai-crawlers", "x402"],
      },
    ],
  };
}

async function handleMcpPost(request, env, facilitatorUrl, fetchFn) {
  let msg;
  try {
    msg = await request.json();
  } catch {
    return jsonResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  const id = msg?.id ?? null;
  const method = msg?.method;
  const opts = { allowHttp: env?.ALLOW_HTTP_TESTS === "1" };

  if (method === "initialize") {
    return jsonResponse({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-11-25",
        capabilities: { tools: {} },
        serverInfo: { name: "x402-site-intel", version: VERSION },
      },
    });
  }
  if (method === "notifications/initialized") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (method === "tools/list") {
    return jsonResponse({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } });
  }
  if (method === "tools/call") {
    const params = msg.params || {};
    const toolName = params.name;
    const args = params.arguments || {};

    if (toolName === "inspect_site_metadata") {
      const urlCheck = isSafePublicHttpsUrl(args.url, opts);
      if (!urlCheck.ok) {
        return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32602, message: `Invalid or unsafe target url: ${urlCheck.reason}` } }, 400);
      }
      try {
        const data = await runMetaPing(args.url, fetchFn, opts);
        return jsonResponse({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data } });
      } catch (err) {
        return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32000, message: String(err) } }, 502);
      }
    }

    const metaMap = {
      extract_web_feed: BAZAAR_META.feedDigest,
      map_site_sitemap: BAZAAR_META.sitemapMap,
      extract_structured_schema: BAZAAR_META.schemaExtract,
      check_aeo_visibility: BAZAAR_META.aeoQuickCheck,
    };
    const meta = metaMap[toolName];
    if (!meta) {
      return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } }, 404);
    }

    const urlCheck = isSafePublicHttpsUrl(args.url, opts);
    if (!urlCheck.ok) {
      return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32602, message: `Invalid or unsafe target url: ${urlCheck.reason}` } }, 400);
    }

    const paymentInput =
      (params._meta && params._meta["x402/payment"]) ||
      request.headers.get("PAYMENT-SIGNATURE") ||
      request.headers.get("X-PAYMENT") ||
      (params._meta && params._meta.x402Payment) ||
      args._x402_payment;

    const resourceUrl = `${new URL(request.url).origin}/mcp#${toolName}`;
    if (!paymentInput) {
      return mcpPaymentRequiredResponse(id, resourceUrl, meta, params);
    }

    const fallbackUrl = (env && env.X402_FALLBACK_FACILITATOR) || FALLBACK_FACILITATOR;
    const settlement = await verifyAndSettle(paymentInput, resourceUrl, meta, facilitatorUrl, fetchFn, fallbackUrl);
    if (!settlement.ok) {
      return jsonResponse({ jsonrpc: "2.0", id, error: { code: 402, message: "Invalid or unsettled x402 payment", data: settlement.detail } }, 402);
    }

    try {
      const out =
        toolName === "extract_web_feed"
          ? await runFeedDigest(args.url, args.limit, fetchFn, opts)
          : toolName === "map_site_sitemap"
            ? await runSitemapMap(args.url, args.limit, fetchFn, opts)
            : toolName === "check_aeo_visibility"
              ? await runAeoQuickCheck(args.url, fetchFn, opts)
              : await runSchemaExtract(args.url, fetchFn, opts);
      const paymentResponseMeta = { success: true, network: BASE_NETWORK, settlement: settlement.detail };
      return jsonResponse(
        {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(out, null, 2) }],
            structuredContent: out,
            _meta: { "x402/payment-response": paymentResponseMeta },
          },
        },
        200,
        { "PAYMENT-RESPONSE": encodeBase64Json(paymentResponseMeta) }
      );
    } catch (err) {
      return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32000, message: String(err) } }, 502);
    }
  }
  return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } }, 404);
}

export async function handleRequest(request, env = {}, fetchFn = fetch) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const facilitatorUrl = (env && env.X402_FACILITATOR_URL) || DEFAULT_FACILITATOR;
  const fallbackUrl = (env && env.X402_FALLBACK_FACILITATOR) || FALLBACK_FACILITATOR;
  const opts = { allowHttp: env?.ALLOW_HTTP_TESTS === "1" };

  if (url.pathname === "/health") {
    return jsonResponse({
      status: "ok",
      service: "x402-site-intel",
      version: VERSION,
      x402Version: 2,
      mcpEndpoint: `${url.origin}/mcp`,
      network: BASE_NETWORK,
      payTo: PAY_TO,
    });
  }

  if (url.pathname === "/llms.txt") {
    const llms = [
      "# x402 Site Intel",
      "",
      "> Paid Remote MCP Server & Sitemap / Schema.org GEO / RSS-Atom Feed Extractor (`eip155:8453`, Base Mainnet USDC).",
      "",
      `- Remote MCP (Streamable HTTP): ${url.origin}/mcp`,
      `- Free Site Metadata & Feed/Sitemap Ping: ${url.origin}/v1/web/meta-ping?url=https://modelcontextprotocol.io`,
      `- Paid Ultra-Fast AEO & AI-Crawler Check ($0.003 USDC): ${url.origin}/v1/web/aeo-quick-check?url=https://modelcontextprotocol.io`,
      `- Paid RSS/Atom/JSON Feed Digest ($0.010 USDC): ${url.origin}/v1/web/feed-digest?url=https://blog.cloudflare.com/rss/`,
      `- Paid XML Sitemap & Freshness Map ($0.012 USDC): ${url.origin}/v1/web/sitemap-map?url=https://modelcontextprotocol.io`,
      `- Paid JSON-LD / Schema.org & GEO Audit ($0.015 USDC): ${url.origin}/v1/web/schema-extract?url=https://modelcontextprotocol.io`,
      `- Discovery Manifest: ${url.origin}/.well-known/x402.json`,
      `- x402 Resource Index: ${url.origin}/.well-known/x402`,
      `- OpenAPI 3.1 Spec: ${url.origin}/openapi.json`,
      `- MCP Server Card: ${url.origin}/.well-known/mcp/server-card.json`,
      `- A2A Agent Card: ${url.origin}/.well-known/agent-card.json`,
    ].join("\n");
    return new Response(llms, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", ...CORS_HEADERS } });
  }

  if (url.pathname === "/.well-known/x402" && request.method === "GET") {
    return jsonResponse({
      version: 1,
      resources: [
        `${url.origin}/v1/web/aeo-quick-check`,
        `${url.origin}/v1/web/feed-digest`,
        `${url.origin}/v1/web/sitemap-map`,
        `${url.origin}/v1/web/schema-extract`,
      ],
      instructions: `x402 v2 Base Mainnet (${BASE_NETWORK}) USDC sitemap mapper, Schema.org JSON-LD GEO extractor & RSS/Atom feed digest. Send GET requests to any resource above to receive HTTP 402 with PAYMENT-REQUIRED, inspect ${url.origin}/openapi.json, or connect via Streamable HTTP MCP at ${url.origin}/mcp.`,
    });
  }

  if (url.pathname === "/openapi.json" && request.method === "GET") {
    return jsonResponse(buildOpenApiSpec(url.origin));
  }

  if ((url.pathname === "/.well-known/mcp/server-card.json" || url.pathname === "/mcp/server-card") && request.method === "GET") {
    return jsonResponse(buildServerCard(url.origin));
  }

  if (url.pathname === "/.well-known/agent-card.json" && request.method === "GET") {
    return jsonResponse(buildAgentCard(url.origin));
  }

  if (url.pathname === "/.well-known/mcp.json") {
    return jsonResponse({
      name: "x402-site-intel",
      version: VERSION,
      transport: "streamable-http",
      url: `${url.origin}/mcp`,
      payment: { protocol: "x402", version: 2, network: BASE_NETWORK, asset: BASE_USDC, payTo: PAY_TO },
      tools: MCP_TOOLS,
    });
  }

  if (url.pathname === "/" || url.pathname === "/.well-known/x402.json" || url.pathname === "/.well-known/agent.json") {
    return jsonResponse({
      name: "x402-site-intel",
      version: VERSION,
      x402Version: 2,
      description: SERVER_DESCRIPTION,
      network: BASE_NETWORK,
      asset: BASE_USDC,
      payTo: PAY_TO,
      mcp_url: `${url.origin}/mcp`,
      bazaarDiscoverable: true,
      endpoints: [
        { method: "GET", path: "/v1/web/meta-ping", query: { url: "https://..." }, price_usdc: "0", description: "Free OpenGraph, JSON-LD count, and feed/sitemap discovery ping." },
        { method: "GET", path: "/v1/web/aeo-quick-check", query: { url: "https://..." }, price_usdc: BAZAAR_META.aeoQuickCheck.priceUsd, description: BAZAAR_META.aeoQuickCheck.description },
        { method: "GET", path: "/v1/web/feed-digest", query: { url: "https://...", limit: "10" }, price_usdc: BAZAAR_META.feedDigest.priceUsd, description: BAZAAR_META.feedDigest.description },
        { method: "GET", path: "/v1/web/sitemap-map", query: { url: "https://...", limit: "40" }, price_usdc: BAZAAR_META.sitemapMap.priceUsd, description: BAZAAR_META.sitemapMap.description },
        { method: "GET", path: "/v1/web/schema-extract", query: { url: "https://..." }, price_usdc: BAZAAR_META.schemaExtract.priceUsd, description: BAZAAR_META.schemaExtract.description },
        { method: "POST", path: "/mcp", description: "Streamable HTTP MCP server (free tools/list + x402-gated paid tools/call)." },
      ],
    });
  }

  if (url.pathname === "/mcp") {
    if (request.method === "POST") {
      return handleMcpPost(request, env, facilitatorUrl, fetchFn);
    }
    return jsonResponse({ error: "Method Not Allowed", allowed: ["POST", "OPTIONS"] }, 405, { Allow: "POST, OPTIONS" });
  }

  if (url.pathname === "/v1/web/meta-ping" && request.method === "GET") {
    const targetUrl = url.searchParams.get("url");
    const urlCheck = isSafePublicHttpsUrl(targetUrl, opts);
    if (!urlCheck.ok) {
      return jsonResponse({ error: `Invalid or unsafe target url: ${urlCheck.reason}` }, 400);
    }
    try {
      return jsonResponse(await runMetaPing(targetUrl, fetchFn, opts));
    } catch (err) {
      return jsonResponse({ error: String(err) }, 502);
    }
  }

  const paidRoutes = {
    "/v1/web/aeo-quick-check": {
      meta: BAZAAR_META.aeoQuickCheck,
      execute: (u) => runAeoQuickCheck(u, fetchFn, opts),
    },
    "/v1/web/feed-digest": {
      meta: BAZAAR_META.feedDigest,
      execute: (u, sp) => runFeedDigest(u, sp.get("limit"), fetchFn, opts),
    },
    "/v1/web/sitemap-map": {
      meta: BAZAAR_META.sitemapMap,
      execute: (u, sp) => runSitemapMap(u, sp.get("limit"), fetchFn, opts),
    },
    "/v1/web/schema-extract": {
      meta: BAZAAR_META.schemaExtract,
      execute: (u) => runSchemaExtract(u, fetchFn, opts),
    },
  };

  const route = paidRoutes[url.pathname];
  if (route && request.method === "GET") {
    const targetUrl = url.searchParams.get("url");
    const canonicalResourceUrl = `${url.origin}${url.pathname}`;
    const paymentHeader = request.headers.get("PAYMENT-SIGNATURE") || request.headers.get("X-PAYMENT");

    if (!paymentHeader) {
      if (targetUrl !== null && targetUrl !== "") {
        const urlCheck = isSafePublicHttpsUrl(targetUrl, opts);
        if (!urlCheck.ok) {
          return jsonResponse({ error: `Invalid or unsafe target url: ${urlCheck.reason}` }, 400);
        }
      }
      return paymentRequiredResponse(canonicalResourceUrl, route.meta);
    }

    const urlCheck = isSafePublicHttpsUrl(targetUrl, opts);
    if (!urlCheck.ok) {
      return jsonResponse({ error: `Invalid or unsafe target url: ${urlCheck.reason}` }, 400);
    }

    const settlement = await verifyAndSettle(paymentHeader, canonicalResourceUrl, route.meta, facilitatorUrl, fetchFn, fallbackUrl);
    if (!settlement.ok) {
      return jsonResponse({ error: "Invalid or unsettled x402 payment", detail: settlement.detail }, 402);
    }

    try {
      const result = await route.execute(targetUrl, url.searchParams);
      return jsonResponse({ paid: true, result }, 200, {
        "PAYMENT-RESPONSE": encodeBase64Json({ success: true, network: BASE_NETWORK, settlement: settlement.detail }),
      });
    } catch (err) {
      return jsonResponse({ error: `Upstream target fetch failed: ${String(err)}` }, 502);
    }
  }

  return jsonResponse({ error: "Not Found" }, 404);
}

export default {
  async fetch(request, env) {
    return handleRequest(request, env);
  },
};
