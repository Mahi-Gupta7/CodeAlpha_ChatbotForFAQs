import type {
  CandidateMatch,
  FAQIntent,
  FAQItem,
  NLPPipelineTrace,
  StemPair,
} from '../types/faq';

// Standard English stop-words modeled on NLTK / SpaCy stop-word corpora
export const STOP_WORDS = new Set<string>([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and',
  'any', 'are', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below',
  'between', 'both', 'but', 'by', 'can', 'could', 'did', 'do', 'does', 'doing',
  'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has',
  'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself',
  'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just',
  'me', 'more', 'most', 'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off',
  'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over',
  'own', 'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the',
  'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very',
  'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom',
  'why', 'will', 'with', 'would', 'you', 'your', 'yours', 'yourself', 'yourselves',
  'please', 'tell', 'need', 'want', 'know', 'get', 'make', 'use', 'using',
]);

// Contraction expansion rules for text normalization
const CONTRACTIONS: Record<string, string> = {
  "can't": 'can not',
  "won't": 'will not',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
  "wouldn't": 'would not',
  "couldn't": 'could not',
  "shouldn't": 'should not',
  "what's": 'what is',
  "how's": 'how is',
  "where's": 'where is',
  "who's": 'who is',
  "it's": 'it is',
  "that's": 'that is',
  "there's": 'there is',
  "i'm": 'i am',
  "we're": 'we are',
  "you're": 'you are',
  "they're": 'they are',
  "i've": 'i have',
  "we've": 'we have',
  "you've": 'you have',
  "i'll": 'i will',
  "we'll": 'we will',
  "you'll": 'you will',
};

// Domain-aware lemma & synonym normalization map (SpaCy-style lemmatization)
const LEMMA_MAP: Record<string, string> = {
  migrating: 'migrate',
  migrated: 'migrate',
  migration: 'migrate',
  moving: 'migrate',
  move: 'migrate',
  transfer: 'migrate',
  transferring: 'migrate',
  rotating: 'rotate',
  rotated: 'rotate',
  rotation: 'rotate',
  roll: 'rotate',
  rolling: 'rotate',
  keys: 'key',
  tokens: 'token',
  secrets: 'secret',
  credentials: 'credential',
  webhooks: 'webhook',
  breaking: 'break',
  broken: 'break',
  breaks: 'break',
  downtime: 'downtime',
  uninterrupted: 'uninterrupted',
  invoices: 'invoice',
  receipts: 'invoice',
  receipt: 'invoice',
  bills: 'bill',
  billing: 'bill',
  charges: 'charge',
  charged: 'charge',
  charging: 'charge',
  refunds: 'refund',
  refunded: 'refund',
  refunding: 'refund',
  subscriptions: 'subscription',
  subscribed: 'subscription',
  plans: 'plan',
  cancelling: 'cancel',
  canceled: 'cancel',
  cancelled: 'cancel',
  backups: 'backup',
  backing: 'backup',
  restoring: 'restore',
  restored: 'restore',
  recovery: 'recover',
  recovering: 'recover',
  recovered: 'recover',
  databases: 'database',
  db: 'database',
  failovers: 'failover',
  failing: 'fail',
  failed: 'fail',
  failures: 'fail',
  failure: 'fail',
  retries: 'retry',
  retrying: 'retry',
  retried: 'retry',
  certificates: 'certificate',
  certs: 'certificate',
  cert: 'certificate',
  tls: 'tls',
  ssl: 'tls',
  inviting: 'invite',
  invited: 'invite',
  invites: 'invite',
  members: 'member',
  teammates: 'member',
  users: 'user',
  seats: 'seat',
  permissions: 'permission',
  roles: 'role',
  regions: 'region',
  regional: 'region',
  zones: 'region',
  workspaces: 'workspace',
  organizations: 'organization',
  orgs: 'organization',
  org: 'organization',
  configured: 'configure',
  configuring: 'configure',
  configuration: 'configure',
  setup: 'setup',
  setting: 'setup',
  settings: 'setup',
  automated: 'automate',
  automatic: 'automate',
  automatically: 'automate',
  triggers: 'trigger',
  triggered: 'trigger',
  triggering: 'trigger',
  downloading: 'download',
  downloaded: 'download',
  downloads: 'download',
  exported: 'export',
  exporting: 'export',
  taxes: 'tax',
  vat: 'vat',
  limits: 'limit',
  throttling: 'throttle',
  throttled: 'throttle',
  authenticating: 'authenticate',
  authentication: 'authenticate',
  login: 'login',
  signin: 'login',
  passwords: 'password',
  resetting: 'reset',
  enterprise: 'enterprise',
  annual: 'annual',
  yearly: 'annual',
  monthly: 'monthly',
  prepaid: 'prepaid',
};

