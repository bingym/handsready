# Hands Ready

A browser-based developer toolbox built with React + TypeScript + Vite + Tailwind CSS.
All tools run entirely in the browser; the only server-side piece is a single time API route (`/api/time`) used by the Beijing Time tool. Routes are prerendered to static HTML and deployed to Cloudflare Workers Assets.

## Tools

Search by name, English alias or Chinese keyword such as `时间戳`, `正则` or `去重`. Press **⌘ K** or **Ctrl K** on any page, use the arrow keys to choose a tool and press Enter. Escape closes the picker. Star a tool to pin it to the home page. Only favorites and the last six tool paths are stored locally. Use Clear recent to remove the history.

See [TODO.md](TODO.md) for the release checklist.

| Category | Tool | Route | Description |
|----------|------|-------|-------------|
| Development | JSON Formatter | `/tool/json-format` | Format, validate, escape and unescape JSON without losing large integers |
| Development | JSON Diff | `/tool/json-diff` | Compare JSON structures and inspect changes by path |
| Development | JSON to Types | `/tool/json-types` | Generate TypeScript interfaces, Go structs and Java records |
| Development | JSONPath Tester | `/tool/json-path` | Query JSON by path and preview matching values in a table |
| Development | JSON ↔ YAML | `/tool/json-yaml` | Convert JSON and YAML configuration files in either direction |
| Development | CSV ↔ JSON | `/tool/csv-json` | Convert CSV, TSV and spreadsheet rows to or from JSON |
| Development | SQL Formatter | `/tool/sql-format` | Format SQL queries with dialect support |
| Development | Regex Tester | `/tool/regex-tester` | Test JavaScript patterns, inspect groups and preview replacements |
| Development | cURL to Code | `/tool/curl-converter` | Convert cURL to Fetch, Axios, Python, Go or Java without sending requests |
| Development | Log Viewer | `/tool/log-viewer` | Filter local logs by level, time, trace ID or regex and export matches |
| Development | Timestamp | `/tool/timestamp` | Convert timestamps and dates in batches across time zones |
| Development | Cron Parser | `/tool/cron-parser` | Explain cron schedules and preview runs by time zone |
| Development | UUID | `/tool/uuid` | Generate UUID v4 in various formats |
| Development | Snowflake ID Parser | `/tool/snowflake` | Decode timestamps, worker IDs and sequence bits with a custom epoch |
| Development | JWT Decoder | `/tool/jwt-decoder` | Inspect JWT headers, payloads and expiration times |
| Development | Byte Calculator | `/tool/byte-calc` | Convert between byte units (B/KB/MB/GB) |
| Development | Number Base Converter | `/tool/base-converter` | Convert integers between binary, octal, decimal, hex and bases 2–36 |
| Development | Byte Count | `/tool/byte-count` | Calculate string byte size in UTF-8/16/32 |
| Encoding & hashing | Base64 Encode/Decode | `/tool/base64` | Encode/decode text or files to Base64 |
| Encoding & hashing | URL Encode/Decode | `/tool/url-encode-decode` | Encode or decode components and edit URL query parameters |
| Encoding & hashing | Unicode/Chinese | `/tool/unicode-zh` | Convert between Unicode and Chinese |
| Encoding & hashing | MD5 | `/tool/md5` | Calculate MD5 checksums for files or hash text with optional HMAC |
| Encoding & hashing | SHA256 | `/tool/sha256` | Calculate SHA256 checksums for files or hash text with optional HMAC |
| Encoding & hashing | Random Password Generator | `/tool/random-chars` | Generate random passwords and strings |
| Encoding & hashing | Core Values Encoder | `/tool/core-values-encoder` | Encode/decode text with core socialist values |
| Text & documents | Markdown Preview | `/tool/markdown-preview` | Edit Markdown on the left, preview on the right |
| Text & documents | Text Diff | `/tool/text-diff` | Compare two texts and highlight differences |
| Text & documents | Text Utilities | `/tool/text-utilities` | Clean, sort and deduplicate lines or export SQL lists and JSON arrays |
| Text & documents | Data Masking | `/tool/data-masking` | Mask sensitive fields in JSON and text, then review before sharing |
| Text & documents | Word Count | `/tool/word-count` | Count words, chars, lines and paragraphs |
| Images | EXIF Info | `/tool/exif-info` | Inspect photo metadata and export a PNG without EXIF |
| Images | Image Compress | `/tool/image-compress` | Resize, convert and compress images in batches |
| Images | Color Converter | `/tool/color-converter` | Convert CSS colors and check text contrast against a background |
| Images | QR Code | `/tool/qrcode` | Generate PNG or SVG codes and scan images or a camera feed |
| Everyday | Beijing Time | `/tool/beijing-time` | Show the current Beijing time (UTC+8) with second and millisecond precision |
| Everyday | Date Calculator | `/tool/date-calculator` | Count days and weekdays or add and subtract calendar dates |
| Everyday | Noise Meter | `/tool/noise-meter` | Detect ambient noise level in decibels using microphone |
| Everyday | Fuel Cost Calculator | `/tool/fuel-cost-calc` | Calculate vehicle fuel/electricity cost per kilometer |
| Everyday | License Plate Simulator | `/tool/license-plate` | Generate simulated license plate numbers for testing and demo |

