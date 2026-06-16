"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/ui/Navbar";
import { Carousel } from "@/components/feed/Carousel";
import { PostModal } from "@/components/feed/PostModal";
import { usePosts } from "@/hooks/usePosts";
import type { Post } from "@/lib/types";

export default function HomePage() {
  const { posts, loading, getPopular, getRecent, getByCategory } = usePosts();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const categories = Array.from(new Set(posts.map((p) => p.category).filter(Boolean))) as string[];

  return (
    <>
      <Navbar />
      <main className="pt-20 pb-12 min-h-screen">
        {loading ? (
          <div className="flex items-center justify-center h-[60vh]">
            <motion.div
              className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/80"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <p className="text-4xl">✦</p>
              <h2 className="text-xl font-bold text-white">Bienvenue sur ACCÈS PRIVÉ</h2>
              <p className="text-white/40 text-sm max-w-md">
                Aucun contenu pour le moment. L&apos;administrateur publiera bientôt du contenu ici.
              </p>
            </motion.div>
          </div>
        ) : (
          <div className="space-y-2">
            <Carousel
              title="Nouveautés"
              posts={getRecent()}
              onPostClick={setSelectedPost}
            />
            <Carousel
              title="Populaires"
              posts={getPopular()}
              onPostClick={setSelectedPost}
            />
            {categories.map((cat) => (
              <Carousel
                key={cat}
                title={cat}
                posts={getByCategory(cat)}
                onPostClick={setSelectedPost}
              />
            ))}
          </div>
        )}
      </main>

      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </>
  );
}