/**
 * Lightweight algorithmic Porter-style English stemmer applied after lemmatization.
 */
export function stemWord(word: string): string {
  if (word.length <= 2) return word;
  const lemma = LEMMA_MAP[word];
  if (lemma) return lemma;

  let w = word;

  // Step 1a: plurals & past participles
  if (w.endsWith('sses')) w = w.slice(0, -2);
  else if (w.endsWith('ies') && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith('ss')) {
    // keep 'ss' (e.g., access, address)
  } else if (w.endsWith('s') && w.length > 3) {
    w = w.slice(0, -1);
  }

  // Step 1b: -ing / -ed
  if (w.endsWith('ing') && w.length > 5) {
    w = w.slice(0, -3);
    if (w.endsWith('at') || w.endsWith('bl') || w.endsWith('iz')) w += 'e';
    else if (w.length > 2 && w[w.length - 1] === w[w.length - 2] && !/[lsz]/.test(w[w.length - 1])) {
      w = w.slice(0, -1);
    }
  } else if (w.endsWith('ed') && w.length > 4) {
    w = w.slice(0, -2);
    if (w.endsWith('at') || w.endsWith('bl') || w.endsWith('iz')) w += 'e';
  }

  // Step 2: common derivational suffixes
  const suffixes: Array<[string, string]> = [
    ['ational', 'ate'],
    ['tional', 'tion'],
    ['ization', 'ize'],
    ['fulness', 'ful'],
    ['ousness', 'ous'],
    ['iveness', 'ive'],
    ['iveness', 'ive'],
    ['ement', ''],
    ['ment', ''],
    ['ness', ''],
    ['able', ''],
    ['ible', ''],
    ['ally', 'al'],
    ['ity', ''],
    ['ly', ''],
  ];

  for (const [suffix, replacement] of suffixes) {
    if (w.endsWith(suffix) && w.length - suffix.length >= 3) {
      w = w.slice(0, -suffix.length) + replacement;
      break;
    }
  }

  return LEMMA_MAP[w] ?? w;
}

/**
 * Cleans and normalizes raw text: lowercases, expands contractions, strips URLs/punctuation.
 */
