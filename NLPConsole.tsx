import { NLPInsight } from "../types";
import { 
  Cpu, 
  Terminal, 
  ChevronRight, 
  TrendingUp, 
  AlertCircle,
  HelpCircle,
  Code
} from "lucide-react";

interface NLPConsoleProps {
  insight: NLPInsight | undefined;
}

export default function NLPConsole({ insight }: NLPConsoleProps) {
  if (!insight) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white border border-[#E2E8F0] rounded-xl h-full min-h-[400px] text-center shadow-sm" id="nlp-console-empty">
        <Cpu className="w-8 h-8 text-slate-300 animate-pulse mb-3" />
        <h3 className="text-sm font-semibold text-[#475569]">Computational NLP Console</h3>
        <p className="text-xs text-[#64748B] max-w-xs mt-1 leading-normal">
          Send a query to the Chatbot to visualize advanced tokenization, vocabulary matrix projections, and mathematical similarities in real-time.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden text-left" id="nlp-console-active">
      {/* Console Header */}
      <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-semibold text-[#1E293B] tracking-tight">AI & NLP Processing Pipeline</h2>
        </div>
        <span className="text-[10px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200">
          State Insights Enabled
        </span>
      </div>

      <div className="p-4 space-y-5 overflow-y-auto max-h-[660px]">
        {/* Step 1: Query NLP Pipeline */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-[#6366F1] uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1]"></span>
            Pipeline Phase 1: Text Tokenization
          </h3>
          <div className="p-3 bg-[#F8FAFC] rounded-lg space-y-3 font-mono text-xs border border-[#E2E8F0]">
            <div>
              <span className="text-[#64748B] font-semibold text-[10px] uppercase tracking-wider block">Raw Input:</span>
              <p className="text-[#1E293B] mt-1 font-sans">"{insight.userInput}"</p>
            </div>

            <div className="border-t border-[#E2E8F0] pt-2.5">
              <span className="text-[#64748B] font-semibold text-[10px] uppercase tracking-wider block">Tokenized (Downcase & Scrub Punctuation):</span>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {insight.tokens.length === 0 ? (
                  <span className="text-slate-400 font-sans italic">None</span>
                ) : (
                  insight.tokens.map((token, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-[#475569] border border-slate-200 rounded">
                      {token}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-2.5">
              <span className="text-[#64748B] font-semibold text-[10px] uppercase tracking-wider block">Stop-Words Filtered:</span>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {insight.filteredTokens.length === 0 ? (
                  <span className="text-slate-400 font-sans italic">No terms filtered</span>
                ) : (
                  insight.filteredTokens.map((token, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/15 rounded">
                      {token}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-2.5">
              <span className="text-[#64748B] font-semibold text-[10px] uppercase tracking-wider block">Suffix Stemmed (Normalized Keywords):</span>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {insight.stemmedTokens.length === 0 ? (
                  <span className="text-slate-400 font-sans italic">None</span>
                ) : (
                  insight.stemmedTokens.map((token, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded font-bold">
                      {token}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Vocabulary Matrix & Dimensional Vector */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-550"></span>
            Pipeline Phase 2: Dimensional Vector Map
          </h3>
          <div className="p-3 bg-[#F8FAFC] rounded-lg space-y-2 border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#475569]">Vocabulary Size (N dimensions):</span>
              <span className="font-mono font-bold text-indigo-600">{insight.vocab.length} terms</span>
            </div>
            
            {/* Horizontal scroll vocabulary terms */}
            <div className="max-h-24 overflow-y-auto border border-[#E2E8F0] rounded p-1.5 bg-white text-[10px] font-mono flex flex-wrap gap-1 custom-scrollbar">
              {insight.vocab.map((term, i) => {
                const isUserTerm = insight.stemmedTokens.includes(term);
                return (
                  <span 
                    key={i} 
                    className={`px-1 py-0.5 rounded transition-all ${
                      isUserTerm 
                        ? "bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20 font-bold scale-[1.02]" 
                        : "text-slate-400 bg-slate-50 border border-slate-100"
                    }`}
                  >
                    {term}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 3: TF-IDF Cosine Similarity Matches */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Pipeline Phase 3: Mathematical Similarity
          </h3>
          
          <div className="space-y-2">
            {insight.matches.slice(0, 5).map((match, idx) => {
              const isThresholdPassed = match.similarityScore >= insight.thresholdApplied;
              const isFirstAndValid = idx === 0 && isThresholdPassed;
              
              return (
                <div 
                  key={match.faqId}
                  className={`p-3 rounded-lg border text-xs space-y-2 transition-all ${
                    isFirstAndValid 
                      ? "bg-[#F8FAFC] border-[#10B981]/60 shadow-xs" 
                      : idx === 0 && !isThresholdPassed
                      ? "bg-[#F8FAFC] border-amber-500/40"
                      : "bg-[#F8FAFC] border-[#E2E8F0]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1E293B] truncate max-w-[190px]">
                      {match.question}
                    </span>
                    <span className={`font-mono font-bold ${
                      isFirstAndValid 
                        ? "text-[#10B981]" 
                        : isThresholdPassed 
                        ? "text-[#6366F1]" 
                        : match.similarityScore > 0 
                        ? "text-amber-600/95" 
                        : "text-slate-450"
                    }`}>
                      {(match.similarityScore * 100).toFixed(0)}% Match
                    </span>
                  </div>

                  {/* Similarity Progress Bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex relative">
                    {/* Threshold marker */}
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-red-400 z-10" 
                      style={{ left: `${insight.thresholdApplied * 100}%` }}
                      title={`Threshold: ${(insight.thresholdApplied * 100)}%`}
                    />
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFirstAndValid 
                          ? "bg-[#10B981]" 
                          : isThresholdPassed 
                          ? "bg-[#6366F1]" 
                          : "bg-slate-300"
                      }`}
                      style={{ width: `${match.similarityScore * 100}%` }}
                    />
                  </div>

                  {/* Overlapping matching terms */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="text-[#64748B] italic">Intersections:</span>
                    {match.matchedTerms.length === 0 ? (
                      <span className="text-slate-400 font-sans italic text-[9px]">None</span>
                    ) : (
                      match.matchedTerms.map((term, id) => (
                        <span key={id} className="font-mono px-1 py-0.2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[9px]">
                          {term}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 4: Decision Resolution Log */}
        <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-[#1E293B]">
            <TrendingUp className="w-3.5 h-3.5 text-[#6366F1]" />
            <span>Decision Controller</span>
          </div>
          
          <div className="space-y-1.5 font-sans leading-relaxed text-[#475569] text-[11px]">
            <div className="flex items-center gap-1">
              <ChevronRight className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>
                Highest Score: <strong className="text-[#1E293B]">{(insight.bestMatchScore * 100).toFixed(1)}%</strong>
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <ChevronRight className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>
                Matching Threshold: <strong className="text-[#1E293B]">{(insight.thresholdApplied * 100).toFixed(0)}%</strong>
              </span>
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] flex gap-2 items-start mt-2">
              {insight.bestMatchScore >= insight.thresholdApplied ? (
                <>
                  <span className="text-xs px-2 py-0.5 rounded font-bold uppercase bg-emerald-50 text-emerald-600 border border-emerald-150 shrink-0">
                    MATCH ACCEPTED
                  </span>
                  <span className="text-slate-500 font-sans">
                    Successfully matched query to FAQ item. Answer displayed statically from local index.
                  </span>
                </>
              ) : (
                <>
                  <span className="text-xs px-2 py-0.5 rounded font-bold uppercase bg-amber-50 text-amber-600 border border-amber-150 shrink-0">
                    FALLBACK ACTIVE
                  </span>
                  <span className="text-slate-500 font-sans">
                    No database item cleared the threshold. Proactive neural logic processed a clean fallback text reply via the Gemini server.
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
