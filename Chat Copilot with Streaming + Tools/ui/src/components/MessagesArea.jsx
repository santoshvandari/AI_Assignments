import React from "react";

const MessagesArea = ({
  messages,
  scrollRef,
  status,
  isStreaming,
  onRegenerate,
  onCopy,
  lastAssistantMessageId,
}) => {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4">
      {messages.length === 0 && (
        <div className="h-full grid place-items-center text-sm text-gray-500">
          Ask about company policies or try a math expression.
        </div>
      )}

      {messages.map((m, i) => (
        <div
          key={m.id || i}
          className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
        >
          <div className="max-w-[80%]">
            <div
              className={`p-3 rounded-lg whitespace-pre-wrap break-words ${m.role === "user" ? "bg-blue-600" : "bg-gray-800 border border-gray-700"}`}
            >
              {m.content}
            </div>
            {m.role === "assistant" && (
              <div className="mt-1 flex gap-3 text-xs text-gray-400">
                <button
                  onClick={() => onCopy(m.content)}
                  className="hover:text-gray-200 transition-colors"
                >
                  Copy
                </button>
                {m.id === lastAssistantMessageId && (
                  <button
                    onClick={onRegenerate}
                    disabled={isStreaming}
                    className="hover:text-gray-200 disabled:opacity-50 transition-colors"
                  >
                    Regenerate
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
      {status && (
        <div className="flex justify-start italic text-blue-400 text-sm animate-pulse">
          {status}
        </div>
      )}
      <div ref={scrollRef} />
    </div>
  );
};

export default MessagesArea;
