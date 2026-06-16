"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { Comment } from "@/lib/types";
import { useSession } from "./useSession";

export function useComments(postId: string) {
  const { sessionId } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);

  const fetchComments = useCallback(async () => {
    if (!postId) return;
    const { data } = await supabase
      .from("comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });
    if (data) setComments(data as Comment[]);
  }, [postId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchComments();

    const channel = supabase
      .channel(`comments-${postId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          setComments((prev) => [...prev, payload.new as Comment]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId, fetchComments]);

  const addComment = useCallback(
    async (content: string) => {
      if (!sessionId || !content.trim()) return;
      await supabase
        .from("comments")
        .insert({ post_id: postId, session_id: sessionId, content: content.trim() });
    },
    [postId, sessionId]
  );

  return { comments, addComment };
}
