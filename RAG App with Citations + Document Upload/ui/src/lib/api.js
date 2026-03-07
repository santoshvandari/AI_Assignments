const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

async function parseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.detail || "Request failed");
  }
  return data;
}

export async function fetchDocuments() {
  const response = await fetch(`${API_BASE_URL}/documents`);
  const data = await parseJson(response);
  return data.documents || [];
}

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  return parseJson(response);
}

export async function deleteDocumentByName(docName) {
  const encoded = encodeURIComponent(docName);
  const response = await fetch(`${API_BASE_URL}/documents/${encoded}`, {
    method: "DELETE",
  });

  return parseJson(response);
}

export async function askQuestion(query) {
  const response = await fetch(`${API_BASE_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  return parseJson(response);
}
