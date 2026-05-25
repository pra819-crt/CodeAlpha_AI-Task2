export interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
  tokens?: string[];
  stemmed?: string[];
}

export interface NLPInsight {
  userInput: string;
  tokens: string[];
  filteredTokens: string[];
  stemmedTokens: string[];
  vocab: string[];
  userVector: number[];
  matches: {
    faqId: string;
    question: string;
    similarityScore: number;
    faqVector: number[];
    matchedTerms: string[];
  }[];
  bestMatchIndex: number;
  bestMatchScore: number;
  thresholdApplied: number;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  isFallback?: boolean;
  isGemini?: boolean;
  score?: number;
  nlpInsight?: NLPInsight;
  isStreaming?: boolean;
}

export interface DatasetTopic {
  id: string;
  name: string;
  icon: string;
  description: string;
  faqs: FAQ[];
}
