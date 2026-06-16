"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import type { Post } from "@/lib/types";

export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  const fetchPosts = useCallback(async () => {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (data && mountedRef.current) {
      setPosts(data as Post[]);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchPosts();

    const channel = supabase
      .channel("posts-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        () => fetchPosts()
      )
      .subscribe();

    return () => {
      mountedRef.current = false;
      supabase.removeChannel(channel);
    };
  }, [fetchPosts]);

  const getByCategory = useCallback(
    (category: string) => posts.filter((p) => p.category === category),
    [posts]
  );

  const getPopular = useCallback(
    () => [...posts].sort((a, b) => b.likes_count - a.likes_count).slice(0, 10),
    [posts]
  );

  const getRecent = useCallback(() => posts.slice(0, 10), [posts]);

  return { posts, loading, getByCategory, getPopular, getRecent, refetch: fetchPosts };
}
