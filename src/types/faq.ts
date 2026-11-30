export type FAQCategory =
  | 'Account & Security'
  | 'Billing & Subscriptions'
  | 'API & Webhooks'
  | 'Data & Backups'
  | string;

export type FAQIntent =
  | 'procedural_howto'
  | 'troubleshooting'
  | 'billing_pricing'
  | 'security_auth'
  | 'api_integration'
  | 'data_migration'
  | 'account_access'
  | 'general_info';

export interface FAQStep {
  title: string;
  description: string;
}

export interface FAQItem {
  id: string;
  question: string;
  summary: string;
  answer: string;
  steps?: FAQStep[];
  codeSnippet?: {
    language: string;
    label: string;
    code: string;
  };
  category: FAQCategory;
  intent: FAQIntent;
  keywords: string[];
  updatedAt: string;
  reads: number;
  helpfulCount: number;
  notHelpfulCount: number;
}

export interface StemPair {
  original: string;
  stem: string;
  isStopWord: boolean;
}

export interface CandidateMatch {
  faqId: string;
  question: string;
  category: string;
  intent: FAQIntent;
  cosineScore: number;
  intentScore: number;
  fuzzyScore: number;
  combinedScore: number;
  matchedTerms: string[];
}

export interface NLPPipelineTrace {
  rawQuery: string;
  cleanedText: string;
  rawTokens: string[];
  stopWordsRemoved: string[];
  filteredTokens: string[];
  stemmedTokens: StemPair[];
  detectedIntent: FAQIntent;
  intentConfidence: number;
  queryVectorTopTerms: Array<{ term: string; weight: number }>;
  candidates: CandidateMatch[];
  thresholdUsed: number;
  isConfidentMatch: boolean;
  processingTimeMs: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: string;
  matchedFaq?: FAQItem;
  trace?: NLPPipelineTrace;
  feedback?: 'helpful' | 'not_helpful' | null;
  escalated?: boolean;
}

export interface KnowledgeGap {
  id: string;
  query: string;
  topScore: number;
  closestFaqQuestion?: string;
  askedAt: string;
  occurrences: number;
  resolved: boolean;
}

export type AppView = 'chat' | 'library' | 'analytics' | 'article';
