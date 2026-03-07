export const API_URL = (import.meta.env.API_URL || "http://localhost:8000/").replace(/\/$/, "");

export const chatEndpoint = `${API_URL}/chat`;
