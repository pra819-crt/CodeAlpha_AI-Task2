import React, { useState, useRef, useEffect } from "react";
import { Message, DatasetTopic } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send,
  User,
  Bot,
  Sliders,
  Sparkles,
  HelpCircle,
  AlertCircle,
  Cpu,
  Brain,
  Trash2
} from "lucide-react";

interface ChatWindowProps {
  currentTopic: DatasetTopic;
  messages: Message[];
  onSendMessage: (text: string, engineMode: 'hybrid' | 'deterministic' | 'gemini-only') => void;
  onClearHistory: () => void;
  threshold: number;
  onThresholdChange: (val: number) => void;
  isGenerating: boolean;
  engineMode: 'hybrid' | 'deterministic' | 'gemini-only';
  onEngineModeChange: (val: 'hybrid' | 'deterministic' | 'gemini-only') => void;
  onQuickQuestionClick: (text: string) => void;
  isDevMode?: boolean;
}

export default function ChatWindow({
  currentTopic,
  messages,
  onSendMessage,
  onClearHistory,
  threshold,
  onThresholdChange,
  isGenerating,
  engineMode,
  onEngineModeChange,
  onQuickQuestionClick,
  isDevMode = false,
}: ChatWindowProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGenerating) return;
    onSendMessage(inputText.trim(), engineMode);
    setInputText("");
  };

  return (
    <div className="flex flex-col bg-white border border-[#E2E8F0] rounded-xl h-[660px] md:h-[720px] shadow-sm overflow-hidden" id="chat-window">
      {/* Target header */}
      <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-[#6366F1]">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B] flex items-center gap-1.5 leading-none">
              {currentTopic.name} Bot
            </h2>
            <span className="text-[10px] text-[#64748B] mt-1 block">
              Active Mode: <strong className="text-[#6366F1] uppercase tracking-wider text-[9px]">{isDevMode ? engineMode : "Smart Assistant 🤖"}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onClearHistory}
            className="p-1.5 hover:bg-slate-100 hover:text-red-500 text-slate-500 rounded transition-colors text-xs flex items-center gap-1 font-semibold cursor-pointer"
            title="Clear Chat History"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Chat
          </button>
        </div>
      </div>

      {/* Control sliders bar for Threshold adjustment - shown ONLY in Developer mode */}
      {isDevMode && (
        <div className="p-3 bg-white border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-500 font-medium">Similarity Threshold:</span>
            <span className="font-mono text-[#6366F1] font-bold bg-[#6366F1]/10 px-1.5 py-0.5 rounded border border-[#6366F1]/15">
              {Math.round(threshold * 100)}%
            </span>
            <input
              type="range"
              min="0.10"
              max="0.90"
              step="0.05"
              value={threshold}
              onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
              className="w-24 sm:w-32 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#6366F1] focus:outline-none"
            />
          </div>

          {/* Engine switcher */}
          <div className="flex items-center gap-1 bg-slate-100 border border-[#CBD5E1]/60 rounded-full p-0.5" id="engine-switches">
            <button
              onClick={() => onEngineModeChange('deterministic')}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-full tracking-wider transition-all cursor-pointer ${
                engineMode === 'deterministic'
                  ? "bg-white text-[#6366F1] shadow-sm border border-[#CBD5E1]/20 font-bold"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              title="Match strictly locally using cosine similarity weight matrix."
            >
              TF-IDF Local
            </button>
            <button
              onClick={() => onEngineModeChange('hybrid')}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-full tracking-wider transition-all cursor-pointer ${
                engineMode === 'hybrid'
                  ? "bg-white text-emerald-600 shadow-sm border border-[#CBD5E1]/20 font-bold"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              title="Match via TF-IDF. Query fully server-side Gemini only when threshold is not cleared."
            >
              Hybrid AI
            </button>
            <button
              onClick={() => onEngineModeChange('gemini-only')}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-full tracking-wider transition-all cursor-pointer ${
                engineMode === 'gemini-only'
                  ? "bg-white text-amber-600 shadow-sm border border-[#CBD5E1]/20 font-bold"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              title="Route prompts instantly to Gemini server API without local matching limits."
            >
              Gemini Pro
            </button>
          </div>
        </div>
      )}

      {/* Chat Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#F8FAFC]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-transparent">
            <div className="w-12 h-12 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-[#6366F1] shadow-inner mb-4">
              <HelpCircle className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-sm font-semibold text-[#1E293B]">Start Your FAQ Inquiry</h3>
            <p className="text-xs text-[#64748B] max-w-sm mt-1 mb-6 leading-relaxed">
              Ask any question of the <strong className="text-slate-700">{currentTopic.name}</strong> dataset below, or tap a quick question helper!
            </p>
            
            {/* Quick Questions suggestion */}
            <div className="w-full max-w-md space-y-2">
              <span className="block text-[10px] font-medium tracking-wide uppercase text-slate-400 text-center mb-1">
                Suggested Starters
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {currentTopic.faqs.slice(0, 4).map((faq) => (
                  <button
                    key={faq.id}
                    onClick={() => onQuickQuestionClick(faq.question)}
                    className="p-2.5 text-left border border-[#E2E8F0] bg-white hover:border-[#6366F1] hover:bg-[#6366F1]/5 text-[11px] text-[#475569] hover:text-[#6366F1] rounded-lg transition-all truncate block overflow-hidden shadow-sm cursor-pointer animate-fade-in"
                  >
                    {faq.question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg, index) => {
                const isUser = msg.sender === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                    id={`msg-${msg.id}`}
                  >
                    {/* Speaker Avatar */}
                    <div className={`w-8 h-8 rounded-full shrink-0 border flex items-center justify-center shadow-md ${
                      isUser 
                        ? "bg-slate-200 border-[#CBD5E1] text-[#334155]"
                        : msg.isGemini 
                        ? "bg-amber-50 border-amber-250 text-amber-600"
                        : "bg-[#6366F1]/10 border-[#6366F1]/20 text-[#6366F1]"
                    }`}>
                      {isUser ? <User className="w-4 h-4" /> : msg.isGemini ? <Brain className="w-4 h-4 text-amber-500" /> : <Bot className="w-4 h-4 text-[#6366F1]" />}
                    </div>

                    {/* Speech bubble */}
                    <div className="space-y-1">
                      <div className={`p-3 rounded-xl leading-relaxed text-xs shadow-sm border ${
                        isUser 
                          ? "bg-[#6366F1] border-[#4F46E5] text-white rounded-tr-none font-medium" 
                          : "bg-white border-[#E2E8F0] text-[#1E293B] rounded-tl-none font-sans"
                      }`}>
                        {/* Render simple inline paragraph breaks formatting */}
                        <div className="space-y-1.5 whitespace-pre-wrap">
                          {msg.text}
                        </div>
                      </div>

                      {/* Tag descriptors */}
                      {!isUser && (
                        <div className="flex flex-wrap items-center gap-1.5 px-1 text-[9px] font-mono text-slate-500">
                          {isDevMode ? (
                            <>
                              {msg.score !== undefined && (
                                <span className="flex items-center gap-0.5 bg-white shadow-xs px-1.5 py-0.5 rounded border border-[#E2E8F0] text-slate-600">
                                  <Cpu className="w-2.5 h-2.5 text-slate-400" /> Math Match: <strong className={msg.score >= threshold ? "text-emerald-600 font-bold" : "text-amber-500 font-semibold"}>{Math.round(msg.score * 100)}%</strong>
                                </span>
                              )}
                              {msg.isGemini && (
                                <span className="flex items-center gap-0.5 bg-amber-50 text-amber-600 font-bold uppercase px-1.5 py-0.5 rounded border border-amber-200">
                                  <Sparkles className="w-2.5 h-2.5 animate-pulse" /> Neural Gemini Pro
                                </span>
                              )}
                              {!msg.isGemini && msg.score !== undefined && (
                                <span className="flex items-center gap-0.5 bg-[#6366F1]/10 text-[#6366F1] font-bold uppercase px-1.5 py-0.5 rounded border border-[#6366F1]/20">
                                  Direct DB Lookup
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              {msg.isGemini ? (
                                <span className="flex items-center gap-1 bg-amber-50 text-amber-600 font-semibold px-2 py-0.5 rounded border border-amber-200">
                                  <Sparkles className="w-2.5 h-2.5 text-amber-500 animate-pulse" /> AI Answered (Not in FAQs)
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 bg-[#10B981]/10 text-emerald-700 font-semibold px-2 py-0.5 rounded border border-emerald-250/20">
                                  <Cpu className="w-2.5 h-2.5 text-emerald-600" /> Direct FAQ Answer
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 max-w-[80%] mr-auto"
                  id="chat-generating-bubble"
                >
                  <div className="w-8 h-8 rounded-full shrink-0 border bg-white border-[#E2E8F0] text-[#6366F1] flex items-center justify-center">
                    <Bot className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="bg-white border border-[#E2E8F0] p-3 rounded-xl rounded-tl-none font-sans text-xs text-[#64748B] italic flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-bounce delay-200"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-bounce delay-300"></span>
                    <span>NLP query matches processing...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Send Input Panel */}
      <div className="p-4 border-t border-[#E2E8F0] bg-white shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            required
            disabled={isGenerating}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask a question about ${currentTopic.name}...`}
            className="flex-1 px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-[#1E293B] placeholder-slate-400 text-xs focus:outline-none focus:ring-1 focus:ring-[#6366F1] disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isGenerating}
            className="px-5 py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold rounded-lg shadow-sm hover:shadow transition-all text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
        <span className="text-[10px] text-slate-400 block text-center mt-2">
          AI Student Project Platform — Interactive TF-IDF Similarity + Optional Neural Inference Routing
        </span>
      </div>
    </div>
  );
}