## Usage notes

- JSON to Types infers types from samples. It emits TypeScript interfaces, Go 1.18+ structs or Java 17 records. Java keys requiring renaming use Jackson annotations.
- JSONPath Tester uses RFC 9535 syntax. Numeric comparisons use JavaScript precision. Exported values preserve the original digits.
- cURL to Code converts common literal Bash-style arguments without running commands. Credential headers are masked by default. Check the URL and request body separately.
- Log Viewer reads local UTF-8 files or pasted text. Filters use dates and times as printed. The browser worker retains lines in memory to support pagination and surrounding context.
- Data Masking supports JSON and plain text. Review the editable result for missed content before sharing.
- Snowflake ID Parser includes Twitter and Discord layouts. Adjust the epoch and bit widths to match the source generator.

- JWT Decoder displays unverified claims and timestamps. It does not authenticate tokens.
- Cron Parser supports five fields or six with seconds first. It defaults to Asia/Shanghai and accepts IANA time zones.
- Regex Tester uses JavaScript syntax. Each run has a 1.5-second timeout and a 5,000-match limit.
- JSON Diff ignores object key order. With array order ignored, a changed array is reported at its own path.
- QR Code reads files, pasted screenshots and a camera feed on request. It exports PNG and SVG. Camera access requires HTTPS or localhost and stops after a scan or on leaving the tab.
- MD5 and SHA256 read local files in 1 MiB chunks.
- JSON ↔ YAML converts a single document. CSV ↔ JSON accepts pasted spreadsheets, keeps imported cells as strings and escapes possible formulas by default on export.
- Timestamp accepts signed seconds, milliseconds, microseconds and nanoseconds. Date input converts back to millisecond precision. Date Calculator counts weekdays without holiday adjustments.
- Color Converter uses sRGB and composites transparent backgrounds over white.
- Image Compress exports JPEG, PNG and WebP where supported. Quality and file size targets apply to JPEG and WebP. Batch ZIP downloads are generated locally. EXIF Info exports a single-frame PNG without the original metadata.

## Development

```bash
pnpm install
pnpm dev      # start dev server (listens on 0.0.0.0)
pnpm lint     # run eslint
pnpm test     # logic and registry tests on Node 22.13+
```

## Build & Deploy

```bash
pnpm build    # type-check, build client + SSR renderer, prerender routes into dist/
pnpm deploy   # build + deploy dist/ assets to Cloudflare Workers
```

Vite splits the client by tool route. The build emits a static HTML file per route under `dist/`, plus `sitemap.xml` and `robots.txt`. Cloudflare serves missing routes as 404s; client-side React renders the interactive tool interface. Both / and /tool serve the searchable toolbox; individual tool URLs remain under /tool/. The build also emits a custom 404 page.

`wrangler.jsonc` points `main` at `worker/index.ts`, so `wrangler deploy` bundles that Worker and uploads `dist/` as static assets. The Worker only answers `/api/time` (millisecond server timestamp) and forwards everything else to the asset binding. `vite.config.ts` no longer uses `@cloudflare/vite-plugin` — it force-splits the build output into `dist/client`, which conflicts with the prerender script; a small dev middleware serves `/api/time` during `pnpm dev` instead.

## Project Structure

```
src/
  App.tsx               # router + lazy-loaded routes
  main.tsx              # entry point
  ssr.tsx               # prerender routes and SEO metadata
  components/
    Layout/             # shared top navigation + responsive workspace
    ui/                 # Button, Input/Textarea, Card, ToolFields and FileDrop
    ConversionEditor.tsx # file, paste, copy and download controls
    JsonViewer.tsx
    PageSkeleton.tsx    # Suspense fallback for lazy pages
  pages/
    NotFound.tsx        # missing route
    tool/               # one .tsx per tool + ToolIndex.tsx
  data/
    toolData.ts         # grouped tool registry and search aliases
  lib/ / types/         # tool logic and shared types
  workers/              # browser workers for regex and file checksums
tests/                  # Node test suite
scripts/                # route prerendering
worker/
  index.ts              # tiny Worker: /api/time, everything else -> static assets
```

## Tech Stack

React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · React Router 7 · Sonner (toast) · Lucide icons · Cloudflare Workers
