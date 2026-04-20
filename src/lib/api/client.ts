// Thin fetch wrapper. When USE_MOCKS is true we proxy to the mock module
// so the whole UI can run before the real simvix_devpulse endpoints are wired.
//
// Every call here maps 1:1 to an endpoint we expect in simvix_devpulse.
// Keep these signatures stable — the backend team should match them, or
// this file is the single place to adjust if the real spec differs.

import type {
  Design,
  GenerateDesignRequest,
  StreamEvent,
  UploadResponse,
  Usage,
  User,
} from "./types";
import { mockApi } from "./mock";

const BASE = process.env.NEXT_PUBLIC_DEVPULSE_API_URL ?? "";
export const USE_MOCKS =
  process.env.NEXT_PUBLIC_USE_MOCKS === "true" || BASE === "";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem("simvix.token") ?? ""
      : "";
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`[${res.status}] ${msg}`);
  }
  return res.json();
}

// ---- Auth & user ----
// Expected backend endpoints:
//   GET  /users/me
//   POST /users (auto-created on first login with plan=free)
export const api = {
  getMe: (): Promise<User> =>
    USE_MOCKS ? mockApi.getMe() : req<User>("/users/me"),

  ensureUser: (): Promise<User> =>
    USE_MOCKS
      ? mockApi.ensureUser()
      : req<User>("/users", { method: "POST" }),

  // ---- Usage ----
  // GET /users/me/usage
  getUsage: (): Promise<Usage> =>
    USE_MOCKS ? mockApi.getUsage() : req<Usage>("/users/me/usage"),

  // ---- Designs CRUD ----
  // GET    /designs
  // DELETE /designs/:id
  // PATCH  /designs/:id
  listDesigns: (): Promise<Design[]> =>
    USE_MOCKS ? mockApi.listDesigns() : req<Design[]>("/designs"),

  deleteDesign: (id: string): Promise<void> =>
    USE_MOCKS
      ? mockApi.deleteDesign(id)
      : req<void>(`/designs/${id}`, { method: "DELETE" }),

  updateDesign: (id: string, patch: Partial<Design>): Promise<Design> =>
    USE_MOCKS
      ? mockApi.updateDesign(id, patch)
      : req<Design>(`/designs/${id}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        }),

  // ---- Uploads ----
  // POST /uploads (multipart)
  uploadImage: async (file: File): Promise<UploadResponse> => {
    if (USE_MOCKS) return mockApi.uploadImage(file);
    const fd = new FormData();
    fd.append("file", file);
    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("simvix.token") ?? ""
        : "";
    const res = await fetch(`${BASE}/uploads`, {
      method: "POST",
      body: fd,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    return res.json();
  },

  // ---- Generation stream ----
  // POST /ai/home-designer/generate
  // Content-Type: text/event-stream (SSE). Events described in types.ts#StreamEvent.
  generateDesign: (
    body: GenerateDesignRequest,
    onEvent: (e: StreamEvent) => void,
    signal?: AbortSignal,
  ): Promise<void> =>
    USE_MOCKS
      ? mockApi.generateDesign(body, onEvent, signal)
      : streamSSE(`/ai/home-designer/generate`, body, onEvent, signal),
};

async function streamSSE(
  path: string,
  body: unknown,
  onEvent: (e: StreamEvent) => void,
  signal?: AbortSignal,
) {
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem("simvix.token") ?? ""
      : "";
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    body: JSON.stringify(body),
    signal,
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok || !res.body) throw new Error(`Stream failed (${res.status})`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";
    for (const chunk of chunks) {
      const line = chunk.split("\n").find((l) => l.startsWith("data:"));
      if (!line) continue;
      const raw = line.slice(5).trim();
      if (!raw) continue;
      try {
        onEvent(JSON.parse(raw) as StreamEvent);
      } catch {
        // ignore malformed chunk
      }
    }
  }
}
