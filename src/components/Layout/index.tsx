import { useEffect } from 'react';
import { ArrowLeft, LayoutGrid } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { toolData } from '@/data/toolData';

export const AppLayout = () => {
  const { pathname } = useLocation();
  const currentTool = toolData.flatMap(group => group.Data).find(tool => tool.Path === pathname.replace(/\/$/, ''));
  const isIndex = pathname === '/' || pathname.replace(/\/$/, '') === '/tool';

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = currentTool ? `${currentTool.Name} - Hands Ready` : isIndex ? 'Developer Tools Online - Hands Ready' : 'Page not found - Hands Ready';
  }, [pathname, currentTool, isIndex]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900">
      <header className="app-header">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          <Link to="/" className="inline-flex shrink-0 items-center gap-2.5 rounded-md">
            <img src="/logo.svg" alt="" className="size-8" />
            <span className="text-[17px] font-semibold tracking-tight">Hands Ready</span>
          </Link>
          <nav aria-label="Main navigation">
            {isIndex ? (
              <Link to="/tool" aria-current="page" className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-[13px] font-medium text-slate-800">
                <LayoutGrid className="size-4" aria-hidden="true" />
                Tools
              </Link>
            ) : (
              <Link to="/tool" className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
                <ArrowLeft className="size-4" aria-hidden="true" />
                All tools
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
