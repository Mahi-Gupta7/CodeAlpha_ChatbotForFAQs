import { useEffect, useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { ArticleView } from './components/ArticleView';
import { ChatView } from './components/ChatView';
import { CsvImportModal } from './components/CsvImportModal';
import { FaqModal } from './components/FaqModal';
import { LibraryView } from './components/LibraryView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { SEED_FAQS, SEED_KNOWLEDGE_GAPS } from './data/seedFaqs';
import { buildCorpusIndex, matchQueryToFaqs, preprocessText } from './nlp/engine';
import type {
  AppView,
  ChatMessage,
  FAQIntent,
  FAQItem,
  KnowledgeGap,
} from './types/faq';

const STORAGE_FAQS_KEY = 'faq_assist_faqs_v1';
const STORAGE_GAPS_KEY = 'faq_assist_gaps_v1';

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [faqs, setFaqs] = useState<FAQItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FAQS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return SEED_FAQS;
  });

  const [knowledgeGaps, setKnowledgeGaps] = useState<KnowledgeGap[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_GAPS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return SEED_KNOWLEDGE_GAPS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAQS_KEY, JSON.stringify(faqs));
    } catch {
      // ignore
    }
  }, [faqs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GAPS_KEY, JSON.stringify(knowledgeGaps));
    } catch {
      // ignore
    }
  }, [knowledgeGaps]);

  const [activeView, setActiveView] = useState<AppView>('chat');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Topics');
  const [threshold, setThreshold] = useState<number>(0.22);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Modal states
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null);
  const [draftQuestion, setDraftQuestion] = useState<string>('');
  const [resolvingGapId, setResolvingGapId] = useState<string | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);

  const corpusIndex = useMemo(() => buildCorpusIndex(faqs), [faqs]);

  const categories = useMemo(
    () => Array.from(new Set(faqs.map((f) => f.category))),
    [faqs]
  );

  const activeArticle = useMemo(
    () => faqs.find((f) => f.id === selectedArticleId) ?? null,
    [faqs, selectedArticleId]
  );

  const handleSendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const timestamp = formatTimeNow();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: trimmed,
      timestamp,
    };

    const trace = matchQueryToFaqs(trimmed, corpusIndex, {
      categoryFilter: selectedCategory,
      threshold,
      topK: 4,
    });

    const topCandidate = trace.candidates[0];
    const matchedFaq =
      trace.isConfidentMatch && topCandidate
        ? faqs.find((f) => f.id === topCandidate.faqId)
        : undefined;

    if (matchedFaq) {
      setFaqs((prev) =>
        prev.map((f) => (f.id === matchedFaq.id ? { ...f, reads: f.reads + 1 } : f))
      );
    } else {
      // Record unmatched query into Knowledge Gaps
      const normalized = trimmed.toLowerCase();
      setKnowledgeGaps((prev) => {
        const existing = prev.find((g) => g.query.toLowerCase() === normalized && !g.resolved);
        if (existing) {
          return prev.map((g) =>
            g.id === existing.id
              ? { ...g, occurrences: g.occurrences + 1, askedAt: 'Just now' }
              : g
          );
        }
        return [
          {
            id: `GAP-${Math.floor(200 + Math.random() * 799)}`,
            query: trimmed,
            topScore: topCandidate?.combinedScore ?? 0,
            closestFaqQuestion: topCandidate?.question,
            askedAt: 'Just now',
            occurrences: 1,
            resolved: false,
          },
          ...prev,
        ];
      });
    }

    const botMsg: ChatMessage = {
      id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'bot',
      text: matchedFaq
        ? matchedFaq.answer
        : `No FAQ matched "${trimmed}" above the ${Math.round(threshold * 100)}% confidence threshold. Try rephrasing your question, lowering the threshold in the NLP Inspector, or drafting a new FAQ for this topic.`,
      timestamp: formatTimeNow(),
      matchedFaq,
      trace,
      feedback: null,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
  };

  const handleFeedback = (messageId: string, feedback: 'helpful' | 'not_helpful') => {
    const targetMsg = messages.find((m) => m.id === messageId);
    if (!targetMsg || !targetMsg.matchedFaq) return;

    const prevFeedback = targetMsg.feedback;
    if (prevFeedback === feedback) return;

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, feedback } : m))
    );

    const faqId = targetMsg.matchedFaq.id;
    setFaqs((prev) =>
      prev.map((f) => {
        if (f.id !== faqId) return f;
        let helpfulCount = f.helpfulCount;
        let notHelpfulCount = f.notHelpfulCount;

        if (prevFeedback === 'helpful') helpfulCount = Math.max(0, helpfulCount - 1);
        if (prevFeedback === 'not_helpful') notHelpfulCount = Math.max(0, notHelpfulCount - 1);

        if (feedback === 'helpful') helpfulCount += 1;
        if (feedback === 'not_helpful') notHelpfulCount += 1;

        return { ...f, helpfulCount, notHelpfulCount };
      })
    );
  };

  const handleOpenArticle = (faqId: string) => {
    setSelectedArticleId(faqId);
    setActiveView('article');
  };

  const handleTestInChat = (question: string) => {
    setSelectedCategory('All Topics');
    setActiveView('chat');
    handleSendMessage(question);
  };

  const handleOpenAddFaq = (prefill = '', gapId: string | null = null) => {
    setEditingFaq(null);
    setDraftQuestion(prefill);
    setResolvingGapId(gapId);
    setIsFaqModalOpen(true);
  };

  const handleOpenEditFaq = (faq: FAQItem) => {
    setEditingFaq(faq);
    setDraftQuestion('');
    setResolvingGapId(null);
    setIsFaqModalOpen(true);
  };

  const handleSaveFaq = (data: {
    id?: string;
    question: string;
    summary: string;
    answer: string;
    category: string;
    intent: FAQIntent;
    keywords: string[];
    codeSnippetText?: string;
  }) => {
    const autoKeywords =
      data.keywords.length > 0
        ? data.keywords
        : preprocessText(data.question).filteredTokens.slice(0, 6);

    if (data.id) {
      setFaqs((prev) =>
        prev.map((f) =>
          f.id === data.id
            ? {
                ...f,
                question: data.question,
                summary: data.summary,
                answer: data.answer,
                category: data.category,
                intent: data.intent,
                keywords: autoKeywords,
                updatedAt: 'Just now',
                codeSnippet: data.codeSnippetText
                  ? {
                      language: 'text',
                      label: 'Example Snippet',
                      code: data.codeSnippetText,
                    }
                  : undefined,
              }
            : f
        )
      );
    } else {
      const newFaq: FAQItem = {
        id: `FAQ-${Math.floor(5000 + Math.random() * 4500)}`,
        question: data.question,
        summary: data.summary,
        answer: data.answer,
        category: data.category,
        intent: data.intent,
        keywords: autoKeywords,
        updatedAt: 'Just now',
        reads: 0,
        helpfulCount: 1,
        notHelpfulCount: 0,
        codeSnippet: data.codeSnippetText
          ? {
              language: 'text',
              label: 'Example Snippet',
              code: data.codeSnippetText,
            }
          : undefined,
      };
      setFaqs((prev) => [newFaq, ...prev]);

      if (resolvingGapId) {
        setKnowledgeGaps((prev) =>
          prev.map((g) => (g.id === resolvingGapId ? { ...g, resolved: true } : g))
        );
      } else {
        // Also resolve any gap matching this question
        const qLower = data.question.toLowerCase();
        setKnowledgeGaps((prev) =>
          prev.map((g) => (g.query.toLowerCase() === qLower ? { ...g, resolved: true } : g))
        );
      }
    }
    setResolvingGapId(null);
  };

  const handleDeleteFaq = (faqId: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== faqId));
    if (selectedArticleId === faqId) {
      setSelectedArticleId(null);
      setActiveView('library');
    }
  };

  const handleImportCsv = (newFaqs: FAQItem[], replaceExisting: boolean) => {
    if (replaceExisting) {
      setFaqs(newFaqs);
      setSelectedCategory('All Topics');
      setMessages([]);
    } else {
      setFaqs((prev) => [...newFaqs, ...prev]);
    }
  };

  const openGapsCount = knowledgeGaps.filter((g) => !g.resolved).length;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'article' && !activeArticle) return;
          setActiveView(view);
        }}
        faqCount={faqs.length}
        vocabSize={corpusIndex.vocabularySize}
        gapCount={openGapsCount}
        hasActiveArticle={Boolean(activeArticle)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen pb-16 lg:pb-0">
        <TopBar
          activeView={activeView}
          articleTitle={activeArticle?.id}
          onAddFaq={() => handleOpenAddFaq()}
          onOpenCsvImport={() => setIsCsvModalOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto flex flex-col min-h-0">
          {activeView === 'chat' && (
            <ChatView
              messages={messages}
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              onSendMessage={handleSendMessage}
              onClearChat={() => setMessages([])}
              onFeedback={handleFeedback}
              onOpenArticle={handleOpenArticle}
              onDraftFaqFromQuery={(q) => handleOpenAddFaq(q)}
              threshold={threshold}
              onThresholdChange={setThreshold}
            />
          )}

          {activeView === 'library' && (
            <LibraryView
              faqs={faqs}
              corpusIndex={corpusIndex}
              onOpenArticle={handleOpenArticle}
              onTestInChat={handleTestInChat}
              onEditFaq={handleOpenEditFaq}
              onDeleteFaq={handleDeleteFaq}
              onAddFaq={() => handleOpenAddFaq()}
              onOpenCsvImport={() => setIsCsvModalOpen(true)}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView
              faqs={faqs}
              messages={messages}
              knowledgeGaps={knowledgeGaps}
              corpusIndex={corpusIndex}
              onDraftGapFaq={(gap) => handleOpenAddFaq(gap.query, gap.id)}
              onOpenArticle={handleOpenArticle}
            />
          )}

          {activeView === 'article' && activeArticle && (
            <ArticleView
              faq={activeArticle}
              corpusIndex={corpusIndex}
              onBack={() => setActiveView('library')}
              onTestInChat={handleTestInChat}
              onEditFaq={handleOpenEditFaq}
            />
          )}
        </main>
      </div>

      <FaqModal
        isOpen={isFaqModalOpen}
        initialFaq={editingFaq}
        prefilledQuestion={draftQuestion}
        categories={categories}
        onClose={() => setIsFaqModalOpen(false)}
        onSave={handleSaveFaq}
      />

      <CsvImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onImport={handleImportCsv}
      />
    </div>
  );
}
