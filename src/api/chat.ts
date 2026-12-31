import { api } from "../lib/axios";
import type { ChatMessage, ChatReply, ChatSession } from "../types";

export interface SendChatPayload {
  message: string;
  sessionId: number | null;
  resumeId: number | null;
}

export async function sendChatMessage(
  payload: SendChatPayload,
  signal?: AbortSignal
): Promise<ChatReply> {
  const { data } = await api.post<ChatReply>(
    "/chat",
    {
      message: payload.message,
      session_id: payload.sessionId,
      resume_id: payload.resumeId,
    },
    { signal }
  );
  return data;
}

export async function fetchChatSessions(): Promise<ChatSession[]> {
  const { data } = await api.get<ChatSession[]>("/chat/sessions");
  return data;
}

export async function fetchChatMessages(sessionId: number): Promise<ChatMessage[]> {
  const { data } = await api.get<ChatMessage[]>(`/chat/sessions/${sessionId}/messages`);
  return data;
}

export async function deleteChatSession(sessionId: number): Promise<void> {
  await api.delete(`/chat/sessions/${sessionId}`);
}
