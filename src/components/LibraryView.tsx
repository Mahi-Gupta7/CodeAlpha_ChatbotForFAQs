import {
  ArrowUpRight,
  CreditCard,
  Database,
  Folder,
  KeyRound,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { matchQueryToFaqs, type CorpusIndex } from '../nlp/engine';
import type { FAQItem } from '../types/faq';

interface LibraryViewProps {
  faqs: FAQItem[];
  corpusIndex: CorpusIndex;
  onOpenArticle: (faqId: string) => void;
  onTestInChat: (question: string) => void;
  onEditFaq: (faq: FAQItem) => void;
  onDeleteFaq: (faqId: string) => void;
  onAddFaq: () => void;
  onOpenCsvImport: () => void;
}

function getCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('account') || lower.includes('security')) return ShieldCheck;
  if (lower.includes('billing') || lower.includes('sub')) return CreditCard;
  if (lower.includes('api') || lower.includes('webhook')) return KeyRound;
  if (lower.includes('data') || lower.includes('backup')) return Database;
  return Folder;
}

export function LibraryView({
  faqs,
  corpusIndex,
  onOpenArticle,
  onTestInChat,
  onEditFaq,
  onDeleteFaq,
  onAddFaq,
  onOpenCsvImport,
}: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Topics');

  const categoryStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const faq of faqs) {
      counts.set(faq.category, (counts.get(faq.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim();
    const base =
      selectedCategory === 'All Topics'
        ? faqs
        : faqs.filter((f) => f.category === selectedCategory);

    if (!q) {
      return base.map((faq) => ({ faq, relevanceScore: null as number | null }));
    }

    // Use the NLP engine for semantic ranking alongside substring matching
    const trace = matchQueryToFaqs(q, corpusIndex, {
      categoryFilter: selectedCategory,
      threshold: 0.05,
      topK: base.length,
    });

    const scoreMap = new Map<string, number>();
    for (const c of trace.candidates) {
      scoreMap.set(c.faqId, c.combinedScore);
    }

    const lowerQ = q.toLowerCase();
    return base
      .map((faq) => {
        const nlpScore = scoreMap.get(faq.id) ?? 0;
        const directHit =
          faq.question.toLowerCase().includes(lowerQ) ||
          faq.answer.toLowerCase().includes(lowerQ) ||
          faq.keywords.some((k) => k.toLowerCase().includes(lowerQ));
        const finalScore = directHit ? Math.max(nlpScore, 0.55) : nlpScore;
        return { faq, relevanceScore: finalScore };
      })
      .filter((item) => item.relevanceScore > 0.12)
      .sort((a, b) => (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0));
  }, [faqs, searchQuery, selectedCategory, corpusIndex]);

  return (
    <div className="space-y-6">
      {/* Search & Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${faqs.length} verified FAQs using NLP similarity...`}
              aria-label="Search FAQs"
              className="w-full pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCsvImport}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Import CSV</span>
            </button>
            <button
              type="button"
              onClick={onAddFaq}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('All Topics')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All Topics'
                ? 'bg-[#4F46E5] text-white'
                : 'bg-slate-100 text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            All Topics
          </button>
          {categoryStats.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.name
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category Grid */}
      {!searchQuery && (
        <section aria-labelledby="categories-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="categories-heading" className="text-sm font-semibold text-[#0F172A]">
              Knowledge Categories
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {categoryStats.length} categories
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categoryStats.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isSelected ? 'All Topics' : cat.name)
                  }
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-indigo-50/60 border-indigo-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#4F46E5] text-white'
                          : 'bg-slate-100 text-[#4F46E5]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {cat.count} FAQs
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] truncate">{cat.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isSelected ? 'Filtered · Click to reset' : 'Click to filter topic'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* FAQ List */}
      <section aria-labelledby="faq-list-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="faq-list-heading" className="text-sm font-semibold text-[#0F172A]">
            {searchQuery
              ? `Search Results (${filteredFaqs.length})`
              : `${selectedCategory} (${filteredFaqs.length})`}
          </h2>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-medium text-[#4F46E5] hover:underline"
            >
              Clear search
            </button>
          )}
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">No matching FAQs found</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Add a new FAQ pair or import a CSV dataset to expand your knowledge base for this topic.
            </p>
            <button
              type="button"
              onClick={onAddFaq}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First FAQ</span>
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {filteredFaqs.map(({ faq, relevanceScore }) => {
              const totalVotes = faq.helpfulCount + faq.notHelpfulCount;
              const helpfulPct =
                totalVotes > 0 ? Math.round((faq.helpfulCount / totalVotes) * 100) : 100;

              return (
                <article
                  key={faq.id}
                  className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    {/* Unboxed inline metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#4F46E5]">{faq.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{faq.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{faq.reads.toLocaleString()} reads</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#10B981] font-medium tabular-nums">
                        {helpfulPct}% helpful
                      </span>
                      {relevanceScore !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-[#0EA5E9] tabular-nums">
                            {Math.round(relevanceScore * 100)}% NLP match
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-[#0F172A]">
                      <button
                        type="button"
                        onClick={() => onOpenArticle(faq.id)}
                        className="text-left hover:text-[#4F46E5] transition-colors"
                      >
                        {faq.question}
                      </button>
                    </h3>

                    <p className="text-sm text-slate-600 line-clamp-2 max-w-3xl leading-relaxed">
                      {faq.summary || faq.answer}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTestInChat(faq.question)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#4F46E5]" />
                      <span>Test in Chat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(faq.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#4F46E5] bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditFaq(faq)}
                      aria-label={`Edit ${faq.id}`}
                      className="p-1.5 text-slate-400 hover:text-[#0F172A] rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteFaq(faq.id)}
                      aria-label={`Delete ${faq.id}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
