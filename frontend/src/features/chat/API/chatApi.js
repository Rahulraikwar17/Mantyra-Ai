import axios from "axios";
import { apiBaseUrl } from "../../api/apiBaseUrl.js";

const client = axios.create({
  baseURL: `${apiBaseUrl}/conversation`,
  headers: { "Content-Type": "application/json" },
});

function authorization(token) {
  return { Authorization: `Bearer ${token}` };
}

function unwrap(response) {
  if (!response.data?.success) {
    throw new Error(response.data?.message ?? "The request could not be completed.");
  }
  return response.data.data;
}

export async function getConversations(token, signal) {
  const response = await client.get("/", { headers: authorization(token), signal });
  return unwrap(response).conversations;
}

export async function getMessagesByConversation(token, conversationId, signal) {
  const response = await client.get(`/messages/${conversationId}`, {
    headers: authorization(token),
    signal,
  });
  return unwrap(response).messages;
}

export async function renameConversation(token, conversationId, title) {
  const response = await client.patch(
    `/${conversationId}/title`,
    { title },
    { headers: authorization(token) },
  );
  return unwrap(response).conversation;
}

export async function setConversationPinned(token, conversationId, pinned) {
  const response = await client.patch(
    `/${conversationId}/pin`,
    { pinned },
    { headers: authorization(token) },
  );
  return unwrap(response).conversation;
}

export async function deleteConversation(token, conversationId) {
  const response = await client.delete(`/${conversationId}`, {
    headers: authorization(token),
  });
  return unwrap(response);
}

function parseEvent(event, onChunk, onConversation) {
  const data = event
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .join("\n");
  if (!data) return;

  let value;
  try {
    value = JSON.parse(data);
  } catch {
    throw new Error("Mantyra AI returned an invalid streaming response.");
  }

  if (value && typeof value === "object" && value.conversationId) {
    onConversation(value);
  } else if (typeof value === "string") {
    onChunk(value);
  }
}

export async function sendMessage({ token, content, conversationId, onChunk, onConversation, signal }) {
  const response = await fetch(`${apiBaseUrl}/conversation`, {
    method: "POST",
    headers: {
      ...authorization(token),
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({ content, ...(conversationId ? { conversation: conversationId } : {}) }),
    signal,
  });

  if (!response.ok) {
    let message = "We couldn't send your message. Please try again.";
    try {
      const error = await response.json();
      message = error.message ?? message;
    } catch {
      // Keep the generic message when the server does not return JSON.
    }
    throw new Error(message);
  }
  if (!response.body) throw new Error("Your browser couldn't read the response stream.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? "";
    events.forEach((event) => parseEvent(event, onChunk, onConversation));
    if (done) break;
  }
  if (buffer.trim()) parseEvent(buffer, onChunk, onConversation);
}
