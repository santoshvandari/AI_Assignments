export default function SourcesSection({
  allSources,
  activeSource,
  sourceKey,
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Sources</h2>
      <p className="mt-1 text-sm text-zinc-600">
        Click a citation in an answer to scroll and highlight the matching source
        chunk.
      </p>

      <div className="mt-4 max-h-[500px] space-y-3 overflow-y-auto pr-1">
        {allSources.length === 0 ? (
          <p className="text-sm text-zinc-600">No sources yet.</p>
        ) : (
          allSources.map((citation) => {
            const key = sourceKey(citation.doc_name, citation.chunk_id);
            const isActive = activeSource === key;
            return (
              <article
                key={key}
                id={`source-${key}`}
                className={`rounded-md border p-3 transition-colors ${
                  isActive
                    ? "border-zinc-900 bg-zinc-100"
                    : "border-zinc-200 bg-zinc-50"
                }`}
              >
                <p className="text-sm font-medium">
                  {citation.doc_name} — chunk {citation.chunk_id}
                </p>
                <p className="mt-1 text-sm text-zinc-700">{citation.snippet}</p>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
