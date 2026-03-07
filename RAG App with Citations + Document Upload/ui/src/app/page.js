"use client";

import { useEffect, useMemo, useState } from "react";
import UploadSection from "@/components/UploadSection";
import DocumentsSection from "@/components/DocumentsSection";
import ChatSection from "@/components/ChatSection";
import SourcesSection from "@/components/SourcesSection";
import {
  askQuestion,
  deleteDocumentByName,
  fetchDocuments,
  uploadDocument,
} from "@/lib/api";

function sourceKey(docName, chunkId) {
  return `${docName}::${chunkId}`;
}

export default function Home() {
  const [file, setFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [deletingDoc, setDeletingDoc] = useState(null);

  const [query, setQuery] = useState("");
  const [asking, setAsking] = useState(false);
  const [chat, setChat] = useState([]);
  const [activeSource, setActiveSource] = useState(null);

  const allSources = useMemo(() => {
    const unique = new Map();

    chat.forEach((message) => {
      if (message.role !== "assistant" || !Array.isArray(message.citations)) {
        return;
      }

      message.citations.forEach((citation) => {
        const key = sourceKey(citation.doc_name, citation.chunk_id);
        if (!unique.has(key)) {
          unique.set(key, citation);
        }
      });
    });

    return Array.from(unique.values());
  }, [chat]);

  async function loadDocuments() {
    setDocumentsLoading(true);
    try {
      const docs = await fetchDocuments();
      setDocuments(docs);
    } catch (error) {
      setUploadMessage(error.message || "Failed to load documents");
    } finally {
      setDocumentsLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  async function handleUpload(event) {
    event.preventDefault();
    if (!file) {
      setUploadMessage("Please choose a file first.");
      return;
    }

    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!extension || !["pdf", "txt", "md"].includes(extension)) {
      setUploadMessage("Only PDF, TXT, and MD files are supported.");
      return;
    }

    setUploadLoading(true);
    setUploadMessage("");
    try {
      const data = await uploadDocument(file);

      setUploadMessage(`${data.message} (${data.chunks} chunks)`);
      setFile(null);
      await loadDocuments();
    } catch (error) {
      setUploadMessage(error.message || "Upload failed");
    } finally {
      setUploadLoading(false);
    }
  }

  async function handleDeleteDocument(docName) {
    setDeletingDoc(docName);
    try {
      const data = await deleteDocumentByName(docName);

      setUploadMessage(data.message || "Document deleted");
      await loadDocuments();
    } catch (error) {
      setUploadMessage(error.message || "Delete failed");
    } finally {
      setDeletingDoc(null);
    }
  }

  async function handleAsk(event) {
    event.preventDefault();
    if (!query.trim()) {
      return;
    }

    const userMessage = { role: "user", content: query.trim() };
    setChat((prev) => [...prev, userMessage]);
    setAsking(true);

    try {
      const data = await askQuestion(userMessage.content);

      setChat((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer || "",
          citations: data.citations || [],
        },
      ]);
      setQuery("");
    } catch (error) {
      setChat((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${error.message || "Failed to get answer"}`,
          citations: [],
        },
      ]);
    } finally {
      setAsking(false);
    }
  }

  function scrollToSource(citation) {
    const key = sourceKey(citation.doc_name, citation.chunk_id);
    setActiveSource(key);

    const node = document.getElementById(`source-${key}`);
    if (node) {
      node.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6 text-zinc-900">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="rounded-xl border border-zinc-200 bg-white p-5">
          <h1 className="text-2xl font-bold">RAG App with Citations</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Upload documents, ask questions, and inspect source chunks for each answer.
          </p>
        </header>

        <UploadSection
          file={file}
          setFile={setFile}
          uploadLoading={uploadLoading}
          uploadMessage={uploadMessage}
          onUpload={handleUpload}
        />

        <DocumentsSection
          documents={documents}
          documentsLoading={documentsLoading}
          deletingDoc={deletingDoc}
          onRefresh={loadDocuments}
          onDelete={handleDeleteDocument}
        />

        <section className="grid gap-6 lg:grid-cols-2">
          <ChatSection
            query={query}
            setQuery={setQuery}
            asking={asking}
            chat={chat}
            onAsk={handleAsk}
            onCitationClick={scrollToSource}
            sourceKey={sourceKey}
          />

          <SourcesSection
            allSources={allSources}
            activeSource={activeSource}
            sourceKey={sourceKey}
          />
        </section>
      </main>
    </div>
  );
}
