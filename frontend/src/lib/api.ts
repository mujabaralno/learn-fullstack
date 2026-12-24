import type { Note, User } from "../types";

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${configuredApiBaseUrl}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  const data = await res.json().catch(() => null);

  // fetch tidak melempar error untuk 401/409, jadi cek sendiri
  if (!res.ok) {
    const message = Array.isArray(data) ? data[0]?.message : data?.error;
    throw new Error(message ?? "Request gagal");
  }

  return data as T;
}

export async function getMe(): Promise<User | null> {
  try {
    return await api<User>("/me");
  } catch {
    return null;
  }
}

export function getNotes() {
  return api<Note[]>("/notes");
}

export function createNote(text: string) {
  return api("/notes", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}
