import { useState } from "react";
import { Message } from "../types";

export default function MessageBubble({ message }: { message: Message }) {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[85%]">
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-indigo-600 text-white rounded-br-md"
              : "bg-slate-800 border border-slate-700/50 text-slate-200 rounded-bl-md"
          }`}
        >
          <div className="whitespace-pre-wrap">{message.content}</div>
        </div>

        {message.sources && message.sources.length > 0 && (
          <div className="mt-2">
            <button
              onClick={() => setShowSources(!showSources)}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1"
            >
              <span
                className="inline-block transition-transform"
                style={{
                  transform: showSources ? "rotate(90deg)" : undefined,
                }}
              >
                &#9654;
              </span>
              {message.sources.length} source
              {message.sources.length > 1 ? "s" : ""}
            </button>

            {showSources && (
              <div className="mt-2 space-y-2">
                {message.sources.map((src, i) => (
                  <div
                    key={i}
                    className="text-xs border border-slate-700/50 rounded-lg p-3 bg-slate-800/30"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-medium text-slate-300">
                        {src.filename}
                      </span>
                      <span className="text-slate-500">
                        chunk {src.chunk_index + 1} &middot;{" "}
                        {(src.relevance_score * 100).toFixed(0)}% match
                      </span>
                    </div>
                    <p className="text-slate-400 line-clamp-3">{src.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
