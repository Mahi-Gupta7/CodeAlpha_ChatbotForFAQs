import { Upload, X } from 'lucide-react';
import { useState } from 'react';
import { detectIntent, preprocessText } from '../nlp/engine';
import type { FAQItem } from '../types/faq';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (newFaqs: FAQItem[], replaceExisting: boolean) => void;
}

const SAMPLE_CSV = `question,answer,category,keywords
"What is your return policy for online orders?","You can return unused items in original packaging within 30 days of delivery for a full refund or instant store credit.","Returns & Refunds","return,refund,30 days,order,exchange"
"How long does express shipping take?","Express orders placed before 2 PM local time ship the same business day and arrive within 1 to 2 business days.","Shipping & Delivery","express,shipping,delivery,fast,transit"
"How can I track my package status?","Open Order History in your account or click the carrier tracking link in your shipment confirmation email.","Shipping & Delivery","track,package,shipment,status,carrier"
"Do you offer international customs DDP shipping?","Yes, orders to EU, UK, Canada, and Australia ship Delivered Duty Paid so all import taxes are calculated upfront at checkout.","Shipping & Delivery","international,customs,ddp,tax,duties"`;

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function CsvImportModal({ isOpen, onClose, onImport }: CsvImportModalProps) {
  const [csvText, setCsvText] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
        setError(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      setError('Provide a header row (question,answer,category,keywords) and at least one FAQ row.');
      return;
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const qIdx = headers.findIndex((h) => h.includes('question'));
    const aIdx = headers.findIndex((h) => h.includes('answer'));
    const cIdx = headers.findIndex((h) => h.includes('category') || h.includes('topic'));
    const kIdx = headers.findIndex((h) => h.includes('keyword') || h.includes('tag'));

    if (qIdx === -1 || aIdx === -1) {
      setError('CSV must include "question" and "answer" columns in the header row.');
      return;
    }

    const parsed: FAQItem[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const question = cols[qIdx]?.trim();
      const answer = cols[aIdx]?.trim();
      if (!question || !answer) continue;

      const category = (cIdx !== -1 && cols[cIdx]?.trim()) || 'Imported FAQs';
      const rawKeywords = kIdx !== -1 ? cols[kIdx] ?? '' : '';
      const prep = preprocessText(question);
      const keywords = rawKeywords
        ? rawKeywords.split(/[;|,]/).map((k) => k.trim().toLowerCase()).filter(Boolean)
        : prep.filteredTokens.slice(0, 5);
      const intentRes = detectIntent(question, prep.stems);

      parsed.push({
        id: `FAQ-${Math.floor(5000 + Math.random() * 4500)}`,
        question,
        summary: answer.length > 140 ? `${answer.slice(0, 137)}...` : answer,
        answer,
        category,
        intent: intentRes.intent,
        keywords,
        updatedAt: 'Just now',
        reads: 0,
        helpfulCount: 1,
        notHelpfulCount: 0,
      });
    }

    if (parsed.length === 0) {
      setError('No valid FAQ rows found.');
      return;
    }

    onImport(parsed, replaceExisting);
    setCsvText('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="csv-modal-title" className="text-base font-semibold text-[#0F172A]">
              Import FAQ Dataset (CSV)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Collect and index FAQs for any topic or product
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Upload .csv file</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                setCsvText(SAMPLE_CSV);
                setError(null);
              }}
              className="text-xs font-medium text-[#4F46E5] hover:underline"
            >
              Load sample E-Commerce CSV
            </button>
          </div>

          <div>
            <label htmlFor="csv-textarea" className="block text-xs font-medium text-slate-700 mb-1.5">
              CSV Content (columns: question, answer, category, keywords)
            </label>
            <textarea
              id="csv-textarea"
              rows={8}
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                setError(null);
              }}
              placeholder={SAMPLE_CSV}
              className="w-full text-xs font-mono text-[#0F172A] bg-slate-50 border border-slate-200 rounded-lg p-3.5 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => setReplaceExisting(e.target.checked)}
              className="rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
            />
            <span>Replace existing FAQ knowledge base instead of appending</span>
          </label>

          {error && (
            <p className="text-xs text-rose-600 font-medium" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={!csvText.trim()}
            className="px-4 py-2 text-xs font-medium text-white bg-[#4F46E5] rounded-lg hover:bg-indigo-700 disabled:opacity-40"
          >
            Import &amp; Re-index
          </button>
        </div>
      </div>
    </div>
  );
}
