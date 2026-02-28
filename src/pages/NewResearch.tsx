import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReportStore } from '../store/useReportStore';
import { v4 as uuidv4 } from 'uuid';
import { Search, Loader2, Sparkles, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { generateResearchReport } from '../services/geminiService';

export default function NewResearch() {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('friendly');
  const [depth, setDepth] = useState('comprehensive');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const addReport = useReportStore((state) => state.addReport);
  const updateReport = useReportStore((state) => state.updateReport);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 2) {
      setError('Topic must be at least 2 characters long.');
      return;
    }
    
    setError('');
    setIsSubmitting(true);

    const reportId = uuidv4();
    
    // Create initial report state
    addReport({
      id: reportId,
      title: topic,
      content: '',
      diagrams: [],
      sources: [],
      createdAt: Date.now(),
      status: 'running',
      options: {
        tone,
        depth,
        includeCharts
      }
    });

    // Navigate to the report viewer immediately
    navigate(`/report/${reportId}`);

    // Start the generation process in the background
    try {
      await generateResearchReport(reportId, topic, { tone, depth, includeCharts }, updateReport);
    } catch (err: any) {
      console.error('Failed to generate report:', err);
      updateReport(reportId, { 
        status: 'error', 
        error: err.message || 'An unexpected error occurred during generation.' 
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-3 flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-indigo-500" />
          New Research
        </h1>
        <p className="text-zinc-500">
          Enter a topic and configure your preferences. The AI agent will search the web, analyze data, and generate a comprehensive report.
        </p>
      </header>

      <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Topic Input */}
          <div>
            <label htmlFor="topic" className="block text-sm font-semibold text-zinc-900 mb-2">
              Research Topic
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-zinc-400" />
              </div>
              <input
                type="text"
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="block w-full pl-11 pr-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-lg"
                placeholder="e.g., The impact of quantum computing on cryptography"
                disabled={isSubmitting}
              />
            </div>
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          </div>

          <div className="pt-6 border-t border-zinc-100">
            <div className="flex items-center gap-2 mb-6">
              <SlidersHorizontal className="w-5 h-5 text-zinc-400" />
              <h2 className="text-lg font-semibold text-zinc-900">Research Options</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tone Selection */}
              <div>
                <label htmlFor="tone" className="block text-sm font-medium text-zinc-700 mb-2">
                  Tone of Voice
                </label>
                <select
                  id="tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="block w-full py-3 px-4 bg-zinc-50 border border-zinc-200 rounded-xl text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  disabled={isSubmitting}
                >
                  <option value="friendly">Friendly & Accessible</option>
                  <option value="academic">Academic & Formal</option>
                  <option value="professional">Professional & Direct</option>
                  <option value="creative">Creative & Engaging</option>
                </select>
              </div>

              {/* Depth Selection */}
              <div>
                <label htmlFor="depth" className="block text-sm font-medium text-zinc-700 mb-2">
                  Research Depth
                </label>
                <select
                  id="depth"
                  value={depth}
                  onChange={(e) => setDepth(e.target.value)}
                  className="block w-full py-3 px-4 bg-zinc-50 border border-zinc-200 rounded-xl text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  disabled={isSubmitting}
                >
                  <option value="brief">Brief Overview</option>
                  <option value="comprehensive">Comprehensive Analysis</option>
                  <option value="deep-dive">Deep Dive (Extensive)</option>
                </select>
              </div>
            </div>

            {/* Include Charts Toggle */}
            <div className="mt-6 flex items-center justify-between p-4 bg-zinc-50 rounded-xl border border-zinc-200">
              <div>
                <h3 className="text-sm font-medium text-zinc-900">Include Visualizations</h3>
                <p className="text-xs text-zinc-500 mt-1">Generate Mermaid.js diagrams and charts based on data.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={includeCharts}
                  onChange={(e) => setIncludeCharts(e.target.checked)}
                  disabled={isSubmitting}
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-100 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-8 rounded-xl font-medium transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Starting Agent...
                </>
              ) : (
                <>
                  Generate Report
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
