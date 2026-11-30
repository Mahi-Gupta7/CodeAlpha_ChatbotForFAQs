import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { INTENT_LABELS } from '../nlp/engine';
import type { NLPPipelineTrace } from '../types/faq';

interface NlpInspectorPanelProps {
  trace: NLPPipelineTrace | null;
  threshold: number;
  onThresholdChange: (value: number) => void;
  onOpenArticle: (faqId: string) => void;
}

export function NlpInspectorPanel({
  trace,
  threshold,
  onThresholdChange,
  onOpenArticle,
}: NlpInspectorPanelProps) {
  return (
    <aside className="bg-white border border-slate-200 rounded-xl flex flex-col h-full overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">NLP Pipeline Inspector</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Preprocessing, stemming, intent &amp; cosine similarity trace
          </p>
        </div>
        {trace && (
          <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
            {trace.processingTimeMs} ms
          </span>
        )}
      </div>

      {/* Confidence Threshold Control */}
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            Match Confidence Threshold
          </span>
          <span className="font-mono tabular-nums font-semibold text-[#4F46E5]">
            {Math.round(threshold * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={65}
          step={1}
          value={Math.round(threshold * 100)}
          onChange={(e) => onThresholdChange(Number(e.target.value) / 100)}
          aria-label="Match confidence threshold percentage"
          className="w-full accent-[#4F46E5] cursor-pointer h-1.5 bg-slate-200 rounded-lg"
        />
        <div className="flex justify-between text-[11px] text-slate-400 mt-1 tabular-nums">
          <span>10% (Broad)</span>
          <span>35% (Balanced)</span>
          <span>65% (Strict)</span>
        </div>
      </div>

      {!trace ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <Sparkles className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-700">No query inspected yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
            Ask a question in the chat or click &ldquo;Inspect NLP&rdquo; on any bot response to trace
            tokenization, stop-word removal, stemming, and TF-IDF cosine rankings.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Step 1: Text Cleaning & Tokenization */}
          <section>
            <div className="flex items-center justify-between mb-1.5">
              <h3 className="text-xs font-semibold text-[#0F172A]">
                1. Cleaning &amp; Tokenization
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {trace.rawTokens.length} tokens
              </span>
            </div>
            <p className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 break-words">
              {trace.cleanedText || '—'}
            </p>
          </section>

          {/* Step 2: Stop-word Filtering & Stemming */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-[#0F172A]">
                2. Stop-Words &amp; Lemmatization / Stemming
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {trace.filteredTokens.length} kept · {trace.stopWordsRemoved.length} dropped
              </span>
            </div>
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
              {trace.stemmedTokens.length === 0 ? (
                <p className="text-xs text-slate-400 p-3">No tokens extracted.</p>
              ) : (
                <div className="p-3 flex flex-wrap gap-x-3 gap-y-2 text-xs font-mono">
                  {trace.stemmedTokens.map((pair, idx) =>
                    pair.isStopWord ? (
                      <span
                        key={`${pair.original}-${idx}`}
                        className="text-slate-400 line-through"
                        title="Removed stop-word"
                      >
                        {pair.original}
                      </span>
                    ) : (
                      <span
                        key={`${pair.original}-${idx}`}
                        className="text-[#0F172A]"
                        title={
                          pair.original !== pair.stem
                            ? `Normalized from "${pair.original}"`
                            : 'Root stem'
                        }
                      >
                        {pair.original !== pair.stem ? (
                          <>
                            <span className="text-slate-400">{pair.original}</span>
                            <span className="text-slate-300 mx-1">&rarr;</span>
                            <span className="font-semibold text-[#4F46E5]">{pair.stem}</span>
                          </>
                        ) : (
                          <span className="font-semibold text-[#4F46E5]">{pair.stem}</span>
                        )}
                      </span>
                    )
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Step 3: Intent Classification & TF-IDF Query Terms */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-[#0F172A]">3. Detected Intent</span>
                <span className="font-mono tabular-nums text-[#0EA5E9] font-medium">
                  {Math.round(trace.intentConfidence * 100)}% conf
                </span>
              </div>
              <p className="text-xs text-slate-700 font-medium">
                {INTENT_LABELS[trace.detectedIntent]}
              </p>
            </div>

            {trace.queryVectorTopTerms.length > 0 && (
              <div className="border border-slate-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-[#0F172A] mb-2">
                  Query TF-IDF Vector Weights
                </p>
                <div className="space-y-1.5">
                  {trace.queryVectorTopTerms.slice(0, 5).map((item) => (
                    <div key={item.term} className="flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-700">{item.term}</span>
                      <span className="font-mono tabular-nums text-slate-500">{item.weight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Step 4: Top Cosine Similarity Candidates */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-[#0F172A]">
                4. Cosine Similarity Rankings
              </h3>
              <span className="text-xs text-slate-400">Top {trace.candidates.length}</span>
            </div>

            <div className="space-y-2.5">
              {trace.candidates.map((cand, index) => {
                const pct = Math.round(cand.combinedScore * 100);
                const isWinner = index === 0 && trace.isConfidentMatch;
                return (
                  <div
                    key={cand.faqId}
                    className={`border rounded-lg p-3 transition-colors ${
                      isWinner
                        ? 'border-indigo-200 bg-indigo-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenArticle(cand.faqId)}
                        className="text-xs font-medium text-left text-[#0F172A] hover:text-[#4F46E5] transition-colors line-clamp-2"
                      >
                        {cand.question}
                      </button>
                      <span
                        className={`text-xs font-mono tabular-nums font-semibold shrink-0 ${
                          isWinner ? 'text-[#10B981]' : 'text-slate-600'
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                      <div
                        className={`h-full rounded-full ${
                          isWinner ? 'bg-[#4F46E5]' : 'bg-slate-400'
                        }`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-mono tabular-nums">
                      <span>
                        cos {cand.cosineScore.toFixed(2)} · fuzzy {cand.fuzzyScore.toFixed(2)} · intent{' '}
                        {cand.intentScore.toFixed(2)}
                      </span>
                      {cand.matchedTerms.length > 0 && (
                        <span className="text-slate-600 truncate max-w-[180px]">
                          overlap: {cand.matchedTerms.join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </aside>
  );
}
