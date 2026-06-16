"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Post } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { useLikes } from "@/hooks/useLikes";
import { useComments } from "@/hooks/useComments";

interface PostModalProps {
  post: Post | null;
  onClose: () => void;
}

export function PostModal({ post, onClose }: PostModalProps) {
  const [newComment, setNewComment] = useState("");
  const { liked, count, toggleLike } = useLikes(post?.id ?? "");
  const { comments, addComment } = useComments(post?.id ?? "");

  if (!post) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    await addComment(newComment);
    setNewComment("");
  };

  return (
    <Modal open={!!post} onClose={onClose}>
      {/* Media */}
      {post.media_url && post.media_type === "image" && (
        <img
          src={post.media_url}
          alt={post.title}
          className="w-full h-64 object-cover rounded-2xl mb-4"
        />
      )}
      {post.media_url && post.media_type === "video" && (
        <video
          src={post.media_url}
          controls
          className="w-full h-64 object-cover rounded-2xl mb-4"
        />
      )}
      {post.media_url && post.media_type === "pdf" && (
        <a
          href={post.media_url}
          target="_blank"
          rel="noreferrer"
          className="block w-full h-32 bg-white/5 rounded-2xl mb-4 flex items-center
                     justify-center text-white/60 hover:text-white/80 transition-colors"
        >
          📄 Voir le PDF
        </a>
      )}

      <h2 className="text-2xl font-bold text-white mb-2">{post.title}</h2>
      <p className="text-white/50 text-sm mb-4">{post.description}</p>

      {/* Like */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={toggleLike} className="flex items-center gap-2 transition-colors">
          <motion.span
            animate={{ scale: liked ? [1, 1.5, 1] : 1 }}
            transition={{ duration: 0.3 }}
            className="text-lg"
          >
            {liked ? "❤️" : "🤍"}
          </motion.span>
          <span className={`text-sm ${liked ? "text-rose-400" : "text-white/40"}`}>
            {count} {count === 1 ? "like" : "likes"}
          </span>
        </button>
      </div>

      {/* Comments */}
      <div className="border-t border-white/10 pt-4">
        <h3 className="text-sm font-semibold text-white/70 mb-3">
          Commentaires ({comments.length})
        </h3>

        <div className="max-h-48 overflow-y-auto space-y-3 mb-4">
          {comments.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/5 rounded-2xl px-4 py-3"
            >
              <p className="text-white/80 text-sm">{c.content}</p>
              <p className="text-white/30 text-[10px] mt-1">
                {new Date(c.created_at).toLocaleString("fr-FR")}
              </p>
            </motion.div>
          ))}
          {comments.length === 0 && (
            <p className="text-white/30 text-xs text-center py-4">
              Aucun commentaire pour le moment
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Écrire un commentaire..."
            className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5
                       text-sm text-white placeholder:text-white/30 outline-none
                       focus:border-white/30 transition-all"
            maxLength={500}
          />
          <motion.button
            type="submit"
            disabled={!newComment.trim()}
            className="rounded-2xl bg-white/15 px-4 py-2.5 text-sm text-white
                       disabled:opacity-30 transition-colors hover:bg-white/25"
            whileTap={{ scale: 0.95 }}
          >
            Envoyer
          </motion.button>
        </form>
      </div>
    </Modal>
  );
}
