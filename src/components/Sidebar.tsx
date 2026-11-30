import { BarChart3, BookOpen, FileText, MessageSquare, Sparkles } from 'lucide-react';
import type { AppView } from '../types/faq';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  faqCount: number;
  vocabSize: number;
  gapCount: number;
  hasActiveArticle: boolean;
}

export function Sidebar({
  activeView,
  onNavigate,
  faqCount,
  vocabSize,
  gapCount,
  hasActiveArticle,
}: SidebarProps) {
  const navItems: Array<{
    id: AppView;
    label: string;
    icon: typeof MessageSquare;
    count?: number;
    disabled?: boolean;
  }> = [
    { id: 'chat', label: 'FAQ Chatbot', icon: MessageSquare },
    { id: 'library', label: 'FAQ Library', icon: BookOpen, count: faqCount },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, count: gapCount > 0 ? gapCount : undefined },
  ];

  if (hasActiveArticle) {
    navItems.push({ id: 'article', label: 'Article Details', icon: FileText });
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 border-r border-slate-200 bg-white">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-semibold text-base tracking-tight text-[#0F172A] whitespace-nowrap">
            FAQ Assist
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-50 text-[#4F46E5]'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#4F46E5]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span
                    className={`text-xs tabular-nums ${
                      item.id === 'analytics' && gapCount > 0
                        ? 'text-amber-700 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 bg-slate-50/70">
          <p className="text-xs font-medium text-slate-700 mb-2">NLP Index Summary</p>
          <dl className="space-y-1.5 text-xs text-slate-500">
            <div className="flex items-center justify-between">
              <dt>Indexed FAQs</dt>
              <dd className="font-mono tabular-nums text-slate-800">{faqCount}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt>Stem Vocabulary</dt>
              <dd className="font-mono tabular-nums text-slate-800">{vocabSize}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt>Matching Method</dt>
              <dd className="text-slate-800">TF-IDF Cosine</dd>
            </div>
          </dl>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex items-center justify-around px-2 py-1.5"
        aria-label="Mobile navigation"
      >
        {navItems.slice(0, 3).map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium min-w-[72px] ${
                isActive ? 'text-[#4F46E5]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="whitespace-nowrap">{item.label.replace('FAQ ', '')}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
