import { Outlet, useLocation } from 'react-router';
import { BottomNav } from '@/shared/components/layout/BottomNav';
import { Toaster } from '@/app/providers/ToastProvider';
import { useEffect } from 'react';

export const Layout = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const isAuthPage = location.pathname === '/login';

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {isAuthPage ? null : (
        <header className="sticky top-0 z-40 bg-[var(--card)]/95 backdrop-blur-lg border-b border-[var(--border)] px-4 py-3">
          <div className="max-w-[var(--app-max-width)] mx-auto flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[var(--primary-dark)]">Agenda privada</p>
              <h1 className="text-2xl font-bold text-[var(--text)] tracking-tight">Nails Studio Vale</h1>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="p-2 rounded-xl bg-[var(--surface-soft)] text-[var(--primary-dark)] hover:bg-[var(--border-strong)] transition-colors"
              aria-label="Actualizar datos"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </header>
      )}

      <main
        className={`pb-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom)+1rem)] ${isAuthPage ? 'pt-0' : ''}`}
        role="main"
      >
        <div className="max-w-[var(--app-max-width)] mx-auto px-4 py-4 animate-in duration-300">
          <Outlet />
        </div>
      </main>

      {isAuthPage ? null : <BottomNav />}
      <Toaster />
    </div>
  );
};