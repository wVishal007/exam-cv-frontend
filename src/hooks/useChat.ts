import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deleteChatSession,
  fetchChatMessages,
  fetchChatSessions,
  sendChatMessage,
} from "../api/chat";
import type { ChatMessage } from "../types";

export function useChatSessions() {
  return useQuery({ queryKey: ["chat-sessions"], queryFn: fetchChatSessions });
}

export function useChatMessages(sessionId: number | null) {
  return useQuery({
    queryKey: ["chat-messages", sessionId],
    queryFn: () => fetchChatMessages(sessionId as number),
    enabled: sessionId !== null,
  });
}

export function useSendChatMessage() {
  const queryClient = useQueryClient();
  const controllerRef = useRef<AbortController | null>(null);

  const mutation = useMutation({
    mutationFn: (variables: Parameters<typeof sendChatMessage>[0]) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      return sendChatMessage(variables, controller.signal).finally(() => {
        if (controllerRef.current === controller) controllerRef.current = null;
      });
    },
    onSuccess: (reply, sent) => {
      // Show the exchange at once; the refetch then replaces it with stored rows.
      const now = new Date().toISOString();
      const key = ["chat-messages", reply.session_id];
      queryClient.setQueryData<ChatMessage[]>(key, (old = []) => [
        ...old,
        { message_id: -Date.now(), role: "user", content: sent.message, verdict: reply.verdict, sources: [], created_at: now },
        { message_id: -Date.now() - 1, role: "assistant", content: reply.answer, verdict: reply.verdict, sources: reply.sources, created_at: now },
      ]);
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: ["chat-sessions"] });
    },
  });

  return {
    ...mutation,
    cancel: () => controllerRef.current?.abort(),
  };
}

export function useDeleteChatSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteChatSession,
    onSuccess: (_, sessionId) => {
      queryClient.removeQueries({ queryKey: ["chat-messages", sessionId] });
      queryClient.invalidateQueries({ queryKey: ["chat-sessions"] });
    },
  });
}
