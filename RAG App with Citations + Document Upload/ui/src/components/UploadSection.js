export default function UploadSection({
  file,
  setFile,
  uploadLoading,
  uploadMessage,
  onUpload,
}) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Upload document</h2>
      <form
        onSubmit={onUpload}
        className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <input
          type="file"
          accept=".pdf,.txt,.md"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
          className="block w-full rounded-md border border-zinc-300 p-2 text-sm"
        />
        <button
          type="submit"
          disabled={uploadLoading}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {uploadLoading ? "Uploading..." : "Upload"}
        </button>
      </form>
      {file ? (
        <p className="mt-2 text-xs text-zinc-500">Selected: {file.name}</p>
      ) : null}
      {uploadMessage ? (
        <p className="mt-3 text-sm text-zinc-700">{uploadMessage}</p>
      ) : null}
    </section>
  );
}
