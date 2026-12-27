import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Star, X } from 'lucide-react';
import { allTools, matchesTool, toolsFor, useToolNavigation } from '@/lib/toolNavigation';

export function QuickSearch() {
  const navigate = useNavigate();
  const { favorites, recent } = useToolNavigation();
  const [shown, setShown] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const ordered = shown
    ? toolsFor([...new Set([...favorites, ...recent, ...allTools.map((t) => t.Path)])])
    : [];
  const results = ordered.filter(matchesTool(query));
  const term = query.trim().toLowerCase();
  if (term) {
    const rank = (name: string) =>
      name === term ? 0 : name.startsWith(term) ? 1 : name.includes(term) ? 2 : 3;
    results.sort((a, b) => rank(a.Name.toLowerCase()) - rank(b.Name.toLowerCase()));
  }
  const selected = Math.min(active, results.length - 1);
  function open() {
    setShown(true);
    setQuery('');
    setActive(0);
    modal.current?.showModal();
    input.current?.focus();
    modal.current?.querySelector('ul')?.scrollTo(0, 0);
  }
  function choose(path: string) {
    modal.current?.close();
    navigate(path);
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !e.isComposing) {
        e.preventDefault();
        if (modal.current?.open) modal.current.close();
        else open();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  useEffect(() => {
    if (modal.current?.open)
      modal.current.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selected, query]);
  return (
    <>
      <button
        aria-label="Quick search"
        title="Quick search (⌘ / Ctrl + K)"
        onClick={open}
        className="inline-flex items-center gap-2 rounded-md p-2 text-sm text-slate-600 hover:bg-slate-100"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">Find tool</span>
        <kbd className="hidden rounded border px-1.5 py-0.5 font-sans text-xs sm:inline">⌘ / Ctrl K</kbd>
      </button>
      <dialog
        onClose={() => {
          if (!modal.current?.open) setShown(false);
        }}
        aria-label="Find a tool"
        ref={modal}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
        className="mx-auto mt-3 sm:mt-[12dvh] w-[calc(100%-2rem)] max-w-xl rounded-xl bg-white text-slate-900 shadow-xl backdrop:bg-slate-900/30"
      >
        <div>
          <div className="flex items-center gap-2 border-b pl-4 pr-1 py-1 sm:py-2">
            <Search className="size-5 text-slate-500" />
            <input
              ref={input}
              role="combobox"
              aria-label="Find a tool"
              aria-expanded="true"
              aria-controls="tool-options"
              aria-autocomplete="list"
              aria-activedescendant={selected >= 0 ? 'option-' + selected : undefined}
              autoComplete="off"
              className="min-w-0 flex-1 outline-none"
              value={query}
              placeholder="Search by name or keyword"
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || !results.length) return;
                if (e.key === 'Enter') {
                  e.preventDefault();
                  choose(results[selected].Path);
                }
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActive((selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
                }
              }}
            />
            <button
              aria-label="Close search"
              className="rounded-md grid size-11 place-items-center hover:bg-slate-100"
              onClick={() => modal.current?.close()}
            >
              <X size={17} />
            </button>
          </div>
          <ul
            role="listbox"
            id="tool-options"
            aria-label="Matching tools"
            className="max-h-[min(58dvh,28rem)] overflow-y-auto overscroll-contain p-2"
          >
            {results.map((tool, i) => (
              <li
                key={tool.Path}
                id={'option-' + i}
                role="option"
                aria-selected={selected === i}
                onClick={() => choose(tool.Path)}
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-slate-50 aria-selected:bg-slate-100"
              >
                <span className="min-w-0 flex-1">
                  <strong className="font-medium">{tool.Name}</strong>
                  <span className="block truncate text-xs text-slate-500">{tool.Description}</span>
                </span>
                {favorites.includes(tool.Path) ? (
                  <Star size={15} className="fill-amber-400 text-amber-500" />
                ) : (
                  <ArrowRight size={15} className="text-slate-400" />
                )}
              </li>
            ))}
          </ul>
          {!results.length && <p className="p-4 text-center text-sm text-slate-500">No matching tools</p>}
          <p className="hidden sm:block border-t px-4 py-3 text-xs text-slate-500">
            ↑ ↓ Navigate · Enter Open · Esc Close
          </p>
        </div>
      </dialog>
    </>
  );
}
