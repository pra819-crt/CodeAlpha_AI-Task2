import { useState, useEffect, useMemo } from "react";
import { FAQ, Message, DatasetTopic, NLPInsight } from "./types";
import { SEED_DATASETS } from "./data/datasets";
import { FAQMatchingEngine } from "./utils/nlp";
import ChatWindow from "./components/ChatWindow";
import FAQDatabaseManager from "./components/FAQDatabaseManager";
import NLPConsole from "./components/NLPConsole";
import { 
  Sparkles, 
  Cpu, 
  Settings, 
  Database, 
  Terminal, 
  BookOpen, 
  ShieldAlert,
  Info,
  CheckCircle,
  HelpCircle
} from "lucide-react";

export default function App() {
  const [allTopics, setAllTopics] = useState<DatasetTopic[]>(() => {
    // Stringify/parse to clone SEED_DATASETS statically to allow local edits
    return JSON.parse(JSON.stringify(SEED_DATASETS));
  });
  
  const [selectedTopicId, setSelectedTopicId] = useState<string>("ai-studio");
  const [threshold, setThreshold] = useState<number>(0.35);
  const [engineMode, setEngineMode] = useState<'hybrid' | 'deterministic' | 'gemini-only'>('hybrid');
  const [isDevMode, setIsDevMode] = useState<boolean>(false);
  
  // Topic-specific chat histories
  const [chatHistories, setChatHistories] = useState<Record<string, Message[]>>({});
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [lastInsight, setLastInsight] = useState<NLPInsight | undefined>(undefined);
  const [selectedInsightId, setSelectedInsightId] = useState<string | null>(null);

  // Active topic object
  const currentTopic = useMemo(() => {
    return allTopics.find(t => t.id === selectedTopicId) || allTopics[0];
  }, [allTopics, selectedTopicId]);

  // Current topic message history
  const activeMessages = useMemo(() => {
    return chatHistories[selectedTopicId] || [];
  }, [chatHistories, selectedTopicId]);

  // NLP engine instance - reconstructed whenever FAQs change
  const matchingEngine = useMemo(() => {
    return new FAQMatchingEngine(currentTopic.faqs);
  }, [currentTopic]);

  // If a user clicks a bot message with an insight, display it in the console!
  const displayInsight = useMemo(() => {
    if (selectedInsightId) {
      const activeMsg = activeMessages.find(m => m.id === selectedInsightId);
      if (activeMsg?.nlpInsight) return activeMsg.nlpInsight;
    }
    return lastInsight;
  }, [selectedInsightId, lastInsight, activeMessages]);

  const handleSelectTopic = (topic: DatasetTopic) => {
    setSelectedTopicId(topic.id);
    setSelectedInsightId(null);
    setLastInsight(undefined);
  };

  const handleResetTopic = () => {
    const original = SEED_DATASETS.find(t => t.id === selectedTopicId);
    if (!original) return;
    
    setAllTopics(prev => prev.map(topic => {
      if (topic.id === selectedTopicId) {
        return JSON.parse(JSON.stringify(original));
      }
      return topic;
    }));

    // Clear history for this topic as well
    setChatHistories(prev => ({
      ...prev,
      [selectedTopicId]: []
    }));
    
    setLastInsight(undefined);
    setSelectedInsightId(null);
  };

  const handleAddFAQ = (question: string, answer: string, category: string) => {
    const newFaq: FAQ = {
      id: `faq-custom-${Date.now()}`,
      category,
      question,
      answer
    };

    setAllTopics(prev => prev.map(topic => {
      if (topic.id === selectedTopicId) {
        return {
          ...topic,
          faqs: [...topic.faqs, newFaq]
        };
      }
      return topic;
    }));
  };

  const handleDeleteFAQ = (id: string) => {
    setAllTopics(prev => prev.map(topic => {
      if (topic.id === selectedTopicId) {
        return {
          ...topic,
          faqs: topic.faqs.filter(f => f.id !== id)
        };
      }
      return topic;
    }));
  };

  const handleClearHistory = () => {
    setChatHistories(prev => ({
      ...prev,
      [selectedTopicId]: []
    }));
    setLastInsight(undefined);
    setSelectedInsightId(null);
  };

  const handleSendMessage = async (text: string, activeEngine: typeof engineMode) => {
    const userMessageId = `user-${Date.now()}`;
    const userMsg: Message = {
      id: userMessageId,
      text,
      sender: "user",
      timestamp: new Date()
    };

    // 1. Add User Message
    setChatHistories(prev => ({
      ...prev,
      [selectedTopicId]: [...(prev[selectedTopicId] || []), userMsg]
    }));

    setIsGenerating(true);
    setSelectedInsightId(null);

    try {
      // 2. Compute similarity locally using our matching engine
      const matchResult = matchingEngine.matchQuestion(text, threshold);
      const isMatchFound = matchResult.bestMatch !== null;

      // 3. Process replies according to engineMode chosen
      if (activeEngine === 'deterministic') {
        const botReply: Message = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          timestamp: new Date(),
          score: matchResult.score,
          nlpInsight: matchResult.insight,
          text: isMatchFound 
            ? matchResult.bestMatch!.answer 
            : `⚠️ Similarity Score is ${(matchResult.score * 100).toFixed(0)}%, which falls below your configured threshold (${Math.round(threshold * 100)}%).\n\nBecause you are running in 'Strict TF-IDF Local' mode, no server-side fallback was contacted. Consider adjusting the threshold slider, training with corresponding synonyms, or switching to the 'Hybrid AI' mode!`
        };

        setChatHistories(prev => ({
          ...prev,
          [selectedTopicId]: [...(prev[selectedTopicId] || []), botReply]
        }));
        setLastInsight(matchResult.insight);
      } 
      else if (activeEngine === 'gemini-only') {
        // Direct route to server-side Gemini API
        const response = await fetch("/api/chat/fallback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            faqs: currentTopic.faqs,
            topic: currentTopic.name
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || "Server replied with non-ok status");
        }

        const data = await response.json();
        
        const botReply: Message = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          timestamp: new Date(),
          isGemini: true,
          score: matchResult.score,
          nlpInsight: matchResult.insight, // Provide the evaluation anyway for visual interest
          text: data.answer
        };

        setChatHistories(prev => ({
          ...prev,
          [selectedTopicId]: [...(prev[selectedTopicId] || []), botReply]
        }));
        setLastInsight(matchResult.insight);
      } 
      else {
        // Hybrid mode (Local TF-IDF first, then fallback to Gemini on missed match)
        if (isMatchFound) {
          const botReply: Message = {
            id: `bot-${Date.now()}`,
            sender: "bot",
            timestamp: new Date(),
            score: matchResult.score,
            nlpInsight: matchResult.insight,
            text: matchResult.bestMatch!.answer
          };

          setChatHistories(prev => ({
            ...prev,
            [selectedTopicId]: [...(prev[selectedTopicId] || []), botReply]
          }));
          setLastInsight(matchResult.insight);
        } else {
          // Trigger server-side fallback
          const response = await fetch("/api/chat/fallback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: text,
              faqs: currentTopic.faqs,
              topic: currentTopic.name
            })
          });

          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || "External API route failure");
          }

          const data = await response.json();
          const botReply: Message = {
            id: `bot-${Date.now()}`,
            sender: "bot",
            timestamp: new Date(),
            isGemini: true,
            score: matchResult.score,
            nlpInsight: matchResult.insight,
            text: data.answer
          };

          setChatHistories(prev => ({
            ...prev,
            [selectedTopicId]: [...(prev[selectedTopicId] || []), botReply]
          }));
          setLastInsight(matchResult.insight);
        }
      }
    } catch (e: any) {
      console.error("Match processor failed:", e);
      const botReply: Message = {
        id: `bot-err-${Date.now()}`,
        sender: "bot",
        timestamp: new Date(),
        text: `Error parsing inquiry. Server reported:\n\n"${e.message || "Unknown communication state"}"\n\nPlease verify that your GEMINI_API_KEY is saved inside settings secrets or re-try soon.`
      };
      setChatHistories(prev => ({
        ...prev,
        [selectedTopicId]: [...(prev[selectedTopicId] || []), botReply]
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickQuestionClick = (text: string) => {
    handleSendMessage(text, engineMode);
  };

  const handleTriggerTourQuestion = (question: string, topicId: string) => {
    setSelectedTopicId(topicId);
    setSelectedInsightId(null);
    setLastInsight(undefined);
    // Add dynamic timeout to ensure state transitions smoothly
    setTimeout(() => {
      handleSendMessage(question, engineMode);
    }, 50);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#1E293B] flex flex-col font-sans transition-all selection:bg-[#6366F1]/30">
      
      {/* Header Bar */}
      <header className="px-6 py-4 border-b border-[#E2E8F0] bg-white sticky top-0 z-50 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#6366F1] to-indigo-600 flex items-center justify-center shadow-md text-white">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] tracking-wider text-[#6366F1] font-bold uppercase block leading-none mb-1">
              AI Student Engineering Portfolio
            </span>
            <h1 className="text-lg font-extrabold tracking-tight text-[#1E293B] leading-none flex items-center gap-1.5 bg-gradient-to-r from-[#172554] to-[#1E293B] bg-clip-text text-transparent">
              FAQ Chatbot <span className="text-slate-400 font-light">|</span> <span className="text-xs font-semibold tracking-wide text-zinc-500 font-mono bg-zinc-100 px-2 py-0.5 rounded-full uppercase">Similarity Analyzer</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Dynamic Simpler & Developer Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 sm:p-1 rounded-lg border border-[#E2E8F0] text-xs">
            <button
              onClick={() => setIsDevMode(false)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-md font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                !isDevMode 
                  ? "bg-white text-[#6366F1] shadow-sm font-bold" 
                  : "text-[#64748B] hover:text-[#1E293B]"
              }`}
            >
              ✨ Easy Chatbot
            </button>
            <button
              onClick={() => setIsDevMode(true)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-md font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                isDevMode 
                  ? "bg-white text-indigo-600 shadow-sm font-bold" 
                  : "text-[#64748B] hover:text-[#1E293B]"
              }`}
            >
              🔬 Math Analytical Sandbox
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-4 text-xs text-[#64748B]">
            <div className="flex items-center gap-1.5 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping"></span>
              <span className="text-[#334155]">Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Dashboard */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6">
        {!isDevMode ? (
          /* ==========================================================
             ✨ EASY MODE (Clean layout for regular, non-techy users)
             ========================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left side: Guide & Directory (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Ultra-friendly Quick-Start Interactive Tutorial Panel */}
              <div className="p-5 rounded-2xl border border-[#CBD5E1]/60 bg-gradient-to-br from-white to-slate-50/50 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-[#6366F1]">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1E293B]">💡 Interactive Quick-Start Guide</h3>
                    <p className="text-[11px] text-[#64748B]">See how the Intelligent Chatbot answers your queries</p>
                  </div>
                </div>

                <p className="text-xs text-[#475569] leading-relaxed">
                  This assistant answers questions about active subjects. If a question is very similar to an <strong>official FAQ</strong> listed below, it picks that answer instantly. If you ask anything else, it uses <strong>Gemini Pro AI</strong> to construct a creative reply!
                </p>

                {/* Interactive tour buttons */}
                <div className="space-y-2 pt-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                    👇 Click any step to test the AI instantly:
                  </span>
                  
                  <div className="space-y-2">
                    <button
                      onClick={() => handleTriggerTourQuestion("What are the pricing models?", "ai-studio")}
                      className="w-full text-left p-2.5 bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-[#6366F1] rounded-xl text-xs transition-all flex items-center justify-between group cursor-pointer shadow-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="flex-shrink-0 w-5 h-5 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center text-[10px] font-bold">1</span>
                        <div className="truncate">
                          <span className="block font-semibold text-[#1E293B] text-[11px]">Match exact FAQ lookup 🛠️</span>
                          <span className="block text-slate-400 text-[10.5px] truncate">"What are the pricing models?"</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#6366F1] opacity-0 group-hover:opacity-100 transition-all shrink-0">Click to run &rarr;</span>
                    </button>

                    <button
                      onClick={() => handleTriggerTourQuestion("What custom ingredient choices do you offer?", "pizza-restaurant")}
                      className="w-full text-left p-2.5 bg-white hover:bg-emerald-50/40 border border-slate-200 hover:border-emerald-500 rounded-xl text-xs transition-all flex items-center justify-between group cursor-pointer shadow-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="flex-shrink-0 w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center text-[10px] font-bold">2</span>
                        <div className="truncate">
                          <span className="block font-semibold text-[#1E293B] text-[11px]">Match Pizza topic FAQ 🍕</span>
                          <span className="block text-slate-400 text-[10.5px] truncate">"What custom ingredient choices do you offer?"</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition-all shrink-0">Click to run &rarr;</span>
                    </button>

                    <button
                      onClick={() => handleTriggerTourQuestion("Write a creative bedtime story about rocket science", "space-exploration")}
                      className="w-full text-left p-2.5 bg-white hover:bg-purple-50/40 border border-slate-200 hover:border-purple-500 rounded-xl text-xs transition-all flex items-center justify-between group cursor-pointer shadow-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="flex-shrink-0 w-5 h-5 rounded-md bg-purple-50 text-purple-600 flex items-center justify-center text-[10px] font-bold">3</span>
                        <div className="truncate">
                          <span className="block font-semibold text-[#1E293B] text-[11px]">Try Creative Fallback (Gemini AI) 🧠</span>
                          <span className="block text-slate-400 text-[10.5px] truncate">"Write a creative bedtime story about rocket science"</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-purple-600 opacity-0 group-hover:opacity-100 transition-all shrink-0">Click to run &rarr;</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Keep Database viewer so they see the database clearly, labeled friendly */}
              <FAQDatabaseManager
                currentTopic={currentTopic}
                allTopics={allTopics}
                onSelectTopic={handleSelectTopic}
                onAddFAQ={handleAddFAQ}
                onDeleteFAQ={handleDeleteFAQ}
                onResetTopic={handleResetTopic}
              />
            </div>

            {/* Right side: Friendly Chat interface (expanded 7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-start">
              <ChatWindow
                currentTopic={currentTopic}
                messages={activeMessages}
                onSendMessage={handleSendMessage}
                onClearHistory={handleClearHistory}
                threshold={threshold}
                onThresholdChange={setThreshold}
                isGenerating={isGenerating}
                engineMode={engineMode}
                onEngineModeChange={setEngineMode}
                onQuickQuestionClick={handleQuickQuestionClick}
                isDevMode={false} /* Simple mode hides complexity */
              />
            </div>
          </div>
        ) : (
          /* ==========================================================
             🔬 SCIENTIST MODE (Full 3-column mathematical analyzer)
             ========================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column: Database with Science Info board (4 cols) */}
            <div className="lg:col-span-4 space-y-6 flex flex-col">
              {/* Computational Welcome Info Board */}
              <div className="p-4 rounded-xl border border-[#E2E8F0] bg-white shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase text-[#475569] tracking-wider flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-[#6366F1]" /> NLP Classifier Rig Details
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  We process queries through standard pipelines: lowercasing, stopword purging, and suffix word reduction using a 100% local Porter Stemmer. Similarity matches occur by calculating angles over multi-dimensional TF-IDF vectors.
                </p>
                <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg flex items-start gap-2 text-[11px] text-[#64748B] font-mono">
                  <span className="text-[#6366F1] font-bold">Boolean:</span>
                  <span>
                    When local Cosine similarity matches fall short of the threshold target, we query Gemini Pro to resolve the conversation dynamically.
                  </span>
                </div>
              </div>

              {/* Active FAQ Index list */}
              <FAQDatabaseManager
                currentTopic={currentTopic}
                allTopics={allTopics}
                onSelectTopic={handleSelectTopic}
                onAddFAQ={handleAddFAQ}
                onDeleteFAQ={handleDeleteFAQ}
                onResetTopic={handleResetTopic}
              />
            </div>

            {/* Middle Column: Chat console with exact sliders (4 cols) */}
            <div className="lg:col-span-4 flex flex-col justify-start">
              <ChatWindow
                currentTopic={currentTopic}
                messages={activeMessages}
                onSendMessage={handleSendMessage}
                onClearHistory={handleClearHistory}
                threshold={threshold}
                onThresholdChange={setThreshold}
                isGenerating={isGenerating}
                engineMode={engineMode}
                onEngineModeChange={setEngineMode}
                onQuickQuestionClick={handleQuickQuestionClick}
                isDevMode={true} /* Show absolute complexity sliders */
              />
            </div>

            {/* Right Column: NLP processing console output log */}
            <div className="lg:col-span-4 flex flex-col justify-start">
              <NLPConsole insight={displayInsight} />
            </div>

          </div>
        )}
      </main>

      {/* Footer bar */}
      <footer className="py-6 border-t border-[#E2E8F0] text-center text-[10px] text-[#64748B] font-mono tracking-wider bg-white mt-12 shadow-inner">
        FAQ CLASSIFIER PLATFORM • DEVELOPED IN SWE COHORTS • © 2026 G-STUDIO SANDBOX
      </footer>

    </div>
  );
}
