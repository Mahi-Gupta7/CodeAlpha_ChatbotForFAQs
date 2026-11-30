import { ArrowUpRight, FilePlus2 } from 'lucide-react';
import { useMemo } from 'react';
import type { CorpusIndex } from '../nlp/engine';
import type { ChatMessage, FAQItem, KnowledgeGap } from '../types/faq';

interface AnalyticsViewProps {
  faqs: FAQItem[];
  messages: ChatMessage[];
  knowledgeGaps: KnowledgeGap[];
  corpusIndex: CorpusIndex;
  onDraftGapFaq: (gap: KnowledgeGap) => void;
  onOpenArticle: (faqId: string) => void;
}

export function AnalyticsView({
  faqs,
  messages,
  knowledgeGaps,
  corpusIndex,
  onDraftGapFaq,
  onOpenArticle,
}: AnalyticsViewProps) {
  const stats = useMemo(() => {
    const botTraces = messages
      .filter((m) => m.role === 'bot' && m.trace)
      .map((m) => m.trace!);

    const totalReads = faqs.reduce((acc, f) => acc + f.reads, 0);
    const totalHelpful = faqs.reduce((acc, f) => acc + f.helpfulCount, 0);
    const totalNotHelpful = faqs.reduce((acc, f) => acc + f.notHelpfulCount, 0);
    const totalVotes = totalHelpful + totalNotHelpful;
    const helpfulRate = totalVotes > 0 ? (totalHelpful / totalVotes) * 100 : 100;

    // Live match distribution from session queries (or corpus baseline if 0 session queries)
    let highCount = 0;
    let moderateCount = 0;
    let lowCount = 0;
    let avgSessionConf = 0;

    if (botTraces.length > 0) {
      let sumConf = 0;
      for (const tr of botTraces) {
        const topScore = tr.candidates[0]?.combinedScore ?? 0;
        sumConf += topScore;
        if (topScore >= 0.65) highCount++;
        else if (topScore >= tr.thresholdUsed) moderateCount++;
        else lowCount++;
      }
      avgSessionConf = (sumConf / botTraces.length) * 100;
    }

    const totalQueries = botTraces.length;
    const highPct = totalQueries > 0 ? Math.round((highCount / totalQueries) * 100) : 0;
    const modPct = totalQueries > 0 ? Math.round((moderateCount / totalQueries) * 100) : 0;
    const lowPct =
      totalQueries > 0 ? Math.max(0, 100 - highPct - modPct) : 0;

    const topFaqs = [...faqs].sort((a, b) => b.reads - a.reads).slice(0, 5);

    return {
      totalReads,
      helpfulRate: helpfulRate.toFixed(1),
      totalQueries,
      avgSessionConf: avgSessionConf.toFixed(1),
      highCount,
      moderateCount,
      lowCount,
      highPct,
      modPct,
      lowPct,
      topFaqs,
    };
  }, [faqs, messages]);

  const openGaps = knowledgeGaps.filter((g) => !g.resolved);

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards (Computed from Live Data) */}
      <section aria-label="Knowledge base metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Verified FAQs</p>
          <p className="text-2xl font-semibold text-[#0F172A] tabular-nums mt-1.5">
            {faqs.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {corpusIndex.vocabularySize} indexed stem terms
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Session Queries Tested</p>
          <p className="text-2xl font-semibold text-[#0F172A] tabular-nums mt-1.5">
            {stats.totalQueries}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats.totalReads.toLocaleString()} cumulative FAQ reads
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Avg Session Confidence</p>
          <p className="text-2xl font-semibold text-[#4F46E5] tabular-nums mt-1.5">
            {stats.totalQueries > 0 ? `${stats.avgSessionConf}%` : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {stats.totalQueries > 0
              ? 'TF-IDF cosine + intent score'
              : 'Ask questions in chat to measure'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Helpful Feedback Rate</p>
          <p className="text-2xl font-semibold text-[#10B981] tabular-nums mt-1.5">
            {stats.helpfulRate}%
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {openGaps.length} open knowledge gaps
          </p>
        </div>
      </section>

      {/* Match Quality Distribution */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Session Match Quality Distribution
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution of chatbot queries across confidence bands during this session
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {stats.totalQueries} evaluated queries
          </span>
        </div>

        {stats.totalQueries === 0 ? (
          <p className="text-sm text-slate-500 py-4 border-t border-slate-100">
            No chatbot queries have been evaluated yet. Send questions in the FAQ Chatbot tab to populate live confidence distribution bars.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden flex">
              {stats.highPct > 0 && (
                <div
                  className="bg-[#4F46E5] h-full"
                  style={{ width: `${stats.highPct}%` }}
                  title={`High confidence: ${stats.highPct}%`}
                />
              )}
              {stats.modPct > 0 && (
                <div
                  className="bg-[#0EA5E9] h-full"
                  style={{ width: `${stats.modPct}%` }}
                  title={`Moderate confidence: ${stats.modPct}%`}
                />
              )}
              {stats.lowPct > 0 && (
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${stats.lowPct}%` }}
                  title={`Low / Escalated: ${stats.lowPct}%`}
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3.5 py-2.5">
                <span className="text-slate-600 font-medium">High (65–100%)</span>
                <span className="font-mono font-semibold text-[#4F46E5] tabular-nums">
                  {stats.highPct}% ({stats.highCount})
                </span>
              </div>
              <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3.5 py-2.5">
                <span className="text-slate-600 font-medium">Moderate (Threshold–64%)</span>
                <span className="font-mono font-semibold text-[#0EA5E9] tabular-nums">
                  {stats.modPct}% ({stats.moderateCount})
                </span>
              </div>
              <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3.5 py-2.5">
                <span className="text-slate-600 font-medium">Unmatched / Gap</span>
                <span className="font-mono font-semibold text-amber-700 tabular-nums">
                  {stats.lowPct}% ({stats.lowCount})
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Knowledge Gaps Detected */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">Knowledge Gaps Detected</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Low-confidence queries ready to be turned into verified FAQs
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-amber-700">
              {openGaps.length} open
            </span>
          </div>

          {openGaps.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#0F172A]">All knowledge gaps resolved</p>
              <p className="text-xs text-slate-500 mt-1">
                Any unmatched user questions asked in the chatbot will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {openGaps.map((gap) => (
                <div key={gap.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#0F172A] leading-snug">
                      {gap.query}
                    </p>
                    <span className="text-xs font-mono tabular-nums text-amber-700 shrink-0">
                      {Math.round(gap.topScore * 100)}% top score
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {gap.occurrences} {gap.occurrences === 1 ? 'query' : 'queries'} · {gap.askedAt}
                    </span>

                    <button
                      type="button"
                      onClick={() => onDraftGapFaq(gap)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>Draft FAQ</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top Performing FAQs + Corpus Terms */}
        <div className="lg:col-span-6 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0F172A]">Top Performing FAQs</h2>
              <span className="text-xs text-slate-500">By reads &amp; helpfulness</span>
            </div>

            <div className="divide-y divide-slate-200">
              {stats.topFaqs.map((faq, idx) => {
                const votes = faq.helpfulCount + faq.notHelpfulCount;
                const pct = votes > 0 ? Math.round((faq.helpfulCount / votes) * 100) : 100;
                return (
                  <div
                    key={faq.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold text-slate-400 mt-0.5 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenArticle(faq.id)}
                          className="text-sm font-medium text-[#0F172A] hover:text-[#4F46E5] text-left truncate block max-w-full"
                        >
                          {faq.question}
                        </button>
                        <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {faq.category} · {faq.reads.toLocaleString()} reads
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono font-semibold text-[#10B981] tabular-nums">
                        {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenArticle(faq.id)}
                        aria-label={`Open ${faq.id}`}
                        className="p-1 text-slate-400 hover:text-[#4F46E5]"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Corpus TF-IDF Index Vocabulary */}
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Corpus Stem &amp; IDF Index
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Top stems extracted after stop-word removal ({corpusIndex.avgTokensPerFaq} avg
                  tokens/FAQ)
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {corpusIndex.vocabularySize} terms
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {corpusIndex.topCorpusTerms.slice(0, 12).map((item) => (
                <div
                  key={item.term}
                  className="border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                >
                  <span className="font-mono font-medium text-[#0F172A] truncate">
                    {item.term}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 ml-2">
                    df:{item.df}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
