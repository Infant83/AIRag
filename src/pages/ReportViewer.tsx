import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useReportStore } from '../store/useReportStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Mermaid from '../components/Mermaid';
import { format } from 'date-fns';
import { ArrowLeft, Download, Loader2, AlertCircle, FileText, ExternalLink, RefreshCcw } from 'lucide-react';
import { generateResearchReport } from '../services/geminiService';

export default function ReportViewer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const report = useReportStore((state) => state.getReport(id || ''));
  const updateReport = useReportStore((state) => state.updateReport);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (!report && id) {
      navigate('/');
    }
  }, [report, id, navigate]);

  if (!report) return null;

  const handleRetry = async () => {
    if (!id || !report.options) return;
    setIsRetrying(true);
    updateReport(id, { status: 'running', error: undefined, content: '', sources: [] });
    try {
      await generateResearchReport(id, report.title, report.options, updateReport);
    } catch (err: any) {
      updateReport(id, { status: 'error', error: err.message || 'Retry failed.' });
    } finally {
      setIsRetrying(false);
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto p-8 pb-24">
      <header className="mb-8 flex items-center justify-between print:hidden">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors bg-white border border-zinc-200 px-4 py-2 rounded-xl shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        {report.status === 'completed' && (
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors px-4 py-2 rounded-xl font-medium shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        )}
      </header>

      {/* Status Tracker */}
      {report.status === 'running' && (
        <div className="bg-white rounded-2xl border border-indigo-100 p-6 mb-8 shadow-sm flex items-center gap-4 animate-pulse">
          <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center flex-shrink-0">
            <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-zinc-900">Agent is researching...</h3>
            <p className="text-zinc-500 text-sm">Gathering sources, analyzing data, and writing the report.</p>
          </div>
        </div>
      )}

      {report.status === 'error' && (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-6 mb-8 flex items-start gap-4">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-red-900">Generation Failed</h3>
            <p className="text-red-700 text-sm mt-1 mb-4">{report.error || 'An unexpected error occurred.'}</p>
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-70"
            >
              <RefreshCcw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />
              Retry Generation
            </button>
          </div>
        </div>
      )}

      {/* Report Content */}
      <article className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden print:border-none print:shadow-none">
        {/* Header */}
        <div className="p-8 md:p-12 border-b border-zinc-100 bg-zinc-50/50">
          <div className="flex items-center gap-2 text-sm text-zinc-500 mb-4">
            <FileText className="w-4 h-4" />
            <span>Research Report</span>
            <span>•</span>
            <span>{format(report.createdAt, 'MMMM d, yyyy')}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight leading-tight mb-6">
            {report.title}
          </h1>
          
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-zinc-100 text-zinc-600 rounded-full text-xs font-medium uppercase tracking-wider">
              Tone: {report.options?.tone || 'Default'}
            </span>
            <span className="px-3 py-1 bg-zinc-100 text-zinc-600 rounded-full text-xs font-medium uppercase tracking-wider">
              Depth: {report.options?.depth || 'Default'}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-8 md:p-12 prose prose-zinc prose-lg max-w-none prose-headings:font-semibold prose-a:text-indigo-600 hover:prose-a:text-indigo-500 prose-img:rounded-2xl">
          {report.content ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code(props: any) {
                  const { children, className, node, ...rest } = props;
                  const match = /language-(\w+)/.exec(className || '');
                  const isMermaid = match && match[1] === 'mermaid';
                  
                  if (isMermaid) {
                    return (
                      <div className="my-8 not-prose border border-zinc-200 rounded-2xl p-6 bg-white shadow-sm overflow-x-auto">
                        <Mermaid chart={String(children).replace(/\n$/, '')} />
                      </div>
                    );
                  }
                  
                  return (
                    <code className={className} {...rest}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {report.content}
            </ReactMarkdown>
          ) : (
            <div className="text-zinc-400 italic">
              {report.status === 'running' ? 'Content is being generated...' : 'No content available.'}
            </div>
          )}
        </div>

        {/* Sources */}
        {report.sources && report.sources.length > 0 && (
          <div className="p-8 md:p-12 border-t border-zinc-100 bg-zinc-50">
            <h3 className="text-xl font-semibold text-zinc-900 mb-6 flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-zinc-400" />
              Sources & References
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 bg-white border border-zinc-200 rounded-2xl hover:border-indigo-300 hover:shadow-md transition-all group"
                >
                  <h4 className="font-medium text-zinc-900 mb-1 group-hover:text-indigo-600 transition-colors line-clamp-1">
                    {source.title}
                  </h4>
                  <p className="text-sm text-zinc-500 line-clamp-2 mb-3">
                    {source.snippet}
                  </p>
                  <div className="text-xs text-zinc-400 truncate flex items-center gap-1">
                    <ExternalLink className="w-3 h-3" />
                    {new URL(source.url).hostname}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
