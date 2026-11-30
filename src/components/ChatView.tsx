import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  FilePlus2,
  RotateCcw,
  Send,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SUGGESTED_QUESTIONS } from '../data/seedFaqs';
import { INTENT_LABELS } from '../nlp/engine';
import type { ChatMessage, NLPPipelineTrace } from '../types/faq';
import { NlpInspectorPanel } from './NlpInspectorPanel';

interface ChatViewProps {
  messages: ChatMessage[];
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onFeedback: (messageId: string, feedback: 'helpful' | 'not_helpful') => void;
  onOpenArticle: (faqId: string) => void;
  onDraftFaqFromQuery: (query: string) => void;
  threshold: number;
  onThresholdChange: (value: number) => void;
}

export function ChatView({
  messages,
  categories,
  selectedCategory,
  onCategoryChange,
  onSendMessage,
  onClearChat,
  onFeedback,
  onOpenArticle,
  onDraftFaqFromQuery,
  threshold,
  onThresholdChange,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [showInspector, setShowInspector] = useState(true);
  const [selectedTraceId, setSelectedTraceId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    const latestBotWithTrace = [...messages].reverse().find((m) => m.role === 'bot' && m.trace);
    if (latestBotWithTrace) {
      setSelectedTraceId(latestBotWithTrace.id);
    }
  }, [messages]);

  const activeTrace: NLPPipelineTrace | null = (() => {
    if (selectedTraceId) {
      const found = messages.find((m) => m.id === selectedTraceId);
      if (found?.trace) return found.trace;
    }
    const latest = [...messages].reverse().find((m) => m.role === 'bot' && m.trace);
    return latest?.trace ?? null;
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 1800);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4">
      {/* Workspace Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 flex-wrap">
          <label htmlFor="topic-scope" className="text-xs font-medium text-slate-500">
            Topic Scope
          </label>
          <select
            id="topic-scope"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="text-xs font-medium text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
          >
            <option value="All Topics">All Topics</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowInspector((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              showInspector
                ? 'bg-indigo-50 text-[#4F46E5] border-indigo-200'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showInspector ? 'Hide NLP Trace' : 'Show NLP Trace'}</span>
          </button>

          <button
            type="button"
            onClick={onClearChat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Split: Chat Stream + NLP Inspector */}
      <div
        className={`flex-1 min-h-0 grid gap-5 ${
          showInspector ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
        }`}
      >
        {/* Chat Column */}
        <section
          className={`bg-white border border-slate-200 rounded-xl flex flex-col min-h-[480px] overflow-hidden ${
            showInspector ? 'lg:col-span-7 xl:col-span-8' : 'col-span-1'
          }`}
        >
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col justify-center max-w-xl mx-auto py-8">
                <p className="text-xs font-semibold text-[#4F46E5] mb-2">
                  TF-IDF Cosine Similarity &amp; Intent Matching
                </p>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight mb-2">
                  Ask any product or support question
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Your question is cleaned, tokenized, stripped of stop-words, lemmatized, and
                  scored against the FAQ knowledge base using cosine similarity and intent
                  classification.
                </p>

                <p className="text-xs font-medium text-slate-500 mb-2.5">
                  Try a sample question
                </p>
                <div className="space-y-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSendMessage(q)}
                      className="w-full text-left px-4 py-2.5 text-sm text-[#0F172A] bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-200 rounded-lg transition-colors flex items-center justify-between gap-3"
                    >
                      <span>{q}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex flex-col items-end">
                      <div className="max-w-[85%] sm:max-w-[75%] bg-[#4F46E5] text-white rounded-xl rounded-br-sm px-4 py-3 text-sm leading-relaxed">
                        {msg.text}
                      </div>
                      <span className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                }

                const topCandidate = msg.trace?.candidates[0];
                const matchPct = topCandidate ? Math.round(topCandidate.combinedScore * 100) : 0;
                const isSelectedTrace = selectedTraceId === msg.id;

                return (
                  <div key={msg.id} className="flex flex-col items-start">
                    <div
                      className={`w-full max-w-2xl border rounded-xl p-5 transition-colors ${
                        isSelectedTrace && showInspector
                          ? 'border-indigo-300 bg-white'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      {/* Clean Unboxed Metadata Header */}
                      {msg.trace && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 text-xs">
                          <div className="flex flex-wrap items-center gap-2 text-slate-500">
                            {msg.trace.isConfidentMatch && msg.matchedFaq ? (
                              <>
                                <span className="font-semibold text-[#10B981] tabular-nums">
                                  {matchPct}% Match
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>Cosine Similarity + Intent</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-slate-600">{msg.matchedFaq.id}</span>
                              </>
                            ) : (
                              <>
                                <span className="font-semibold text-amber-700 tabular-nums">
                                  Low Confidence ({matchPct}%)
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{INTENT_LABELS[msg.trace.detectedIntent]}</span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTraceId(msg.id);
                              setShowInspector(true);
                            }}
                            className="text-xs font-medium text-[#4F46E5] hover:underline whitespace-nowrap"
                          >
                            Inspect NLP
                          </button>
                        </div>
                      )}

                      {/* Answer Content */}
                      {msg.matchedFaq && msg.trace?.isConfidentMatch ? (
                        <div className="space-y-4">
                          <div>
                            <p className="text-xs font-medium text-slate-500 mb-1">
                              Matched FAQ: {msg.matchedFaq.question}
                            </p>
                            <p className="text-sm text-[#0F172A] leading-relaxed">
                              {msg.matchedFaq.answer}
                            </p>
                          </div>

                          {msg.matchedFaq.steps && msg.matchedFaq.steps.length > 0 && (
                            <ul className="space-y-2.5 pt-1">
                              {msg.matchedFaq.steps.map((step, i) => (
                                <li
                                  key={step.title}
                                  className="text-sm text-slate-700 leading-relaxed flex items-start gap-2.5"
                                >
                                  <span className="font-mono text-xs font-semibold text-[#4F46E5] mt-0.5 tabular-nums">
                                    0{i + 1}.
                                  </span>
                                  <span>
                                    <strong className="font-semibold text-[#0F172A]">
                                      {step.title}:
                                    </strong>{' '}
                                    {step.description}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {msg.matchedFaq.codeSnippet && (
                            <div className="rounded-lg bg-[#0F172A] text-slate-100 overflow-hidden">
                              <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
                                <span className="font-mono text-slate-300">
                                  {msg.matchedFaq.codeSnippet.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyCode(msg.id, msg.matchedFaq!.codeSnippet!.code)
                                  }
                                  className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                                >
                                  {copiedCodeId === msg.id ? (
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
                              <pre className="p-3.5 text-xs font-mono overflow-x-auto leading-relaxed">
                                <code>{msg.matchedFaq.codeSnippet.code}</code>
                              </pre>
                            </div>
                          )}

                          {/* Related Article & Feedback Footer */}
                          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => onOpenArticle(msg.matchedFaq!.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] hover:underline"
                            >
                              <span>Open Full Article ({msg.matchedFaq.id})</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>

                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span>Helpful?</span>
                              <button
                                type="button"
                                onClick={() => onFeedback(msg.id, 'helpful')}
                                aria-label="Mark response helpful"
                                className={`p-1.5 rounded-md border transition-colors ${
                                  msg.feedback === 'helpful'
                                    ? 'bg-emerald-50 border-emerald-200 text-[#10B981]'
                                    : 'border-slate-200 text-slate-400 hover:text-slate-700'
                                }`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onFeedback(msg.id, 'not_helpful')}
                                aria-label="Mark response not helpful"
                                className={`p-1.5 rounded-md border transition-colors ${
                                  msg.feedback === 'not_helpful'
                                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                                    : 'border-slate-200 text-slate-400 hover:text-slate-700'
                                }`}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Low Confidence / No Match Fallback */
                        <div className="space-y-4">
                          <p className="text-sm text-[#0F172A] leading-relaxed">{msg.text}</p>

                          {msg.trace && msg.trace.candidates.length > 0 && (
                            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
                              <p className="text-xs font-medium text-slate-600">
                                Closest partial matches in library:
                              </p>
                              <ul className="space-y-1.5">
                                {msg.trace.candidates.slice(0, 2).map((cand) => (
                                  <li key={cand.faqId} className="flex items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() => onOpenArticle(cand.faqId)}
                                      className="text-xs text-[#4F46E5] hover:underline text-left truncate"
                                    >
                                      {cand.question}
                                    </button>
                                    <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                                      {Math.round(cand.combinedScore * 100)}%
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {msg.trace && (
                            <div className="pt-2 flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() => onDraftFaqFromQuery(msg.trace!.rawQuery)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 transition-colors"
                              >
                                <FilePlus2 className="w-3.5 h-3.5" />
                                <span>Draft FAQ for this question</span>
                              </button>
                              <span className="text-xs text-slate-500">
                                Logged to Knowledge Gaps in Analytics
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
                      FAQ Assist · {msg.timestamp}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Suggestion Strip when chat already has messages */}
          {messages.length > 0 && (
            <div className="px-5 py-2 border-t border-slate-100 bg-slate-50/70 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0">
                Try:
              </span>
              {SUGGESTED_QUESTIONS.slice(0, 3).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSendMessage(q)}
                  className="text-xs text-slate-600 hover:text-[#4F46E5] bg-white border border-slate-200 rounded-md px-2.5 py-1 whitespace-nowrap shrink-0 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input Form */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask an FAQ question (e.g., How do I rotate API keys without breaking webhooks?)..."
              aria-label="Ask an FAQ question"
              className="flex-1 text-sm text-[#0F172A] placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <span>Ask</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>

        {/* NLP Pipeline Inspector Side Panel */}
        {showInspector && (
          <div className="lg:col-span-5 xl:col-span-4 min-h-[420px]">
            <NlpInspectorPanel
              trace={activeTrace}
              threshold={threshold}
              onThresholdChange={onThresholdChange}
              onOpenArticle={onOpenArticle}
            />
          </div>
        )}
      </div>
    </div>
  );
}
