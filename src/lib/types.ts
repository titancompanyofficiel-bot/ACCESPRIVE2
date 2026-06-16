export interface Post {
  id: string;
  title: string;
  description: string;
  media_url: string | null;
  media_type: "image" | "video" | "pdf" | null;
  category: string | null;
  likes_count: number;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  session_id: string;
  content: string;
  created_at: string;
}

export interface Like {
  id: string;
  post_id: string;
  session_id: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  username: string;
  message: string;
  file_url: string | null;
  file_type: string | null;
  created_at: string;
}

export interface Session {
  id: string;
  created_at: string;
  ip: string | null;
  user_agent: string | null;
}
