import { FAQ, NLPInsight } from "../types";

export const STOP_WORDS = new Set([
  "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", 
  "yourself", "yourselves", "he", "him", "his", "himself", "she", "her", "hers", 
  "herself", "it", "its", "itself", "they", "them", "their", "theirs", "themselves", 
  "what", "which", "who", "whom", "this", "that", "these", "those", "am", "is", "are", 
  "was", "were", "be", "been", "being", "have", "has", "had", "having", "do", "does", 
  "did", "doing", "a", "an", "the", "and", "but", "if", "or", "because", "as", "until", 
  "while", "of", "at", "by", "for", "with", "about", "against", "between", "into", 
  "through", "during", "before", "after", "above", "below", "to", "from", "up", "down", 
  "in", "out", "on", "off", "over", "under", "again", "further", "then", "once", "here", 
  "there", "when", "where", "why", "how", "all", "any", "both", "each", "few", "more", 
  "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", 
  "than", "too", "very", "s", "t", "can", "will", "just", "don", "should", "now", "d", 
  "ll", "m", "o", "re", "ve", "y"
]);

/**
 * Split text into tokens by standardizing casing and removing punctuation.
 */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, " ") // Keep apostrophes for contractions
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

/**
 * Filter out common English stopwords from a token stream.
 */
export function filterStopwords(tokens: string[]): string[] {
  return tokens.filter((token) => !STOP_WORDS.has(token));
}

/**
 * A direct lightweight suffix-stripping Porter-like stemmer.
 * Strips plurals, gerunds, adverbial suffixes for educational visualization.
 */
export function stemWord(word: string): string {
  let w = word.trim().toLowerCase();
  if (w.length <= 2) return w;

  // Step 1: Plurals and ending 's'
  if (w.endsWith("sses")) {
    w = w.slice(0, -2); // caresses -> caress
  } else if (w.endsWith("ies")) {
    w = w.slice(0, -3) + "i"; // matches -> matchi, tries -> tri
  } else if (w.endsWith("ss")) {
    // do nothing to words ending in 'ss' (e.g., access, stress)
  } else if (w.endsWith("s") && !w.endsWith("us") && !w.endsWith("is") && !w.endsWith("as")) {
    w = w.slice(0, -1);
  }

  // Step 2: Gerunds/Conjugations
  if (w.endsWith("ingly")) {
    w = w.slice(0, -5);
  } else if (w.endsWith("ly")) {
    w = w.slice(0, -2);
  }

  if (w.endsWith("eed")) {
    w = w.slice(0, -1); // agreed -> agree
  } else if (w.endsWith("ed")) {
    w = w.slice(0, -2); // cleaned -> clean
  } else if (w.endsWith("ing")) {
    w = w.slice(0, -3); // tokenizing -> tokeniz
    // Simple double-consonant trim (e.g. running -> runn -> run)
    if (w.length > 3 && w[w.length - 1] === w[w.length - 2]) {
      const stops = "bdfglmnprstz";
      if (stops.includes(w[w.length - 1])) {
        w = w.slice(0, -1);
      }
    }
  }

  return w;
}

/**
 * Process a text string through the full NLP pipeline.
 * Returns both the original representation and the clean/stemmed tokens.
 */
export function preprocessPipeline(text: string): {
  tokens: string[];
  cleanTokens: string[];
  stemmedTokens: string[];
} {
  const ts = tokenize(text);
  const clean = filterStopwords(ts);
  const stemmed = clean.map(stemWord);
  return {
    tokens: ts,
    cleanTokens: clean,
    stemmedTokens: stemmed,
  };
}

/**
 * Direct cosine similarity between two numeric vectors.
 */
export function calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

/**
 * Core FAQ Matcher class. Uses TF-IDF representation and cosine similarity.
 */
export class FAQMatchingEngine {
  private faqs: FAQ[] = [];
  private vocab: string[] = []; // Stemmed vocabulary list
  private idfMap: Map<string, number> = new Map();
  private faqVectors: Map<string, number[]> = new Map(); // id -> vector weights

  constructor(faqs: FAQ[]) {
    this.updateBaseData(faqs);
  }

