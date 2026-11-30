import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { INTENT_LABELS } from '../nlp/engine';
import type { FAQIntent, FAQItem } from '../types/faq';

interface FaqModalProps {
  isOpen: boolean;
  initialFaq?: FAQItem | null;
  prefilledQuestion?: string;
  categories: string[];
  onClose: () => void;
  onSave: (data: {
    id?: string;
    question: string;
    summary: string;
    answer: string;
    category: string;
    intent: FAQIntent;
    keywords: string[];
    codeSnippetText?: string;
  }) => void;
}

export function FaqModal({
  isOpen,
  initialFaq,
  prefilledQuestion,
  categories,
  onClose,
  onSave,
}: FaqModalProps) {
  const [question, setQuestion] = useState('');
  const [summary, setSummary] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('Account & Security');
  const [customCategory, setCustomCategory] = useState('');
  const [intent, setIntent] = useState<FAQIntent>('procedural_howto');
  const [keywordsText, setKeywordsText] = useState('');
  const [codeSnippetText, setCodeSnippetText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialFaq) {
      setQuestion(initialFaq.question);
      setSummary(initialFaq.summary);
      setAnswer(initialFaq.answer);
      setCategory(initialFaq.category);
      setCustomCategory('');
      setIntent(initialFaq.intent);
      setKeywordsText(initialFaq.keywords.join(', '));
      setCodeSnippetText(initialFaq.codeSnippet?.code ?? '');
    } else {
      setQuestion(prefilledQuestion ?? '');
      setSummary('');
      setAnswer('');
      setCategory(categories[0] ?? 'Account & Security');
      setCustomCategory('');
      setIntent('procedural_howto');
      setKeywordsText('');
      setCodeSnippetText('');
    }
  }, [isOpen, initialFaq, prefilledQuestion, categories]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const finalCategory =
      category === '__custom__'
        ? customCategory.trim() || 'General'
        : category;

    const keywords = keywordsText
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    onSave({
      id: initialFaq?.id,
      question: question.trim(),
      summary: summary.trim() || answer.trim().slice(0, 140),
      answer: answer.trim(),
      category: finalCategory,
      intent,
      keywords,
      codeSnippetText: codeSnippetText.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="faq-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="faq-modal-title" className="text-base font-semibold text-[#0F172A]">
            {initialFaq ? `Edit FAQ (${initialFaq.id})` : 'Add New FAQ'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label htmlFor="faq-question" className="block text-xs font-medium text-slate-700 mb-1.5">
              Question
            </label>
            <input
              id="faq-question"
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., How do I configure custom TLS certificates?"
              className="w-full text-sm text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="faq-category" className="block text-xs font-medium text-slate-700 mb-1.5">
                Category / Topic
              </label>
              <select
                id="faq-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-sm text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
              >
                {Array.from(new Set([...categories, 'Account & Security', 'Billing & Subscriptions', 'API & Webhooks', 'Data & Backups'])).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
                <option value="__custom__">+ New Category...</option>
              </select>
            </div>

            <div>
              <label htmlFor="faq-intent" className="block text-xs font-medium text-slate-700 mb-1.5">
                Primary Intent
              </label>
              <select
                id="faq-intent"
                value={intent}
                onChange={(e) => setIntent(e.target.value as FAQIntent)}
                className="w-full text-sm text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
              >
                {(Object.entries(INTENT_LABELS) as Array<[FAQIntent, string]>).map(
                  ([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          {category === '__custom__' && (
            <div>
              <label htmlFor="faq-custom-cat" className="block text-xs font-medium text-slate-700 mb-1.5">
                Custom Category Name
              </label>
              <input
                id="faq-custom-cat"
                type="text"
                required
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g., Shipping & Returns"
                className="w-full text-sm text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
              />
            </div>
          )}

          <div>
            <label htmlFor="faq-summary" className="block text-xs font-medium text-slate-700 mb-1.5">
              Quick Summary (Optional)
            </label>
            <input
              id="faq-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence summary shown in article headers"
              className="w-full text-sm text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="faq-answer" className="block text-xs font-medium text-slate-700 mb-1.5">
              Answer
            </label>
            <textarea
              id="faq-answer"
              required
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write the clear, verified answer the chatbot should return..."
              className="w-full text-sm text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="faq-keywords" className="block text-xs font-medium text-slate-700 mb-1.5">
              Keywords (Comma-separated for TF-IDF boost)
            </label>
            <input
              id="faq-keywords"
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="e.g., tls, ssl, certificate, egress, security"
              className="w-full text-sm text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="faq-code" className="block text-xs font-medium text-slate-700 mb-1.5">
              Code / CLI Example (Optional)
            </label>
            <textarea
              id="faq-code"
              rows={3}
              value={codeSnippetText}
              onChange={(e) => setCodeSnippetText(e.target.value)}
              placeholder="Optional config or code snippet..."
              className="w-full text-xs font-mono text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700"
            >
              {initialFaq ? 'Save Changes' : 'Save & Index FAQ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
