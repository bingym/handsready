import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  History,
  AudioLines,
  Binary,
  Braces,
  Calculator,
  CarFront,
  CaseSensitive,
  Clock3,
  Code2,
  Database,
  Diff,
  FileImage,
  FileText,
  Fingerprint,
  Gauge,
  Hash,
  ImageDown,
  KeyRound,
  Link2,
  QrCode,
  Search,
  ShieldCheck,
  Timer,
  Type,
  X,
  KeySquare,
  ListFilter,
  Regex,
  CalendarClock,
  GitCompare,
  FileCode2,
  Table2,
  Palette,
  CalendarDays,
  FileType,
  ListTree,
  Terminal,
  Logs,
  ShieldEllipsis,
  Snowflake,
  type LucideIcon,
} from 'lucide-react';
import { clearRecent, favorite, matchesTool, toolsFor, useToolNavigation } from '@/lib/toolNavigation';
import { toolData } from '@/data/toolData';

const ALL = 'All tools';
const categories = [ALL, ...toolData.map((group) => group.Name)];
const total = toolData.reduce((sum, group) => sum + group.Data.length, 0);
const icons: Record<string, LucideIcon> = {
  'json-yaml': FileCode2,
  'csv-json': Table2,
  'color-converter': Palette,
  'date-calculator': CalendarDays,
  'json-types': FileType,
  'json-path': ListTree,
  'curl-converter': Terminal,
  'log-viewer': Logs,
  'data-masking': ShieldEllipsis,
  snowflake: Snowflake,
  'jwt-decoder': KeySquare,
  'base-converter': Binary,
  'text-utilities': ListFilter,
  'regex-tester': Regex,
  'cron-parser': CalendarClock,
  'json-diff': GitCompare,
  'json-format': Braces,
  'sql-format': Database,
  timestamp: Timer,
  uuid: Fingerprint,
  'byte-calc': Calculator,
  'byte-count': Binary,
  base64: Code2,
  'url-encode-decode': Link2,
  'unicode-zh': Type,
  md5: Hash,
  sha256: ShieldCheck,
  'random-chars': KeyRound,
  'core-values-encoder': CaseSensitive,
  'markdown-preview': FileText,
  'text-diff': Diff,
  'word-count': Type,
  'exif-info': FileImage,
  'image-compress': ImageDown,
  qrcode: QrCode,
  'beijing-time': Clock3,
  'noise-meter': AudioLines,
  'fuel-cost-calc': Gauge,
  'license-plate': CarFront,
};

export const ToolIndex = () => {
  const { favorites, recent } = useToolNavigation();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(ALL);

  const filtered = useMemo(() => {
    const match = matchesTool(search);
    return toolData
      .filter((group) => category === ALL || group.Name === category)
      .map((group) => ({ ...group, Data: group.Data.filter(match) }))
      .filter((group) => group.Data.length > 0);
  }, [search, category]);

  const count = filtered.reduce((sum, group) => sum + group.Data.length, 0);
  const isFiltered = search.trim() !== '' || category !== ALL;
  const clearFilters = () => {
    setSearch('');
    setCategory(ALL);
  };

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.04em] text-slate-900">Tools</h1>
          <p className="mt-1.5 text-sm text-slate-500">{total} browser-based utilities for everyday work.</p>
        </div>
        <div className="relative w-full sm:max-w-[340px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search tools"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tools..."
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
      <div
        className="mb-6 flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-3"
        aria-label="Filter by category"
      >
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
              category === item
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            {item}
          </button>
        ))}
        {isFiltered && (
          <span className="ml-auto text-xs text-slate-500" role="status">
            {count} of {total} tools
          </span>
        )}
      </div>
      {!isFiltered && (favorites.length > 0 || recent.length > 0) && (
        <div className="mb-6 space-y-3 border-b pb-5">
          {[
            { name: 'Favorites', paths: favorites, Icon: Star },
            { name: 'Recently used', paths: recent, Icon: History },
          ].map(
            ({ name, paths, Icon }) =>
              paths.length > 0 && (
                <section key={name} aria-label={name} className="flex flex-wrap items-center gap-2">
                  <h2 className="flex w-full items-center gap-2 text-sm font-medium text-slate-600 sm:w-36">
                    <Icon size={15} />
                    {name}
                  </h2>
                  {toolsFor(paths).map((tool) => (
                    <Link
                      key={tool.Path}
                      to={tool.Path}
                      className="rounded-md border bg-white px-3 py-1.5 text-[13px] font-medium hover:border-slate-400"
                    >
                      {tool.Name}
                    </Link>
                  ))}
                  {name === 'Recently used' && (
                    <button
                      className="px-2 py-1 text-xs text-slate-500 hover:underline"
                      onClick={clearRecent}
                    >
                      Clear recent
                    </button>
                  )}
                </section>
              ),
          )}
        </div>
      )}
      {filtered.length ? (
        <div className="space-y-6">
          {filtered.map((group) => (
            <section key={group.Name} aria-label={group.Name}>
              <div className="mb-2.5 flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-800">{group.Name}</h2>
                <span className="text-xs tabular-nums text-slate-500">{group.Data.length}</span>
              </div>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {group.Data.map((tool) => {
                  const Icon = icons[tool.Path.split('/').pop() ?? ''] ?? Code2;
                  return (
                    <li key={tool.Path} className="relative min-w-0">
                      <Link
                        to={tool.Path}
                        className="group flex h-full min-h-[76px] items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 pr-10 transition-colors hover:border-slate-400 hover:bg-slate-50"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 group-hover:bg-slate-200">
                          <Icon className="size-[19px]" strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold leading-5 text-slate-900">
                            {tool.Name}
                          </span>
                          <span className="mt-0.5 block text-[12.5px] leading-[1.45] text-slate-500">
                            {tool.Description}
                          </span>
                        </span>
                      </Link>
                      <button
                        aria-label={'Favorite ' + tool.Name}
                        aria-pressed={favorites.includes(tool.Path)}
                        onClick={() => favorite(tool.Path)}
                        className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-md hover:bg-slate-100"
                      >
                        <Star
                          size={16}
                          className={
                            favorites.includes(tool.Path) ? 'fill-amber-400 text-amber-500' : 'text-slate-400'
                          }
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
          <Search className="mx-auto mb-3 size-8 text-slate-300" aria-hidden="true" />
          <p className="font-medium text-slate-800">No matching tools</p>
          <p className="mt-1 text-sm text-slate-500">Try another keyword or category.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};
