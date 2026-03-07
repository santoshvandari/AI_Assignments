export default function ChatSection({
  query,
  setQuery,
  asking,
  chat,
  onAsk,
  onCitationClick,
  sourceKey,
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Chat Q&A</h2>

      <form onSubmit={onAsk} className="mt-3 flex gap-2">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ask a question about uploaded documents"
          className="w-full rounded-md border border-zinc-300 p-2 text-sm"
        />
        <button
          type="submit"
          disabled={asking}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {asking ? "Asking..." : "Ask"}
        </button>
      </form>

      <div className="mt-4 max-h-[420px] space-y-3 overflow-y-auto pr-1">
        {chat.length === 0 ? (
          <p className="text-sm text-zinc-600">Ask your first question.</p>
        ) : (
          chat.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-md p-3 text-sm ${
                message.role === "user"
                  ? "bg-zinc-900 text-white"
                  : "border border-zinc-200 bg-zinc-50"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>

              {message.role === "assistant" && message.citations?.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {message.citations.map((citation) => {
                    const key = sourceKey(citation.doc_name, citation.chunk_id);
                    return (
                      <button
                        key={`${key}-${index}`}
                        type="button"
                        onClick={() => onCitationClick(citation)}
                        className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs hover:bg-zinc-100"
                      >
                        [{citation.doc_name} — chunk {citation.chunk_id}]
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
