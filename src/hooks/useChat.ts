"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { ChatMessage } from "@/lib/types";
import { useSession } from "./useSession";

export function useChat() {
  const { sessionId, username } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("chat_messages")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(100);
      if (data) setMessages(data as ChatMessage[]);
      setLoading(false);
    })();

    const channel = supabase
      .channel("chat-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages" },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as ChatMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const sendMessage = useCallback(
    async (message: string, fileUrl?: string, fileType?: string) => {
      if (!sessionId || (!message.trim() && !fileUrl)) return;
      await supabase.from("chat_messages").insert({
        session_id: sessionId,
        username,
        message: message.trim(),
        file_url: fileUrl || null,
        file_type: fileType || null,
      });
    },
    [sessionId, username]
  );

  return { messages, loading, sendMessage, sessionId };
}
