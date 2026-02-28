import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Source {
  title: string;
  url: string;
  snippet: string;
}

export interface Report {
  id: string;
  title: string;
  content: string;
  diagrams: string[];
  sources: Source[];
  createdAt: number;
  status: 'idle' | 'running' | 'completed' | 'error';
  error?: string;
  options: {
    tone: string;
    depth: string;
    includeCharts: boolean;
  };
}

interface ReportStore {
  reports: Report[];
  addReport: (report: Report) => void;
  updateReport: (id: string, updates: Partial<Report>) => void;
  deleteReport: (id: string) => void;
  getReport: (id: string) => Report | undefined;
}

export const useReportStore = create<ReportStore>()(
  persist(
    (set, get) => ({
      reports: [],
      addReport: (report) => set((state) => ({ reports: [report, ...state.reports] })),
      updateReport: (id, updates) =>
        set((state) => ({
          reports: state.reports.map((report) =>
            report.id === id ? { ...report, ...updates } : report
          ),
        })),
      deleteReport: (id) =>
        set((state) => ({
          reports: state.reports.filter((report) => report.id !== id),
        })),
      getReport: (id) => get().reports.find((report) => report.id === id),
    }),
    {
      name: 'research-reports-storage',
    }
  )
);
