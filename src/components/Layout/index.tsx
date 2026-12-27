import { useEffect } from 'react';
import { ArrowLeft, LayoutGrid, Star } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { toolData } from '@/data/toolData';
import { ToolIcon } from '../ToolIcon';
import { favorite, useToolNavigation, visit } from '@/lib/toolNavigation';
import { QuickSearch } from './QuickSearch';

export const AppLayout = () => {
  const { pathname } = useLocation();
  const { favorites } = useToolNavigation();
  const path = pathname.replace(/\/$/, '').toLowerCase();
  const category = toolData.find((group) => group.Data.some((tool) => tool.Path === path));
  const currentTool = category?.Data.find((tool) => tool.Path === path);
  const isIndex = !path || path === '/tool';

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
        <div className="mx-auto flex h-14 sm:h-[60px] max-w-[1264px] items-center justify-between gap-1 px-3 sm:px-8">
          <Link to="/" className="inline-flex shrink-0 items-center gap-1.5 sm:gap-2.5 rounded-md">
            <img src="/logo.svg" alt="" className="size-7 sm:size-8" />
            <span className="text-[15px] sm:text-[17px] font-semibold tracking-tight">Hands Ready</span>
          </Link>
          <nav aria-label="Main navigation" className="flex items-center sm:gap-2">
            <QuickSearch />
            {currentTool && (
              <button
                type="button"
                aria-label={'Favorite ' + currentTool.Name}
                aria-pressed={favorites.includes(currentTool.Path)}
                className="inline-flex items-center justify-center rounded-md p-2 hover:bg-slate-100"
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
        {currentTool && category && (
          <div className="mb-4 flex items-start gap-3 sm:mb-6">
            <ToolIcon path={currentTool.Path} category={category.Slug} />
            <div className="min-w-0">
              <Link
                to={'/tool?category=' + category.Slug}
                className="block w-fit text-[13px] font-medium text-slate-600 hover:underline"
              >
                {category.Name}
              </Link>
              <h1 className="text-[22px] font-semibold leading-tight tracking-tight sm:text-[28px]">
                {currentTool.Name}
              </h1>
              <p className="mt-1 text-sm leading-5 text-slate-600">{currentTool.Description}</p>
            </div>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
};
