"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { GlassCard } from "@/components/ui/GlassCard";
import { GlassButton } from "@/components/ui/GlassButton";
import { GlassInput } from "@/components/ui/GlassInput";
import type { Post, Comment, ChatMessage } from "@/lib/types";

type Tab = "posts" | "comments" | "chat" | "stats";

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(true);

  // Post form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const checkAuth = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      router.push("/admin/login");
      return;
    }
    setAuthed(true);
    setLoading(false);
  }, [router]);

  const fetchPosts = useCallback(async () => {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPosts(data as Post[]);
  }, []);

  const fetchComments = useCallback(async () => {
    const { data } = await supabase
      .from("comments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setComments(data as Comment[]);
  }, []);

  const fetchChat = useCallback(async () => {
    const { data } = await supabase
      .from("chat_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setChatMessages(data as ChatMessage[]);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authed) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    fetchPosts();
    fetchComments();
    fetchChat();
    /* eslint-enable react-hooks/set-state-in-effect */

    const channel = supabase
      .channel("admin-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_messages" }, () =>
        fetchChat()
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () =>
        fetchComments()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authed, fetchPosts, fetchComments, fetchChat]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("");
    setMediaFile(null);
    setEditingPost(null);
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setUploading(true);

    let mediaUrl: string | null = null;
    let mediaType: "image" | "video" | "pdf" | null = null;

    if (mediaFile) {
      const ext = mediaFile.name.split(".").pop()?.toLowerCase() ?? "";
      const folder = mediaFile.type.startsWith("image/")
        ? "images"
        : mediaFile.type === "application/pdf"
        ? "pdf"
        : "videos";
      mediaType = folder === "images" ? "image" : folder === "pdf" ? "pdf" : "video";
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error: uploadErr } = await supabase.storage.from("media").upload(path, mediaFile);
      if (!uploadErr) {
        const { data: urlData } = supabase.storage.from("media").getPublicUrl(path);
        mediaUrl = urlData.publicUrl;
      }
    }

    if (editingPost) {
      const update: {
        title: string;
        description: string;
        category: string | null;
        media_url?: string | null;
        media_type?: "image" | "video" | "pdf" | null;
      } = {
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || null,
      };
      if (mediaUrl) {
        update.media_url = mediaUrl;
        update.media_type = mediaType;
      }
      await supabase.from("posts").update(update).eq("id", editingPost.id);
    } else {
      await supabase.from("posts").insert({
        title: title.trim(),
        description: description.trim(),
        media_url: mediaUrl,
        media_type: mediaType,
        category: category.trim() || null,
      });
    }

    resetForm();
    setUploading(false);
    fetchPosts();
  };

  const handleDeletePost = async (id: string) => {
    await supabase.from("posts").delete().eq("id", id);
    fetchPosts();
  };

  const handleDeleteComment = async (id: string) => {
    await supabase.from("comments").delete().eq("id", id);
    fetchComments();
  };

  const handleDeleteChat = async (id: string) => {
    await supabase.from("chat_messages").delete().eq("id", id);
    fetchChat();
  };

  const startEdit = (post: Post) => {
    setEditingPost(post);
    setTitle(post.title);
    setDescription(post.description);
    setCategory(post.category || "");
    setTab("posts");
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <motion.div
          className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/80"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </main>
    );
  }

  if (!authed) return null;

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "posts", label: "Posts", icon: "📺" },
    { key: "comments", label: "Commentaires", icon: "💬" },
    { key: "chat", label: "Chat", icon: "📡" },
    { key: "stats", label: "Stats", icon: "📊" },
  ];

  return (
    <main className="min-h-screen p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Admin</h1>
          <p className="text-white/40 text-sm">Gestion de la plateforme</p>
        </div>
        <div className="flex gap-2">
          <GlassButton variant="ghost" onClick={() => router.push("/")}>
            Voir le site
          </GlassButton>
          <GlassButton variant="secondary" onClick={handleLogout}>
            Déconnexion
          </GlassButton>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative px-5 py-2.5 rounded-2xl text-sm font-medium transition-colors
              ${tab === t.key ? "text-white" : "text-white/40 hover:text-white/70"}`}
          >
            {tab === t.key && (
              <motion.div
                layoutId="admin-tab"
                className="absolute inset-0 rounded-2xl bg-white/10 border border-white/10"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">
              {t.icon} {t.label}
            </span>
          </button>
        ))}
      </div>

      {/* === Posts Tab === */}
      {tab === "posts" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Create / Edit form */}
          <GlassCard className="p-6">
            <h3 className="font-semibold text-white mb-4">
              {editingPost ? "Modifier le post" : "Nouveau post"}
            </h3>
            <form onSubmit={handleCreateOrUpdate} className="space-y-4">
              <GlassInput
                label="Titre"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Titre du post"
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-white/50 pl-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Description..."
                  rows={3}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm
                             text-white placeholder:text-white/30 backdrop-blur-md outline-none
                             focus:border-white/30 focus:bg-white/10 transition-all resize-none"
                />
              </div>
              <GlassInput
                label="Catégorie"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex: Médias, Nouveautés..."
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-white/50 pl-1">Média</label>
                <input
                  type="file"
                  accept="image/*,video/*,.pdf"
                  onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                  className="text-sm text-white/60 file:mr-3 file:rounded-xl file:border-0
                             file:bg-white/10 file:px-4 file:py-2 file:text-sm file:text-white/70
                             file:cursor-pointer hover:file:bg-white/20"
                />
              </div>
              <div className="flex gap-2">
                <GlassButton type="submit" disabled={uploading || !title.trim()}>
                  {uploading ? "Upload..." : editingPost ? "Mettre à jour" : "Publier"}
                </GlassButton>
                {editingPost && (
                  <GlassButton variant="ghost" onClick={resetForm}>
                    Annuler
                  </GlassButton>
                )}
              </div>
            </form>
          </GlassCard>

          {/* Posts list */}
          <div className="space-y-3">
            <h3 className="font-semibold text-white/70 text-sm px-1">
              {posts.length} post{posts.length !== 1 ? "s" : ""}
            </h3>
            <AnimatePresence>
              {posts.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  layout
                >
                  <GlassCard className="p-4 flex items-start gap-4">
                    {post.media_url && post.media_type === "image" && (
                      <img
                        src={post.media_url}
                        alt=""
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white text-sm truncate">{post.title}</h4>
                      <p className="text-white/40 text-xs truncate">{post.description}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs text-white/30">❤️ {post.likes_count}</span>
                        {post.category && (
                          <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-white/50">
                            {post.category}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => startEdit(post)}
                        className="text-xs text-white/40 hover:text-white/80 px-2 py-1 rounded-lg
                                   hover:bg-white/10 transition-colors"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="text-xs text-red-400/50 hover:text-red-400 px-2 py-1 rounded-lg
                                   hover:bg-red-500/10 transition-colors"
                      >
                        🗑
                      </button>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* === Comments Tab === */}
      {tab === "comments" && (
        <div className="space-y-3 max-w-2xl">
          <p className="text-white/40 text-sm">{comments.length} commentaire(s) récent(s)</p>
          {comments.map((c) => (
            <GlassCard key={c.id} className="p-4 flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-white/80">{c.content}</p>
                <p className="text-[10px] text-white/30 mt-1">
                  {new Date(c.created_at).toLocaleString("fr-FR")} · Post: {c.post_id.slice(0, 8)}…
                </p>
              </div>
              <button
                onClick={() => handleDeleteComment(c.id)}
                className="text-xs text-red-400/50 hover:text-red-400 px-2 py-1 rounded-lg
                           hover:bg-red-500/10 transition-colors ml-3 flex-shrink-0"
              >
                🗑
              </button>
            </GlassCard>
          ))}
        </div>
      )}

      {/* === Chat Tab === */}
      {tab === "chat" && (
        <div className="space-y-3 max-w-2xl">
          <p className="text-white/40 text-sm">{chatMessages.length} message(s) récent(s)</p>
          {chatMessages.map((msg) => (
            <GlassCard key={msg.id} className="p-4 flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-white/50 font-medium mb-1">{msg.username}</p>
                {msg.message && <p className="text-sm text-white/80">{msg.message}</p>}
                {msg.file_url && (
                  <a
                    href={msg.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-400 underline"
                  >
                    📎 Fichier joint
                  </a>
                )}
                <p className="text-[10px] text-white/30 mt-1">
                  {new Date(msg.created_at).toLocaleString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => handleDeleteChat(msg.id)}
                className="text-xs text-red-400/50 hover:text-red-400 px-2 py-1 rounded-lg
                           hover:bg-red-500/10 transition-colors ml-3 flex-shrink-0"
              >
                🗑
              </button>
            </GlassCard>
          ))}
        </div>
      )}

      {/* === Stats Tab === */}
      {tab === "stats" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Posts", value: posts.length, icon: "📺" },
            { label: "Commentaires", value: comments.length, icon: "💬" },
            { label: "Messages chat", value: chatMessages.length, icon: "📡" },
            {
              label: "Total likes",
              value: posts.reduce((s, p) => s + p.likes_count, 0),
              icon: "❤️",
            },
          ].map((stat) => (
            <GlassCard key={stat.label} className="p-6 text-center">
              <p className="text-3xl mb-2">{stat.icon}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-white/40 mt-1">{stat.label}</p>
            </GlassCard>
          ))}
        </div>
      )}
    </main>
  );
}
