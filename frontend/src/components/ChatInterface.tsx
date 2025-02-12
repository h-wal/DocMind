import { useState, useRef, useEffect } from "react";
import { Message } from "../types";
import MessageBubble from "./MessageBubble";

const SUGGESTIONS = [
  "What are the key takeaways?",
  "Summarize the main points",
  "What does it say about...",
];

export default function ChatInterface({
  messages,
  isLoading,
  onSend,
  hasDocuments,
}: {
  messages: Message[];
  isLoading: boolean;
  onSend: (query: string) => void;
  hasDocuments: boolean;
}) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput("");
  }

  const lastMsg = messages[messages.length - 1];
  const showLoading = isLoading && lastMsg?.role === "assistant" && lastMsg.content === "";

  return (
    <main className="flex-1 flex flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-5">
                <span className="text-2xl font-bold text-indigo-400">D</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-200 mb-2">
                Ask your documents anything
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                {hasDocuments
                  ? "Your documents are indexed and ready. Ask a question to get started."
                  : "Upload documents in the sidebar, then ask questions about their content."}
              </p>
              {hasDocuments && (
                <div className="space-y-2">
                  {SUGGESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => setInput(q)}
                      className="block w-full text-left text-sm px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:bg-slate-800 hover:border-slate-600 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {showLoading && (
              <div className="flex gap-1.5 px-4 py-3">
                <span
                  className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-slate-800 p-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              hasDocuments
                ? "Ask about your documents..."
                : "Upload a document first..."
            }
            disabled={!hasDocuments || isLoading}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading || !hasDocuments}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 rounded-xl text-sm font-medium transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
