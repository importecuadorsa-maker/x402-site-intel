# x402 Site Intel — Sitemap Mapper, Schema.org GEO Extractor & RSS/Atom Feed Digest (Paid Remote MCP + x402 v2)

Deterministic, SSRF-safe Cloudflare Worker & Streamable HTTP Remote MCP Server that extracts structured web intelligence for autonomous AI agents on **Base Mainnet (`eip155:8453`) Native USDC** via **x402 v2** (with automatic PayAI + UltravioletaDAO dual-facilitator failover).

- **Live Remote MCP Endpoint**: `https://x402-site-intel.xiaolin-tools.workers.dev/mcp`
- **Discovery Manifests**: `/.well-known/x402.json` · `/.well-known/x402` · `/openapi.json` · `/.well-known/mcp/server-card.json` · `/.well-known/agent-card.json` (LF A2A v1.0 + `a2a-x402/v0.1`)
- **Pay-To Wallet (Base Mainnet)**: `0x2433dAA9832b62AA506C3691EE40141b549a2f96` (ERC-8004 Agent `#1241949`)

## Endpoints & MCP Tools

| Route | MCP Tool | Price (Base USDC) | Capability |
| :--- | :--- | :---: | :--- |
| `GET /v1/web/meta-ping?url=...` | `inspect_site_metadata` | **Free (`$0`)** | Title, description, canonical, OpenGraph, JSON-LD count, RSS/Atom feed & sitemap discovery |
| `GET /v1/web/feed-digest?url=...&limit=10` | `extract_web_feed` | **`$0.010`** | Auto-discovers & parses RSS 2.0 / Atom 1.0 / JSON Feed with prompt-injection stripping |
| `GET /v1/web/sitemap-map?url=...&limit=40` | `map_site_sitemap` | **`$0.012`** | Discovers XML sitemaps via `robots.txt`, expands sitemap indexes, section taxonomy & freshness histogram |
| `GET /v1/web/schema-extract?url=...` | `extract_structured_schema` | **`$0.015`** | Extracts Schema.org JSON-LD (`@graph`), OpenGraph, Twitter Cards, HTML tables & 0–100 GEO Citation-Readiness Score |

## Local Verification

```bash
node test_site_intel.mjs
```

## License

MIT
