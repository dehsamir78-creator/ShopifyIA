import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Loader2, Bot, User, RefreshCw, AlertTriangle } from 'lucide-react';
import { ChatMessage } from '../../types';

interface AIChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isSending: boolean;
  onRetryLastMessage?: () => void;
}

export const AIChatPanel: React.FC<AIChatPanelProps> = ({
  messages,
  onSendMessage,
  isSending,
  onRetryLastMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "Make it more premium",
    "Change the colors",
    "Add products",
    "Remove the FAQ",
    "Make it more modern",
    "Change the homepage",
  ];

  const loadingSteps = [
    "Understanding your request...",
    "Updating your design...",
    "Applying changes...",
    "Almost done...",
  ];

  // Rotate through loading steps while isSending is true
  useEffect(() => {
    if (!isSending) {
      setLoadingStepIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingStepIndex((prev) => (prev + 1) % loadingSteps.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [isSending]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, loadingStepIndex]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleSuggestionClick = (prompt: string) => {
    if (isSending) return;
    onSendMessage(prompt);
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] border-r border-[#262626] overflow-hidden">
      
      {/* Header */}
      <div className="p-4 border-b border-[#262626] bg-[#0a0a0a]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-black shadow-md shadow-emerald-500/20">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white tracking-wide">StoreAI Assistant</h2>
              <p className="text-xs text-gray-400 mt-0.5">Tell me what you want to change.</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] text-gray-400 font-mono bg-[#171717] px-2 py-0.5 rounded border border-[#262626]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Gemini 3.6
          </span>
        </div>
      </div>

      {/* Suggestion Chips */}
      <div className="p-3 border-b border-[#262626] bg-[#0a0a0a] overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-2">
          Quick suggestions:
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              disabled={isSending}
              onClick={() => handleSuggestionClick(s)}
              className="text-[11px] bg-[#171717] border border-[#262626] text-gray-300 px-3 py-1.5 rounded-full hover:border-emerald-500 hover:text-white transition-colors disabled:opacity-50 shrink-0"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.map((msg) => {
          const isAI = msg.sender === 'ai';
          const isError = msg.text.includes('⚠️');

          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isAI ? 'items-start' : 'items-start flex-row-reverse'}`}
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  isAI
                    ? isError
                      ? 'bg-red-950/60 text-red-400 border border-red-500/40'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-[#171717] text-gray-300 border border-[#262626]'
                }`}
              >
                {isAI ? (isError ? <AlertTriangle className="h-4 w-4 text-red-400" /> : <Bot className="h-4 w-4" />) : <User className="h-4 w-4" />}
              </div>

              <div
                className={`max-w-[85%] p-3.5 text-xs leading-relaxed ${
                  isAI
                    ? isError
                      ? 'bg-red-950/30 rounded-2xl rounded-tl-none border border-red-500/30 text-red-200 shadow-md'
                      : 'bg-[#171717] rounded-2xl rounded-tl-none border border-[#262626] text-gray-300 shadow-md'
                    : 'bg-emerald-500 text-black font-semibold rounded-2xl rounded-tr-none'
                }`}
              >
                <p>{msg.text}</p>
                
                {isError && onRetryLastMessage && (
                  <button
                    onClick={onRetryLastMessage}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-[11px] font-bold rounded-lg border border-red-500/40 transition-colors"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Try again</span>
                  </button>
                )}

                <span className="text-[9px] opacity-60 block mt-1 text-right font-mono">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-3 text-xs text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 p-3.5 rounded-2xl animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-400 shrink-0" />
            <span className="font-medium text-emerald-300">
              {loadingSteps[loadingStepIndex]}
            </span>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-[#262626] bg-[#0a0a0a]">
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            rows={2}
            value={inputText}
            disabled={isSending}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Tell StoreAI what you want to change..."
            className="w-full bg-[#171717] border border-[#262626] rounded-xl p-3 pr-10 text-xs text-gray-200 focus:outline-none focus:border-emerald-500 placeholder-gray-500 resize-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="absolute bottom-3 right-3 text-emerald-500 hover:text-emerald-400 disabled:opacity-30 transition-colors p-1"
          >
            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
};

