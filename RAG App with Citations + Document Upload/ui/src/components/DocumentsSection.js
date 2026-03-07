export default function DocumentsSection({
  documents,
  documentsLoading,
  deletingDoc,
  onRefresh,
  onDelete,
}) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Documents</h2>
        <button
          type="button"
          onClick={onRefresh}
          disabled={documentsLoading}
          className="rounded-md border border-zinc-300 px-3 py-1 text-sm"
        >
          {documentsLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {documents.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-600">No indexed documents yet.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {documents.map((doc) => (
            <li
              key={doc.doc_name}
              className="flex items-center justify-between rounded-md border border-zinc-200 p-3"
            >
              <div>
                <p className="font-medium">{doc.doc_name}</p>
                <p className="text-sm text-zinc-600">{doc.chunks} chunks indexed</p>
              </div>
              <button
                type="button"
                onClick={() => onDelete(doc.doc_name)}
                disabled={deletingDoc === doc.doc_name}
                className="rounded-md border border-red-300 px-3 py-1 text-sm text-red-700 disabled:opacity-60"
              >
                {deletingDoc === doc.doc_name ? "Deleting..." : "Delete"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
