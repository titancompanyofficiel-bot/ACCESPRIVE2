"use client";

import { v4 as uuidv4 } from "uuid";

const SESSION_KEY = "accesprive_session_id";
const USERNAME_KEY = "accesprive_username";

export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

export function getUsername(): string {
  if (typeof window === "undefined") return "Visiteur";
  let username = localStorage.getItem(USERNAME_KEY);
  if (!username) {
    username = `Visiteur-${Math.floor(Math.random() * 9999)
      .toString()
      .padStart(4, "0")}`;
    localStorage.setItem(USERNAME_KEY, username);
  }
  return username;
}
