import { Link } from 'react-router-dom';
import { useReportStore } from '../store/useReportStore';
import { FileText, Plus, Search, ArrowRight, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const reports = useReportStore((state) => state.reports);

  return (
    <div className="max-w-5xl mx-auto p-8">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 mb-4">
          Welcome to AI Research Agent
        </h1>
        <p className="text-lg text-zinc-600 max-w-2xl">
          Generate in-depth, well-researched reports with automated web search, paper analysis, and visualizations in seconds.
        </p>
      </header>

      {reports.length === 0 ? (
        <div className="bg-white rounded-3xl border border-zinc-200 p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-semibold text-zinc-900 mb-3">
            Start your first research
          </h2>
          <p className="text-zinc-500 mb-8 max-w-md mx-auto">
            Enter a topic, choose your options, and let the AI agent gather information, analyze data, and create a comprehensive report.
          </p>
          <Link
            to="/new"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-6 rounded-xl font-medium transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Create New Report
          </Link>
          
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
              <h3 className="font-medium text-zinc-900 mb-1">Deep Web Search</h3>
              <p className="text-sm text-zinc-500">Gathers information from multiple sources automatically.</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
              <h3 className="font-medium text-zinc-900 mb-1">Auto Visualizations</h3>
              <p className="text-sm text-zinc-500">Generates Mermaid.js diagrams from the analyzed data.</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
              <h3 className="font-medium text-zinc-900 mb-1">Citations & Sources</h3>
              <p className="text-sm text-zinc-500">Keeps track of where the information came from.</p>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-zinc-900">Recent Reports</h2>
            <Link
              to="/new"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg font-medium transition-colors shadow-sm text-sm"
            >
              <Plus className="w-4 h-4" />
              New Report
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report) => (
              <Link
                key={report.id}
                to={`/report/${report.id}`}
                className="group bg-white rounded-2xl border border-zinc-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col h-full"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    report.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                    report.status === 'running' ? 'bg-amber-50 text-amber-700' :
                    report.status === 'error' ? 'bg-red-50 text-red-700' :
                    'bg-zinc-100 text-zinc-700'
                  }`}>
                    {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                  </span>
                </div>
                
                <h3 className="text-lg font-semibold text-zinc-900 mb-2 line-clamp-2">
                  {report.title || 'Untitled Research'}
                </h3>
                
                <p className="text-sm text-zinc-500 line-clamp-3 mb-6 flex-1">
                  {report.content ? report.content.substring(0, 150) + '...' : 'Generating content...'}
                </p>
                
                <div className="flex items-center justify-between text-xs text-zinc-400 pt-4 border-t border-zinc-100 mt-auto">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{format(report.createdAt, 'MMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-1 text-indigo-600 font-medium group-hover:translate-x-1 transition-transform">
                    <span>View</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
