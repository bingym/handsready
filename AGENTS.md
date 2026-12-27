# AGENTS.md

> **Keep this file updated.** Whenever you add/remove/rename a tool,
> change routing, the build/deploy flow, or the project structure/conventions,
> update this file (and the tool tables in `README.md`) in the same change.
> Treat a stale `AGENTS.md` as a bug.

## Project Overview

Hands Ready is a browser-based developer toolbox. React 19 + TypeScript + Vite 7 +
Tailwind CSS 4, client-side interactive tools with build-time route prerendering,
deployed to Cloudflare Workers as static Assets (`wrangler.jsonc` uses 404 handling).
Package manager: **pnpm**.

The only server-side code is `worker/index.ts`: it answers `GET /api/time` with a
millisecond timestamp and forwards every other request to the `ASSETS` binding.
`wrangler deploy` bundles it; Vite builds only the static site (a dev middleware in
`vite.config.ts` fakes `/api/time` for `pnpm dev`).

## Commands

```bash
pnpm install
pnpm dev      # dev server, host 0.0.0.0
pnpm lint     # eslint
pnpm test     # Node 22.13+ built-in test runner with TypeScript stripping
pnpm build    # tsc -b && Vite client/SSR builds + route prerender -> dist/
pnpm deploy   # build + wrangler deploy
```

Always verify with `pnpm run build` after changing code.

## Project Structure

```
src/
  App.tsx               # all routes, all pages lazy-loaded via Suspense + PageSkeleton
  ssr.tsx               # build-time route renderer and per-route SEO metadata
  components/Layout/    # AppLayout with tool heading, QuickSearch dialog and main Outlet
  components/ui/        # Button, Input/Textarea, Card, ToolFields and FileDrop
  components/ToolIcon.tsx # shared icons and category colors for cards and tool pages
  components/           # ConversionEditor, HashTool, FileChecksum, QrCamera, QrReader and JsonViewer
  pages/tool/           # one .tsx per tool + ToolIndex.tsx (search + category filters)
  pages/NotFound.tsx    # missing route, including static 404.html
  data/toolData.ts      # group slugs, tool metadata and bilingual search aliases
  lib/                  # pure tool logic and toast.ts (Sonner)
  workers/              # browser workers for regex, checksums, JSONPath, logs and masking
  types/                # registry types and browser subpath declarations
worker/
  index.ts              # /api/time only, all other paths forwarded to static assets
scripts/
  prerender.mjs         # route HTML, sitemap.xml and robots.txt
tests/
  tools.test.mjs        # tool logic and route coverage
  converters.test.mjs   # format conversions, dates, colors, image sizing
  developer.test.mjs    # code generators, query, logs, masking, IDs, navigation
TODO.md                 # release checklist and backlog
```

Path alias: `@` -> `src/` (see `vite.config.ts`).

## Adding a New Tool (all steps required)

1. Create `src/pages/tool/<Name>.tsx` exporting a named component
   (e.g. `export const FooBar = () => {...}`), reusing `@/components/ui/*` and `@/lib/toast`.
2. Register lazy import + `<Route path="tool/<slug>" ...>` in `src/App.tsx` and the corresponding eager route in `src/ssr.tsx`
   (Vite keeps page imports split by route and groups selected shared dependencies in `vite.config.ts`).
3. Add `{ Name, Path, Description, Keywords }` to the right group in `src/data/toolData.ts` and a Lucide icon in `src/components/ToolIcon.tsx`
   (include Chinese search terms and English aliases. Name and description also drive the page header and SEO).
4. Update the Tools table in `README.md` and any relevant section of this file.
5. Run `pnpm test`, `pnpm lint` and `pnpm run build`.

## Navigation and responsive layout

- Each tool belongs to one group in `toolData.ts`. Keep the group's `Slug` stable. Both `/` and `/tool` accept `?category=<slug>`. Unknown slugs show all tools. Preserve existing tool paths for bookmarks, favorites and recents.
- Choose the group by task. Use JSON & Data for structured formats and SQL, Web & API for HTTP and logs, Text & Documents for text operations, Encoding & Hashing for codecs and checksums, Date & Time for clocks and scheduling, IDs & Numbers for identifiers and units, Images & Color for visual tools, and Everyday for the remaining utilities.
- AppLayout renders the tool icon, category link, h1 and description from the registry. Start tool pages with their controls. Keep tool-specific instructions, warnings and review steps visible where needed.
- Use `ui/ToolFields.tsx` for Modes, EditorInput, Output, CopyButton, ErrorText and PanelHeader. EditorPair stacks input and result on narrow screens and provides a jump button in EditorInput. MobileOptions collapses secondary controls on phones and keeps them mounted. Use ConversionEditor for file-backed text conversions.
- Check narrow widths from 320px, including long results. Allow wrapping in action rows and keep horizontal overflow within tables or code panes. Associate labels with controls and retain touch targets and focus indicators.

## Tool notes

- JSON to Types and cURL to Code generate source text locally. Never execute pasted commands or send requests.
- JSONPath Tester runs RFC 9535 queries in a timed worker. Resolve result paths against lossless JSON for export.
- Log Viewer reads UTF-8 streams and pages through matches in a worker. Data Masking requires a fresh review after edits.
- Snowflake ID Parser uses BigInt with configurable timestamp, datacenter, worker and sequence widths.
- ToolIndex and QuickSearch share search and navigation state via `lib/toolNavigation.ts`. Only store registered favorite and recent tool paths. Keep pasted data and file contents out of storage.

- JWT Decoder only inspects unverified claims. Keep tokens, file contents and pasted data local.
- JSON Formatter and JSON Diff use `lossless-json`. Preserve exact numeric literals on export.
- Number Base Converter uses BigInt. Text Utilities preserves string identifiers.
- Cron Parser uses five fields or six with seconds first. Import the browser-safe parser subpath to avoid Node file APIs.
- Regex Tester runs in a disposable worker with a timeout. MD5 and SHA256 share a file worker that reads 1 MiB at a time.
- URL parsing lives in URL Encode/Decode. QR Code supports PNG and SVG export. Load jsQR on demand for files or camera frames and stop camera tracks when scanning ends.
- JSON ↔ YAML and CSV ↔ JSON share ConversionEditor. Preserve numeric precision and keep spreadsheet cells as text on import.
- Date Calculator counts calendar days in UTC. Timestamp uses Luxon zones and BigInt for submillisecond inputs. Avoid machine-local time in prerendered HTML.
- Color Converter composites foreground and background over white before contrast checks.
- Image Compress processes batches sequentially and loads fflate only for ZIP export. EXIF Info shares the canvas encoder to export a full-size PNG without the original metadata.

## Conventions

- Tools are self-contained pages: local `useState`, real-time `useMemo` computation,
  no backend calls.
- File upload pattern: hidden `<input type="file">` + drag & drop overlay
  (see `Base64.tsx`, `MarkdownPreview.tsx`); reset input value after handling.
- Notify via `toast.success/error` from `@/lib/toast`, not `alert`.
- Time-dependent pages (e.g. `BeijingTime.tsx`): prerendering bakes the build machine's
  clock into the HTML, so render a placeholder (`--:--:--`) and only compute the current
  time inside `useEffect`. Never call `Date.now()`/`performance` during render.
- Icons from `lucide-react`. Markdown rendering via `react-markdown` + `remark-gfm`.
- Follow the neutral slate/white palette, `space-y-4 sm:space-y-5` page spacing and responsive `grid lg:grid-cols-2` layouts.
- Do not commit secrets; do not force-push; only commit when explicitly asked.
