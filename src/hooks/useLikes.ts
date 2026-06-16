"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useSession } from "./useSession";

export function useLikes(postId: string) {
  const { sessionId } = useSession();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!postId || !sessionId) return;

    (async () => {
      const { data: likeData } = await supabase
        .from("likes")
        .select("id")
        .eq("post_id", postId)
        .eq("session_id", sessionId)
        .maybeSingle();
      setLiked(!!likeData);

      const { data: postData } = await supabase
        .from("posts")
        .select("likes_count")
        .eq("id", postId)
        .single();
      if (postData) setCount(postData.likes_count);
    })();
  }, [postId, sessionId]);

  const toggleLike = useCallback(async () => {
    if (!sessionId) return;

    if (liked) {
      await supabase
        .from("likes")
        .delete()
        .eq("post_id", postId)
        .eq("session_id", sessionId);
      await supabase
        .from("posts")
        .update({ likes_count: Math.max(0, count - 1) })
        .eq("id", postId);
      setLiked(false);
      setCount((c) => Math.max(0, c - 1));
    } else {
      await supabase
        .from("likes")
        .insert({ post_id: postId, session_id: sessionId });
      await supabase
        .from("posts")
        .update({ likes_count: count + 1 })
        .eq("id", postId);
      setLiked(true);
      setCount((c) => c + 1);
    }
  }, [liked, postId, sessionId, count]);

  return { liked, count, toggleLike };
}
