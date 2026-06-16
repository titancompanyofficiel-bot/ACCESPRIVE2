"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import type { Post } from "@/lib/types";
import { PostCard } from "./PostCard";

interface CarouselProps {
  title: string;
  posts: Post[];
  onPostClick: (post: Post) => void;
}

export function Carousel({ title, posts, onPostClick }: CarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (posts.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = direction === "left" ? -320 : 320;
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <motion.section
      className="mb-10"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between px-6 mb-4">
        <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => scroll("left")}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center
                       justify-center text-white/60 text-sm transition-colors backdrop-blur-md"
          >
            ‹
          </button>
          <button
            onClick={() => scroll("right")}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center
                       justify-center text-white/60 text-sm transition-colors backdrop-blur-md"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto px-6 pb-2 scrollbar-hide scroll-smooth"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onClick={() => onPostClick(post)} />
        ))}
      </div>
    </motion.section>
  );
}
