import React, { useState } from "react";
import { FAQ, DatasetTopic } from "../types";
import { 
  Plus, 
  Trash, 
  Database, 
  Tag, 
  Sparkles, 
  Rocket, 
  Pizza, 
  RefreshCw,
  FolderOpen
} from "lucide-react";

interface FAQDatabaseManagerProps {
  currentTopic: DatasetTopic;
  allTopics: DatasetTopic[];
  onSelectTopic: (topic: DatasetTopic) => void;
  onAddFAQ: (question: string, answer: string, category: string) => void;
  onDeleteFAQ: (id: string) => void;
  onResetTopic: () => void;
}

export default function FAQDatabaseManager({
  currentTopic,
  allTopics,
  onSelectTopic,
  onAddFAQ,
  onDeleteFAQ,
  onResetTopic,
}: FAQDatabaseManagerProps) {
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [newCategory, setNewCategory] = useState("General");
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    onAddFAQ(newQuestion.trim(), newAnswer.trim(), newCategory.trim());
    setNewQuestion("");
    setNewAnswer("");
    setIsAdding(false);
  };

  const topicIconMap: Record<string, React.ReactNode> = {
    Sparkles: <Sparkles className="w-4 h-4 text-[#F59E0B]" />,
    Rocket: <Rocket className="w-4 h-4 text-[#6366F1]" />,
    Pizza: <Pizza className="w-4 h-4 text-[#10B981]" />,
  };

  return (
    <div className="flex flex-col bg-white border border-[#E2E8F0] rounded-xl max-h-[720px] shadow-sm overflow-hidden" id="faq-db-manager">
      {/* Topics header */}
      <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[#6366F1]" />
          <h2 className="text-sm font-semibold text-[#1E293B] tracking-tight">Active FAQ Knowledge Base</h2>
        </div>
        
        {/* Topic Selector pills */}
        <div className="flex flex-wrap gap-1.5">
          {allTopics.map((topic) => (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic)}
              className={`px-2.5 py-1 text-xs font-medium rounded-full cursor-pointer flex items-center gap-1.5 transition-all ${
                currentTopic.id === topic.id
                  ? "bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/30 shadow-xs font-semibold"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-slate-200 border border-transparent"
              }`}
            >
              {topicIconMap[topic.icon] || <FolderOpen className="w-3.5 h-3.5 text-slate-500" />}
              {topic.name}
            </button>
          ))}
        </div>
      </div>

      {/* Dataset Description */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
        <p className="text-xs text-[#64748B] italic">
          {currentTopic.description}
        </p>
        <button
          onClick={onResetTopic}
          title="Reset to original dataset"
          className="text-[10px] text-[#64748B] hover:text-[#6366F1] transition-colors flex items-center gap-1 font-semibold cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* List OF FAQs */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-white">
        {currentTopic.faqs.length === 0 ? (
          <div className="py-8 text-center text-[#64748B] text-xs">
            No active FAQs loaded. Add a custom FAQ to start mapping user prompts.
          </div>
        ) : (
          currentTopic.faqs.map((faq) => (
            <div
              key={faq.id}
              className="group p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#6366F1]/40 hover:bg-white transition-all flex justify-between items-start gap-3 shadow-xs hover:shadow-sm"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/15 shadow-xs">
                    <Tag className="w-2.5 h-2.5 text-[#6366F1]" />
                    {faq.category}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-[#1E293B] leading-snug">
                  {faq.question}
                </h4>
                <p className="text-[11px] text-[#64748B] leading-relaxed mt-1 line-clamp-2">
                  {faq.answer}
                </p>
              </div>

              <button
                onClick={() => onDeleteFAQ(faq.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 hover:text-red-500 text-slate-450 transition-all cursor-pointer"
                title="Delete FAQ"
              >
                <Trash className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add New FAQ Section */}
      <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
        {!isAdding ? (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 border border-[#CBD5E1] text-[#1E293B] text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 text-[#6366F1]" /> Add Knowledge Item
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 animate-fade-in">
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-[10px] uppercase tracking-wider font-bold text-[#475569] mb-1">
                  Category
                </label>
                <input
                  type="text"
                  required
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g., General"
                  className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-md text-[#1E293B] text-xs focus:ring-1 focus:ring-[#6366F1] focus:border-[#6366F1] focus:outline-none placeholder-slate-450"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider font-bold text-[#475569] mb-1">
                Question
              </label>
              <input
                type="text"
                required
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="How do I... ?"
                className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-md text-[#1E293B] text-xs focus:ring-1 focus:ring-[#6366F1] focus:border-[#6366F1] focus:outline-none placeholder-slate-450"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider font-bold text-[#475569] mb-1">
                Answer
              </label>
              <textarea
                required
                rows={2}
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                placeholder="The instructions to show the user..."
                className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-md text-[#1E293B] text-xs focus:ring-1 focus:ring-[#6366F1] focus:border-[#6366F1] focus:outline-none resize-none placeholder-slate-450"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-md text-xs cursor-pointer font-semibold animate-fade-in"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white rounded-md text-xs font-semibold cursor-pointer shadow-xs animate-fade-in"
              >
                Add Option
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
