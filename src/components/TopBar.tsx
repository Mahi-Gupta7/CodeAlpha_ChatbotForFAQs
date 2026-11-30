import { Plus, Upload } from 'lucide-react';
import type { AppView } from '../types/faq';

interface TopBarProps {
  activeView: AppView;
  articleTitle?: string;
  onAddFaq: () => void;
  onOpenCsvImport: () => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  chat: 'FAQ Chatbot',
  library: 'FAQ Library & Categories',
  analytics: 'Support & NLP Analytics',
  article: 'FAQ Article Details',
};

export function TopBar({
  activeView,
  articleTitle,
  onAddFaq,
  onOpenCsvImport,
}: TopBarProps) {
  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-medium text-slate-400 hidden sm:inline whitespace-nowrap">
          Support Intelligence
        </span>
        <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
          /
        </span>
        <h1 className="text-base sm:text-lg font-semibold text-[#0F172A] truncate">
          {activeView === 'article' && articleTitle ? articleTitle : VIEW_TITLES[activeView]}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenCsvImport}
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Upload className="w-3.5 h-3.5 text-slate-500" />
          <span>Import CSV</span>
        </button>
        <button
          type="button"
          onClick={onAddFaq}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add FAQ</span>
        </button>
      </div>
    </header>
  );
}
