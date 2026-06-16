"use client";

import { Navbar } from "@/components/ui/Navbar";
import { ChatWindow } from "@/components/chat/ChatWindow";

export default function ChatPage() {
  return (
    <>
      <Navbar />
      <main className="pt-20 pb-12 min-h-screen max-w-3xl mx-auto px-4">
        <ChatWindow />
      </main>
    </>
  );
}
