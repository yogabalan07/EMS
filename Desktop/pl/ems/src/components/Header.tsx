import { Menu, RefreshCw, UserPlus } from 'lucide-react';
import type { AppView } from '../types/employee';

interface HeaderProps {
  activeView: AppView;
  onOpenMobileMenu: () => void;
  onRefresh: () => void;
  onOpenAddModal: () => void;
  isLoading: boolean;
}

export function Header({
  activeView,
  onOpenMobileMenu,
  onRefresh,
  onOpenAddModal,
  isLoading,
}: HeaderProps) {
  const pageTitle = activeView === 'dashboard' ? 'Overview' : 'Employee Directory';
  const sectionCrumb = activeView === 'dashboard' ? 'Workforce' : 'Operations';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0 truncate">
          <span className="hidden sm:inline text-slate-500 whitespace-nowrap">
            {sectionCrumb}
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          aria-label="Refresh employee data"
          className="inline-flex items-center justify-center gap-2 h-10 px-3 sm:px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? 'animate-spin text-blue-700' : 'text-slate-500'}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>

        <button
          type="button"
          onClick={onOpenAddModal}
          aria-label="Add Employee"
          className="inline-flex items-center justify-center gap-1.5 h-10 px-3 sm:px-4 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">Add</span>
          <span className="hidden sm:inline">Add Employee</span>
        </button>
      </div>
    </header>
  );
}
