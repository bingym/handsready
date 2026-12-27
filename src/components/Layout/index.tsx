import { useEffect } from 'react';
import { ArrowLeft, LayoutGrid, Star } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { allTools, favorite, useToolNavigation, visit } from '@/lib/toolNavigation';
import { QuickSearch } from './QuickSearch';

export const AppLayout = () => {
  const { pathname } = useLocation();
  const { favorites } = useToolNavigation();
  const currentTool = allTools.find((tool) => tool.Path === pathname.replace(/\/$/, ''));
  const isIndex = pathname === '/' || pathname.replace(/\/$/, '') === '/tool';

  useEffect(() => {
    window.scrollTo(0, 0);
    if (currentTool) visit(currentTool.Path);
    document.title = currentTool
      ? `${currentTool.Name} - Hands Ready`
      : isIndex
        ? 'Developer Tools Online - Hands Ready'
        : 'Page not found - Hands Ready';
  }, [pathname, currentTool, isIndex]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900">
      <header className="app-header">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-1 px-4 sm:px-8">
          <Link to="/" className="inline-flex shrink-0 items-center gap-2.5 rounded-md">
            <img src="/logo.svg" alt="" className="size-8" />
            <span className="text-[17px] font-semibold tracking-tight">Hands Ready</span>
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
            <QuickSearch />
            {currentTool && (
              <button
                type="button"
                aria-label={'Favorite ' + currentTool.Name}
                aria-pressed={favorites.includes(currentTool.Path)}
                className="rounded-md p-2 hover:bg-slate-100"
                onClick={() => favorite(currentTool.Path)}
              >
                <Star
                  size={17}
                  className={
                    favorites.includes(currentTool.Path) ? 'fill-amber-400 text-amber-500' : 'text-slate-500'
                  }
                />
              </button>
            )}
            {isIndex ? (
              <Link
                to="/tool"
                aria-current="page"
                className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-[13px] font-medium text-slate-800"
              >
                <LayoutGrid className="size-4" aria-hidden="true" />
                Tools
              </Link>
            ) : (
              <Link
                to="/tool"
                aria-label="All tools"
                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span className="hidden min-[420px]:inline">All tools</span>
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main id="main" className={`app-content ${isIndex ? '' : 'tool-workspace'}`}>
        <Outlet />
      </main>
    </div>
  );
};
