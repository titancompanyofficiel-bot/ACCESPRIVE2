"use client";

import { motion } from "framer-motion";
import type { Post } from "@/lib/types";
import { useLikes } from "@/hooks/useLikes";

interface PostCardProps {
  post: Post;
  onClick: () => void;
}

export function PostCard({ post, onClick }: PostCardProps) {
  const { liked, count, toggleLike } = useLikes(post.id);

  return (
    <motion.div
      className="flex-shrink-0 w-64 sm:w-72 rounded-3xl overflow-hidden
                 border border-white/10 bg-white/5 backdrop-blur-xl
                 shadow-[0_8px_32px_rgba(0,0,0,0.3)] cursor-pointer group"
      whileHover={{ scale: 1.04, y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      layout
    >
      {/* Media preview */}
      <div className="relative h-40 bg-gradient-to-br from-purple-900/40 to-blue-900/40 overflow-hidden"
           onClick={onClick}>
        {post.media_url && post.media_type === "image" && (
          <img
            src={post.media_url}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-500
                       group-hover:scale-110"
          />
        )}
        {post.media_url && post.media_type === "video" && (
          <video
            src={post.media_url}
            className="w-full h-full object-cover"
            muted
          />
        )}
        {post.media_type === "pdf" && (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl">📄</span>
          </div>
        )}
        {!post.media_url && (
          <div className="w-full h-full flex items-center justify-center
                          bg-gradient-to-br from-indigo-600/30 to-purple-600/30">
            <span className="text-3xl opacity-40">✦</span>
          </div>
        )}
        {/* Category badge */}
        {post.category && (
          <span className="absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-wider
                           bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-full text-white/80">
            {post.category}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4" onClick={onClick}>
        <h3 className="font-semibold text-white text-sm truncate">{post.title}</h3>
        <p className="text-white/40 text-xs mt-1 line-clamp-2">{post.description}</p>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex items-center gap-4">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleLike();
          }}
          className="flex items-center gap-1.5 text-xs transition-colors"
        >
          <motion.span
            animate={{ scale: liked ? [1, 1.4, 1] : 1 }}
            transition={{ duration: 0.3 }}
          >
            {liked ? "❤️" : "🤍"}
          </motion.span>
          <span className={liked ? "text-rose-400" : "text-white/40"}>{count}</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors"
        >
          💬
        </button>
      </div>
    </motion.div>
  );
}