export function cleanText(raw: string): string {
  let text = raw.toLowerCase().trim();
  // Remove URLs
  text = text.replace(/https?:\/\/\S+/g, ' ');
  // Normalize apostrophes
  text = text.replace(/[\u2018\u2019]/g, "'");
  // Expand contractions
  for (const [contraction, expansion] of Object.entries(CONTRACTIONS)) {
    const escaped = contraction.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    text = text.replace(new RegExp(`\\b${escaped}\\b`, 'g'), expansion);
  }
  // Keep alphanumeric, hyphens inside compound words split into spaces, preserve numbers like 429
  text = text.replace(/[^a-z0-9\s]/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

export interface TokenizationResult {
  cleanedText: string;
  rawTokens: string[];
  stopWordsRemoved: string[];
  filteredTokens: string[];
  stemmedPairs: StemPair[];
  stems: string[];
}

/**
 * Full NLTK/SpaCy-equivalent preprocessing pipeline for any text string.
 */
export function preprocessText(raw: string): TokenizationResult {
  const cleanedText = cleanText(raw);
  const rawTokens = cleanedText ? cleanedText.split(' ').filter(Boolean) : [];
  const stopWordsRemoved: string[] = [];
  const filteredTokens: string[] = [];
  const stemmedPairs: StemPair[] = [];
  const stems: string[] = [];

  for (const tok of rawTokens) {
    const isStop = STOP_WORDS.has(tok) || (tok.length === 1 && !/\d/.test(tok));
    if (isStop) {
      stopWordsRemoved.push(tok);
      stemmedPairs.push({ original: tok, stem: tok, isStopWord: true });
    } else {
      const stem = stemWord(tok);
      filteredTokens.push(tok);
      stemmedPairs.push({ original: tok, stem, isStopWord: false });
      stems.push(stem);
    }
  }

  return {
    cleanedText,
    rawTokens,
    stopWordsRemoved,
    filteredTokens,
    stemmedPairs,
    stems,
  };
}

/**
 * Classifies query intent using lexical patterns and domain cues.
 */
export function detectIntent(rawQuery: string, stems: string[]): { intent: FAQIntent; confidence: number } {
  const q = rawQuery.toLowerCase();
  const stemSet = new Set(stems);

  const scores: Record<FAQIntent, number> = {
    procedural_howto: 0,
    troubleshooting: 0,
    billing_pricing: 0,
    security_auth: 0,
    api_integration: 0,
    data_migration: 0,
    account_access: 0,
    general_info: 0.15,
  };

  if (/\b(how|steps|setup|configure|set up|create|enable|rotate|add)\b/.test(q)) {
    scores.procedural_howto += 0.45;
  }
  if (/\b(error|fail|failed|failing|broken|break|429|401|500|issue|troubleshoot|not working|retry|timeout)\b/.test(q) || stemSet.has('fail') || stemSet.has('break')) {
    scores.troubleshooting += 0.55;
  }
  if (/\b(bill|billing|invoice|vat|tax|refund|price|pricing|cost|plan|subscription|annual|prepaid|seat|payment|credit)\b/.test(q) || stemSet.has('invoice') || stemSet.has('bill') || stemSet.has('refund')) {
    scores.billing_pricing += 0.7;
  }
  if (/\b(sso|okta|azure|saml|tls|ssl|cert|certificate|key|token|secret|auth|security|encrypt|password|mfa|2fa)\b/.test(q) || stemSet.has('key') || stemSet.has('tls') || stemSet.has('sso')) {
    scores.security_auth += 0.65;
  }
  if (/\b(api|webhook|endpoint|sdk|cli|rate|limit|header|hmac|payload|middleware|trigger)\b/.test(q) || stemSet.has('webhook') || stemSet.has('api')) {
    scores.api_integration += 0.65;
  }
  if (/\b(migrate|migration|region|workspace|backup|restore|failover|multi-region|replicate|export|snapshot|retention)\b/.test(q) || stemSet.has('migrate') || stemSet.has('backup') || stemSet.has('failover')) {
    scores.data_migration += 0.68;
  }
  if (/\b(invite|member|team|user|role|permission|admin|access|remove)\b/.test(q) || stemSet.has('invite') || stemSet.has('member') || stemSet.has('role')) {
    scores.account_access += 0.65;
  }

  let bestIntent: FAQIntent = 'general_info';
  let bestScore = 0;
  let total = 0;

  for (const [intent, score] of Object.entries(scores) as Array<[FAQIntent, number]>) {
    total += score;
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  const confidence = total > 0 ? Math.min(0.98, Math.max(0.35, bestScore / Math.max(1, total * 0.65))) : 0.5;
  return { intent: bestIntent, confidence };
}

/**
 * Character bigram Dice coefficient for typo tolerance & fuzzy matching.
 */
function charBigrams(str: string): Set<string> {
  const s = str.replace(/\s+/g, ' ').trim();
  const grams = new Set<string>();
  if (s.length < 2) {
    if (s.length === 1) grams.add(s);
    return grams;
  }
  for (let i = 0; i < s.length - 1; i++) {
    grams.add(s.slice(i, i + 2));
  }
  return grams;
}

function bigramDiceSimilarity(a: string, b: string): number {
  const gramsA = charBigrams(a);
  const gramsB = charBigrams(b);
  if (gramsA.size === 0 || gramsB.size === 0) return 0;
  let intersection = 0;
  for (const g of gramsA) {
    if (gramsB.has(g)) intersection++;
  }
  return (2 * intersection) / (gramsA.size + gramsB.size);
}

export interface CorpusIndex {
  faqs: FAQItem[];
  idf: Map<string, number>;
  docVectors: Map<string, Map<string, number>>;
  docNorms: Map<string, number>;
  docStems: Map<string, Set<string>>;
  vocabularySize: number;
  avgTokensPerFaq: number;
  topCorpusTerms: Array<{ term: string; df: number; idf: number }>;
}

/**
 * Builds a field-weighted TF-IDF vector index over the entire FAQ collection.
 * Question terms carry 2.2x weight, keywords 1.8x, summary/answer 0.7x.
 */
export function buildCorpusIndex(faqs: FAQItem[]): CorpusIndex {
  const docFreq = new Map<string, number>();
  const rawDocTermWeights = new Map<string, Map<string, number>>();
  const docStems = new Map<string, Set<string>>();
  let totalTokenCount = 0;

  for (const faq of faqs) {
    const qPrep = preprocessText(faq.question);
    const kPrep = preprocessText(faq.keywords.join(' '));
    const aPrep = preprocessText(`${faq.summary} ${faq.answer}`);

    const termWeights = new Map<string, number>();
    const uniqueStems = new Set<string>();

    const addWeighted = (tokens: string[], weight: number) => {
      for (const t of tokens) {
        termWeights.set(t, (termWeights.get(t) ?? 0) + weight);
        uniqueStems.add(t);
      }
    };

    addWeighted(qPrep.stems, 2.2);
    addWeighted(kPrep.stems, 1.8);
    addWeighted(aPrep.stems, 0.7);

    // Add stem bigrams from question for phrase precision (e.g. "api_key", "vat_invoice")
    for (let i = 0; i < qPrep.stems.length - 1; i++) {
      const bigram = `${qPrep.stems[i]}_${qPrep.stems[i + 1]}`;
      termWeights.set(bigram, (termWeights.get(bigram) ?? 0) + 1.5);
      uniqueStems.add(bigram);
    }

    totalTokenCount += qPrep.stems.length + aPrep.stems.length;
    rawDocTermWeights.set(faq.id, termWeights);
    docStems.set(faq.id, uniqueStems);

    for (const term of uniqueStems) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }

  const N = Math.max(1, faqs.length);
  const idf = new Map<string, number>();
  for (const [term, df] of docFreq.entries()) {
    // Smoothed IDF
    idf.set(term, Math.log((N + 1) / (df + 1)) + 1);
  }

  const docVectors = new Map<string, Map<string, number>>();
  const docNorms = new Map<string, number>();

  for (const faq of faqs) {
    const weights = rawDocTermWeights.get(faq.id) ?? new Map<string, number>();
    const vec = new Map<string, number>();
    let normSq = 0;

    for (const [term, tfWeight] of weights.entries()) {
      const tf = 1 + Math.log(tfWeight);
      const tfidf = tf * (idf.get(term) ?? 1);
      vec.set(term, tfidf);
      normSq += tfidf * tfidf;
    }

    docVectors.set(faq.id, vec);
    docNorms.set(faq.id, Math.sqrt(normSq));
  }

  const topCorpusTerms = Array.from(docFreq.entries())
    .filter(([term]) => !term.includes('_'))
    .map(([term, df]) => ({
      term,
      df,
      idf: Number((idf.get(term) ?? 1).toFixed(3)),
    }))
    .sort((a, b) => b.df - a.df || b.idf - a.idf)
    .slice(0, 18);

  return {
    faqs,
    idf,
    docVectors,
    docNorms,
    docStems,
    vocabularySize: docFreq.size,
    avgTokensPerFaq: faqs.length > 0 ? Math.round(totalTokenCount / faqs.length) : 0,
    topCorpusTerms,
  };
}

/**
 * Matches a user query against the FAQ corpus using TF-IDF Cosine Similarity + Intent Matching + Fuzzy Bigrams.
 */
export function matchQueryToFaqs(
  query: string,
  index: CorpusIndex,
  options?: {
    categoryFilter?: string;
    threshold?: number;
    topK?: number;
  }
): NLPPipelineTrace {
  const start = performance.now();
  const threshold = options?.threshold ?? 0.22;
  const topK = options?.topK ?? 5;

  const prep = preprocessText(query);
  const intentResult = detectIntent(query, prep.stems);

  // Build query TF-IDF vector
  const queryTf = new Map<string, number>();
  for (const stem of prep.stems) {
    queryTf.set(stem, (queryTf.get(stem) ?? 0) + 1);
  }
  for (let i = 0; i < prep.stems.length - 1; i++) {
    const bigram = `${prep.stems[i]}_${prep.stems[i + 1]}`;
    queryTf.set(bigram, (queryTf.get(bigram) ?? 0) + 0.8);
  }

  const queryVec = new Map<string, number>();
  let queryNormSq = 0;

  for (const [term, count] of queryTf.entries()) {
    const tf = 1 + Math.log(count);
    const termIdf = index.idf.get(term) ?? Math.log((index.faqs.length + 1) / 1) + 1;
    const w = tf * termIdf;
    queryVec.set(term, w);
    queryNormSq += w * w;
  }
  const queryNorm = Math.sqrt(queryNormSq);

  const queryVectorTopTerms = Array.from(queryVec.entries())
    .filter(([term]) => !term.includes('_'))
    .map(([term, weight]) => ({ term, weight: Number(weight.toFixed(3)) }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 8);

  const pool =
    options?.categoryFilter && options.categoryFilter !== 'All Topics'
      ? index.faqs.filter((f) => f.category === options.categoryFilter)
      : index.faqs;

  const candidates: CandidateMatch[] = [];

  for (const faq of pool) {
    const docVec = index.docVectors.get(faq.id);
    const docNorm = index.docNorms.get(faq.id) ?? 0;

    let dot = 0;
    const matchedTerms: string[] = [];

    if (docVec && queryNorm > 0 && docNorm > 0) {
      for (const [term, qWeight] of queryVec.entries()) {
        const dWeight = docVec.get(term);
        if (dWeight !== undefined) {
          dot += qWeight * dWeight;
          if (!term.includes('_')) {
            matchedTerms.push(term);
          }
        }
      }
    }

    const cosineScore = queryNorm > 0 && docNorm > 0 ? dot / (queryNorm * docNorm) : 0;

    // Intent alignment score
    let intentScore = 0;
    if (faq.intent === intentResult.intent) {
      intentScore = intentResult.confidence;
    } else if (
      (faq.intent === 'api_integration' && intentResult.intent === 'security_auth') ||
      (faq.intent === 'security_auth' && intentResult.intent === 'api_integration') ||
      (faq.intent === 'procedural_howto' && (intentResult.intent === 'security_auth' || intentResult.intent === 'data_migration'))
    ) {
      intentScore = 0.35;
    }

    // Fuzzy character-bigram overlap against the FAQ question (catches minor typos)
    const fuzzyScore = bigramDiceSimilarity(prep.cleanedText, cleanText(faq.question));

    // Hybrid combined score (normalized to [0, 1])
    // Cosine similarity is dominant; intent & fuzzy refine ranking and boost true matches
    const combinedRaw = cosineScore * 0.74 + fuzzyScore * 0.16 + intentScore * 0.10;
    // Scale slightly when direct stem overlap exists so strong matches read cleanly in 70-98% range
    const overlapBoost = matchedTerms.length >= 2 ? Math.min(0.18, matchedTerms.length * 0.045) : 0;
    const combinedScore = Math.min(0.99, combinedRaw + (cosineScore > 0.15 ? overlapBoost : 0));

    candidates.push({
      faqId: faq.id,
      question: faq.question,
      category: faq.category,
      intent: faq.intent,
      cosineScore: Number(cosineScore.toFixed(4)),
      intentScore: Number(intentScore.toFixed(4)),
      fuzzyScore: Number(fuzzyScore.toFixed(4)),
      combinedScore: Number(combinedScore.toFixed(4)),
      matchedTerms: Array.from(new Set(matchedTerms)),
    });
  }

  candidates.sort((a, b) => b.combinedScore - a.combinedScore);
  const topCandidates = candidates.slice(0, topK);
  const best = topCandidates[0];
  const isConfidentMatch = Boolean(best && best.combinedScore >= threshold && best.cosineScore > 0.06);

  const processingTimeMs = Math.max(0.2, Number((performance.now() - start).toFixed(2)));

  return {
    rawQuery: query,
    cleanedText: prep.cleanedText,
    rawTokens: prep.rawTokens,
    stopWordsRemoved: prep.stopWordsRemoved,
    filteredTokens: prep.filteredTokens,
    stemmedTokens: prep.stemmedPairs,
    detectedIntent: intentResult.intent,
    intentConfidence: Number(intentResult.confidence.toFixed(2)),
    queryVectorTopTerms,
    candidates: topCandidates,
    thresholdUsed: threshold,
    isConfidentMatch,
    processingTimeMs,
  };
}

/**
 * Extracts top TF-IDF profile terms for a single FAQ document (for Article Details NLP view).
 */
export function getFaqVectorProfile(faq: FAQItem, index: CorpusIndex): {
  stems: string[];
  topWeightedTerms: Array<{ term: string; weight: number }>;
} {
  const prep = preprocessText(`${faq.question} ${faq.keywords.join(' ')}`);
  const docVec = index.docVectors.get(faq.id);
  const topWeightedTerms = docVec
    ? Array.from(docVec.entries())
        .filter(([term]) => !term.includes('_'))
        .map(([term, weight]) => ({ term, weight: Number(weight.toFixed(3)) }))
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 10)
    : [];

  return {
    stems: Array.from(new Set(prep.stems)),
    topWeightedTerms,
  };
}

export const INTENT_LABELS: Record<FAQIntent, string> = {
  procedural_howto: 'How-To / Configuration',
  troubleshooting: 'Troubleshooting & Errors',
  billing_pricing: 'Billing & Pricing',
  security_auth: 'Security & Authentication',
  api_integration: 'API & Webhooks',
  data_migration: 'Data & Infrastructure',
  account_access: 'Accounts & Permissions',
  general_info: 'General Information',
};
