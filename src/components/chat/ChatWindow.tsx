"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@/hooks/useChat";
import { supabase } from "@/lib/supabase";
import { GlassCard } from "@/components/ui/GlassCard";

export function ChatWindow() {
  const { messages, loading, sendMessage, sessionId } = useChat();
  const [input, setInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    await sendMessage(input);
    setInput("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `chat/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) {
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("media").getPublicUrl(path);
    const fileType = file.type.startsWith("image/")
      ? "image"
      : file.type === "application/pdf"
      ? "pdf"
      : "file";

    await sendMessage("", urlData.publicUrl, fileType);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <GlassCard className="flex flex-col h-[70vh] max-h-[700px]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10">
        <h2 className="text-lg font-bold text-white">Chat Live</h2>
        <p className="text-xs text-white/40">Messages en temps réel</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading && (
          <p className="text-center text-white/30 text-sm py-8">Chargement...</p>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isMine = msg.session_id === sessionId;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                    isMine
                      ? "bg-blue-600/40 border border-blue-500/20"
                      : "bg-white/10 border border-white/10"
                  }`}
                >
                  {!isMine && (
                    <p className="text-[10px] font-medium text-white/50 mb-1">
                      {msg.username}
                    </p>
                  )}

                  {msg.file_url && msg.file_type === "image" && (
                    <img
                      src={msg.file_url}
                      alt="shared"
                      className="rounded-xl max-h-48 mb-2"
                    />
                  )}
                  {msg.file_url && msg.file_type === "pdf" && (
                    <a
                      href={msg.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-300 text-sm underline block mb-2"
                    >
                      📄 Fichier PDF
                    </a>
                  )}

                  {msg.message && (
                    <p className="text-sm text-white/90">{msg.message}</p>
                  )}
                  <p className="text-[10px] text-white/30 mt-1">
                    {new Date(msg.created_at).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-white/10 flex gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={handleFileUpload}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center
                     justify-center text-white/60 transition-colors disabled:opacity-40"
        >
          {uploading ? "⏳" : "📎"}
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tapez un message..."
          className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5
                     text-sm text-white placeholder:text-white/30 outline-none
                     focus:border-white/25 transition-all"
          maxLength={1000}
        />
        <motion.button
          type="submit"
          disabled={!input.trim()}
          className="w-10 h-10 rounded-2xl bg-blue-600/50 hover:bg-blue-600/70 flex items-center
                     justify-center text-white transition-colors disabled:opacity-30"
          whileTap={{ scale: 0.9 }}
        >
          ↑
        </motion.button>
      </form>
    </GlassCard>
  );
}