  public updateBaseData(faqs: FAQ[]) {
    this.faqs = faqs;
    
    // 1. Run pipeline on all FAQ questions
    const allDocsTokens: string[][] = [];
    faqs.forEach(faq => {
      const prep = preprocessPipeline(faq.question);
      faq.tokens = prep.cleanTokens;
      faq.stemmed = prep.stemmedTokens;
      allDocsTokens.push(prep.stemmedTokens);
    });

    // 2. Build vocab (set of all unique stemmed tokens across all questions)
    const vocabSet = new Set<string>();
    allDocsTokens.forEach(tokens => {
      tokens.forEach(t => vocabSet.add(t));
    });
    this.vocab = Array.from(vocabSet).sort();

    // 3. Compute Inverse Document Frequency (IDF)
    // Smooth formulation: idf(t) = log( (1 + total_documents) / (1 + doc_frequency(t)) ) + 1
    const totalDocs = allDocsTokens.length;
    this.idfMap.clear();
    
    this.vocab.forEach(term => {
      const docFreq = allDocsTokens.filter(doc => doc.includes(term)).length;
      const idf = Math.log((1 + totalDocs) / (1 + docFreq)) + 1;
      this.idfMap.set(term, idf);
    });

    // 4. Compute TF-IDF Vectors for all FAQS
    this.faqVectors.clear();
    faqs.forEach(faq => {
      const vec = this.createTfIdfVector(faq.stemmed || []);
      this.faqVectors.set(faq.id, vec);
    });
  }

  /**
   * Helper to construct a TF-IDF weight vector for a list of tokens based on active vocab/IDF
   */
  private createTfIdfVector(docTokens: string[]): number[] {
    const termCounts = new Map<string, number>();
    docTokens.forEach(token => {
      termCounts.set(token, (termCounts.get(token) || 0) + 1);
    });

    return this.vocab.map(term => {
      const count = termCounts.get(term) || 0;
      if (count === 0) return 0;
      
      // TF term count normalized (e.g. log scaling or pure raw count. Let's use standard count for simple demo)
      const tf = count;
      const idf = this.idfMap.get(term) || 0;
      return tf * idf;
    });
  }

  /**
   * Matches a raw user question against all active FAQs.
   * Calculates similarity scores and gathers full state logs for the UI insights panel.
   */
  public matchQuestion(userInput: string, threshold: number = 0.25): {
    bestMatch: FAQ | null;
    score: number;
    insight: NLPInsight;
  } {
    // 1. Preprocess user query
    const prep = preprocessPipeline(userInput);
    const userStemmed = prep.stemmedTokens;

    // 2. Vectorize user query
    const userVec = this.createTfIdfVector(userStemmed);

    // 3. Calculate similarities for each FAQ doc
    const matchesLog: {
      faqId: string;
      question: string;
      similarityScore: number;
      faqVector: number[];
      matchedTerms: string[];
    }[] = [];

    this.faqs.forEach(faq => {
      const faqVec = this.faqVectors.get(faq.id) || Array(this.vocab.length).fill(0);
      const similarity = calculateCosineSimilarity(userVec, faqVec);

      // Identify which actual stemmed terms matched
      const matchedTerms = userStemmed.filter(term => faq.stemmed?.includes(term));

      matchesLog.push({
        faqId: faq.id,
        question: faq.question,
        similarityScore: similarity,
        faqVector: faqVec,
        matchedTerms,
      });
    });

    // Sort matches by similarity score descending
    matchesLog.sort((a, b) => b.similarityScore - a.similarityScore);

    // Get best match
    const bestMatchLog = matchesLog[0];
    const bestMatchIndex = this.faqs.findIndex(f => f.id === bestMatchLog?.faqId);
    const bestScore = bestMatchLog ? bestMatchLog.similarityScore : 0;

    let matchedFAQ: FAQ | null = null;
    if (bestMatchLog && bestScore >= threshold) {
      matchedFAQ = this.faqs.find(f => f.id === bestMatchLog.faqId) || null;
    }

    const insight: NLPInsight = {
      userInput,
      tokens: prep.tokens,
      filteredTokens: prep.cleanTokens,
      stemmedTokens: prep.stemmedTokens,
      vocab: this.vocab,
      userVector: userVec,
      matches: matchesLog,
      bestMatchIndex,
      bestMatchScore: bestScore,
      thresholdApplied: threshold,
    };

    return {
      bestMatch: matchedFAQ,
      score: bestScore,
      insight,
    };
  }
}
