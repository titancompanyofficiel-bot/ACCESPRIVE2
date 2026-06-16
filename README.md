# ACCÈS PRIVÉ

A modern private platform built with **Next.js**, **Supabase**, and **Framer Motion**.

## Features

- **Netflix-style Feed** — Horizontal carousels (Nouveautés, Populaires, by category)
- **Real-time Chat** — WhatsApp/iMessage-like live messaging via Supabase Realtime
- **Like & Comment** — Facebook-style interactions, session-based (no account required)
- **Admin Dashboard** — Secure login, post management, media upload, chat monitoring, analytics
- **Apple Vision Pro UI** — Glassmorphism, spring animations, dark-mode premium design

## Tech Stack

| Layer     | Technology              |
|-----------|------------------------|
| Frontend  | Next.js 16 (App Router) |
| Styling   | Tailwind CSS v4         |
| Animation | Framer Motion           |
| Backend   | Supabase (Postgres, Auth, Storage, Realtime) |

## Getting Started

```bash
# Install dependencies
npm install

# Copy env and fill in Supabase credentials
cp .env.example .env.local

# Run the SQL schema in your Supabase SQL Editor
# → see supabase/schema.sql

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase Setup

1. Run `supabase/schema.sql` in the Supabase SQL Editor to create tables and enable RLS + Realtime.
2. Create a **Storage bucket** named `media` (public) with folders: `images/`, `pdf/`, `videos/`.
3. Create an admin user in **Authentication → Users**.

## Project Structure

```
src/
├── app/               # Next.js App Router pages
│   ├── page.tsx       # Home feed (Netflix carousels)
│   ├── chat/          # Live chat page
│   └── admin/         # Login + Dashboard
├── components/
│   ├── ui/            # GlassCard, GlassButton, GlassInput, Modal, Navbar
│   ├── feed/          # Carousel, PostCard, PostModal
│   └── chat/          # ChatWindow
├── hooks/             # usePosts, useLikes, useComments, useChat, useSession
└── lib/               # Supabase client, types, session helpers
```
