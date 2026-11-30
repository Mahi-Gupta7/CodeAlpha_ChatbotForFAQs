import {
  ArrowLeft,
  Check,
  Copy,
  MessageSquare,
  Pencil,
} from 'lucide-react';
import { useState } from 'react';
import { getFaqVectorProfile, INTENT_LABELS, type CorpusIndex } from '../nlp/engine';
import type { FAQItem } from '../types/faq';

interface ArticleViewProps {
  faq: FAQItem;
  corpusIndex: CorpusIndex;
  onBack: () => void;
  onTestInChat: (question: string) => void;
  onEditFaq: (faq: FAQItem) => void;
}

export function ArticleView({
  faq,
  corpusIndex,
  onBack,
  onTestInChat,
  onEditFaq,
}: ArticleViewProps) {
  const [copied, setCopied] = useState(false);

  const profile = getFaqVectorProfile(faq, corpusIndex);
  const votes = faq.helpfulCount + faq.notHelpfulCount;
  const helpfulPct = votes > 0 ? Math.round((faq.helpfulCount / votes) * 100) : 100;

  const handleCopy = () => {
    if (!faq.codeSnippet) return;
    navigator.clipboard.writeText(faq.codeSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Navigation & Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to FAQ Library</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onEditFaq(faq)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit FAQ</span>
          </button>
          <button
            type="button"
            onClick={() => onTestInChat(faq.question)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Test in Chatbot</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Article Column */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <header className="space-y-3 pb-6 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-[#4F46E5]">{faq.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{faq.id}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#10B981] font-medium tabular-nums">
                {helpfulPct}% helpful
              </span>
              <span aria-hidden="true">·</span>
              <span>Updated {faq.updatedAt}</span>
            </div>

            <h2 className="text-2xl font-semibold text-[#0F172A] tracking-tight leading-snug">
              {faq.question}
            </h2>
          </header>

          {/* Quick Summary */}
          <div className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-4 sm:p-5">
            <p className="text-xs font-semibold text-[#4F46E5] mb-1">Quick Summary</p>
            <p className="text-sm text-[#0F172A] leading-relaxed">{faq.summary}</p>
          </div>

          {/* Full Answer */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">Overview</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {faq.answer}
            </p>
          </div>

          {/* Step-by-Step Execution */}
          {faq.steps && faq.steps.length > 0 && (
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-[#0F172A]">Step-by-Step Execution</h3>
              <ol className="space-y-4">
                {faq.steps.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3.5">
                    <span className="w-6 h-6 rounded-full bg-indigo-50 text-[#4F46E5] font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {index + 1}
                    </span>
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-[#0F172A]">{step.title}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Code Snippet */}
          {faq.codeSnippet && (
            <div className="rounded-xl bg-[#0F172A] text-slate-100 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-300">{faq.codeSnippet.label}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{faq.codeSnippet.code}</code>
              </pre>
            </div>
          )}
        </article>

        {/* Right Column: NLP Document Vector Profile */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">NLP Document Vector Profile</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Indexed stems and TF-IDF term weights used during cosine matching
            </p>
          </div>

          <dl className="space-y-2 text-xs border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Assigned Intent</dt>
              <dd className="font-medium text-[#0F172A]">{INTENT_LABELS[faq.intent]}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Total Reads</dt>
              <dd className="font-mono tabular-nums text-[#0F172A]">
                {faq.reads.toLocaleString()}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Keywords</dt>
              <dd className="font-mono text-slate-700 text-right">
                {faq.keywords.slice(0, 4).join(', ')}
              </dd>
            </div>
          </dl>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-[#0F172A] mb-2.5">
              Top TF-IDF Weighted Stems
            </p>
            <div className="space-y-2">
              {profile.topWeightedTerms.map((item) => (
                <div key={item.term} className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-700">{item.term}</span>
                  <span className="font-mono tabular-nums text-[#4F46E5] font-medium">
                    {item.weight}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-[#0F172A] mb-2">Extracted Root Stems</p>
            <p className="text-xs font-mono text-slate-600 leading-relaxed">
              {profile.stems.join(' · ')}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
