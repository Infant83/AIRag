import { Link, Outlet, useLocation } from 'react-router-dom';
import { useReportStore } from '../store/useReportStore';
import { format } from 'date-fns';
import { FileText, Plus, Home, Search, Loader2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Layout() {
  const reports = useReportStore((state) => state.reports);
  const location = useLocation();

  return (
    <div className="flex h-screen bg-zinc-50 text-zinc-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-zinc-200 flex flex-col h-full flex-shrink-0">
        <div className="p-4 border-b border-zinc-200">
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold text-lg text-zinc-800 hover:text-zinc-600 transition-colors"
          >
            <Search className="w-5 h-5 text-indigo-600" />
            <span>AI Research Agent</span>
          </Link>
        </div>

        <div className="p-4">
          <Link
            to="/new"
            className="flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Research
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pt-0">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
            Recent Reports
          </div>
          {reports.length === 0 ? (
            <div className="text-sm text-zinc-500 text-center py-6">
              No reports yet.
            </div>
          ) : (
            <div className="space-y-1">
              {reports.map((report) => (
                <Link
                  key={report.id}
                  to={`/report/${report.id}`}
                  className={cn(
                    "flex flex-col gap-1 p-3 rounded-xl transition-colors group",
                    location.pathname === `/report/${report.id}`
                      ? "bg-indigo-50 text-indigo-900"
                      : "hover:bg-zinc-100 text-zinc-700"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm truncate pr-2">
                      {report.title || 'Untitled Research'}
                    </span>
                    {report.status === 'running' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <FileText className="w-3 h-3" />
                    <span>{format(report.createdAt, 'MMM d, yyyy')}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto relative">
        <Outlet />
      </main>
    </div>
  );
}
