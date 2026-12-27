import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { History, Search, Star, X, ListFilter } from 'lucide-react';
import { ToolIcon } from '@/components/ToolIcon';
import { clearRecent, favorite, matchesTool, toolsFor, useToolNavigation } from '@/lib/toolNavigation';
import { toolData } from '@/data/toolData';

const total = toolData.reduce((sum, group) => sum + group.Data.length, 0);
const categories = [{ Name: 'All tools', Slug: '' }, ...toolData];

export const ToolIndex = () => {
  const { favorites, recent } = useToolNavigation();
  const [search, setSearch] = useState('');
  const [params, setParams] = useSearchParams();
  const category = categories.find((item) => item.Slug === params.get('category'))?.Slug ?? '';
  function setCategory(slug: string) {
    const next = new URLSearchParams(params);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setParams(next, { replace: true });
  }

  const filtered = useMemo(() => {
    const match = matchesTool(search);
    return toolData
      .filter((group) => !category || group.Slug === category)
      .map((group) => ({ ...group, Data: group.Data.filter(match) }))
      .filter((group) => group.Data.length > 0);
  }, [search, category]);

  const count = filtered.reduce((sum, group) => sum + group.Data.length, 0);
  const isFiltered = search.trim() !== '' || !!category;
  const clearFilters = () => {
    setSearch('');
    setCategory('');
  };

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-[32px] font-semibold leading-tight tracking-[-0.04em] text-slate-900">
            Tools
          </h1>
          <p className="mt-1 text-sm text-slate-500">Find a tool by name or keyword.</p>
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
              className="absolute right-0 top-1/2 -translate-y-1/2 rounded-md grid size-11 place-items-center text-slate-500 hover:bg-slate-100"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
      <div className="mb-5 flex items-center gap-3 border-b pb-3">
        <label className="relative min-w-0 flex-1 lg:hidden">
          <ListFilter className="pointer-events-none absolute top-3.5 left-3 size-4 text-slate-500" />
          <select
            className="h-11 w-full rounded-lg border bg-white pl-9 pr-2 font-medium"
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((group) => (
              <option key={group.Slug} value={group.Slug}>
                {group.Name}
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Filter by category" className="hidden flex-wrap gap-1 lg:flex">
          {categories.map(({ Name, Slug }) => (
            <button
              key={Slug}
              type="button"
              aria-pressed={category === Slug}
              onClick={() => setCategory(Slug)}
              className="rounded-lg px-2.5 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-200/60 aria-pressed:bg-slate-900 aria-pressed:text-white"
            >
              {Name}
            </button>
          ))}
        </div>
        <span className="ml-auto shrink-0 text-xs tabular-nums text-slate-500" role="status">
          {isFiltered ? `${count} of ${total}` : total} tools
        </span>
      </div>
      {!isFiltered && (favorites.length > 0 || recent.length > 0) && (
        <div className="mb-6 space-y-3 border-b pb-5">
          {[
            { name: 'Favorites', paths: favorites, Icon: Star },
            { name: 'Recently used', paths: recent, Icon: History },
          ].map(
            ({ name, paths, Icon }) =>
              paths.length > 0 && (
                <section
                  key={name}
                  aria-label={name}
                  className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2"
                >
                  <h2 className="flex shrink-0 items-center gap-2 text-sm font-medium text-slate-600 sm:w-52">
                    <Icon size={15} />
                    {name}
                    {name === 'Recently used' && (
                      <button
                        className="ml-auto px-2 py-1 text-xs text-slate-500 hover:underline"
                        onClick={clearRecent}
                      >
                        Clear recent
                      </button>
                    )}
                  </h2>
                  <div className="flex min-w-0 items-center gap-2 overflow-x-auto py-1 sm:flex-wrap sm:overflow-visible">
                    {toolsFor(paths).map((tool) => (
                      <Link
                        key={tool.Path}
                        to={tool.Path}
                        className="inline-flex shrink-0 items-center rounded-lg border bg-white px-3 min-h-11 sm:min-h-9 text-[13px] font-medium hover:border-slate-400"
                      >
                        {tool.Name}
                      </Link>
                    ))}
                  </div>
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
                <h2 className="text-base font-semibold text-slate-800">{group.Name}</h2>
                <span className="text-xs tabular-nums text-slate-500">{group.Data.length}</span>
              </div>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {group.Data.map((tool) => {
                  return (
                    <li key={tool.Path} className="relative min-w-0">
                      <Link
                        to={tool.Path}
                        className="flex h-full min-h-[76px] items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 pr-11 transition-colors hover:border-slate-400 hover:bg-slate-50"
                      >
                        <ToolIcon path={tool.Path} category={group.Slug} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold leading-5 text-slate-900">
                            {tool.Name}
                          </span>
                          <span className="mt-0.5 block text-[13px] leading-[1.45] text-slate-500">
                            {tool.Description}
                          </span>
                        </span>
                      </Link>
                      <button
                        aria-label={'Favorite ' + tool.Name}
                        aria-pressed={favorites.includes(tool.Path)}
                        onClick={() => favorite(tool.Path)}
                        className="absolute right-0 top-0 grid size-11 place-items-center rounded-md hover:bg-slate-100"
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
