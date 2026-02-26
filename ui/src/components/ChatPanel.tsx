// ui/src/components/ChatPanel.tsx
import { useState, useRef, useEffect } from "react";
import { Send, Loader2, ChevronDown, ChevronUp, Sparkles, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiClient } from "@/lib/api-client";
import type { QueryResponse, QueryMode } from "@/lib/types";
import { SourceChip } from "./SourceChip";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
}

interface ChatPanelProps {
  mode: QueryMode;
}

export const ChatPanel = ({ mode }: ChatPanelProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sourcesExpanded, setSourcesExpanded] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (!loading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response: QueryResponse = await apiClient.query({ query: input, mode });
      const assistantMessage: Message = {
        role: "assistant",
        content: response.answer,
        sources: response.sources,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: "assistant",
        content: "I encountered an error while retrieving that information. Please check your connection and try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSources = (index: number) => {
    setSourcesExpanded(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <ScrollArea className="flex-1">
        <div className="max-w-3xl mx-auto px-4 py-8 md:px-8">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-500">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 shadow-sm border border-indigo-100">
                <Sparkles className="text-indigo-600" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">How can I help you?</h2>
              <p className="text-slate-500 max-w-sm mx-auto text-sm leading-relaxed">
                I'm ready to search through your indexed documents to find the answers you need.
              </p>
            </div>
          )}
          
          <div className="space-y-8">
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "flex gap-4 animate-in fade-in slide-in-from-bottom-3 duration-300",
                  m.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full shrink-0 flex items-center justify-center border shadow-sm",
                  m.role === "user" ? "bg-white border-slate-200" : "bg-indigo-600 border-indigo-500"
                )}>
                  {m.role === "user" ? <User size={14} className="text-slate-500" /> : <Sparkles size={14} className="text-white" />}
                </div>
                
                <div className={cn(
                  "flex flex-col max-w-[85%]",
                  m.role === "user" ? "items-end" : "items-start"
                )}>
                  <div
                    className={cn(
                      "rounded-2xl px-5 py-3.5 shadow-sm text-sm leading-relaxed",
                      m.role === "user"
                        ? "bg-slate-900 text-white rounded-tr-none"
                        : "bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none"
                    )}
                  >
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed">
                      {m.role === "user" ? (
                        <div className="whitespace-pre-wrap">{m.content}</div>
                      ) : (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {m.content}
                        </ReactMarkdown>
                      )}
                    </div>
                  </div>
                  
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-3 w-full">
                      <div 
                        className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 cursor-pointer hover:text-indigo-600 transition-colors inline-flex"
                        onClick={() => toggleSources(i)}
                      >
                        Sources
                        <span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md font-mono">{m.sources.length}</span>
                        {m.sources.length > 3 && (
                          <span>{sourcesExpanded[i] ? <ChevronUp size={12} /> : <ChevronDown size={12} />}</span>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {m.sources.slice(0, sourcesExpanded[i] || m.sources.length <= 3 ? undefined : 3).map((src, idx) => (
                          <SourceChip key={idx} path={src} />
                        ))}
                        {!sourcesExpanded[i] && m.sources.length > 3 && (
                          <button 
                            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg transition-colors"
                            onClick={() => toggleSources(i)}
                          >
                            +{m.sources.length - 3} more
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex gap-4 animate-in fade-in duration-300">
                <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-indigo-600 border border-indigo-500 shadow-sm">
                  <Sparkles size={14} className="text-white" />
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none px-5 py-3.5 flex items-center gap-3">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                  </div>
                  <span className="text-xs font-bold text-indigo-600/70 uppercase tracking-widest">Thinking</span>
                </div>
              </div>
            )}
            <div ref={scrollRef} className="h-4" />
          </div>
        </div>
      </ScrollArea>

      <div className="p-4 md:p-8 bg-gradient-to-t from-white via-white to-transparent shrink-0">
        <div className="max-w-3xl mx-auto relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur opacity-10 group-focus-within:opacity-20 transition duration-500"></div>
          <div className="relative flex items-center bg-white border border-slate-200 rounded-2xl shadow-lg shadow-slate-200/50 overflow-hidden focus-within:border-indigo-400 transition-all">
            <Input
              ref={inputRef}
              placeholder="Ask anything about your documents..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={loading}
              className="flex-1 border-0 focus-visible:ring-0 h-14 px-6 text-sm bg-transparent"
            />
            <div className="pr-2">
              <Button 
                onClick={handleSend} 
                disabled={loading || !input.trim()}
                className="rounded-xl h-10 w-10 p-0 bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 shadow-lg transition-all active:scale-95"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Send size={18} />
                )}
              </Button>
            </div>
          </div>
          <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">
            AI can make mistakes. Consider checking important information.
          </p>
        </div>
      </div>
    </div>
  );
};
