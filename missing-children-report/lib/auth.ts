import type { User } from "./db"

export interface AuthSession {
  user: User
  token: string
}

export function createSession(user: User): AuthSession {
  const token = btoa(JSON.stringify({ userId: user.id, email: user.email }))
  return { user, token }
}

export function getSessionFromStorage(): AuthSession | null {
  if (typeof window === "undefined") return null
  const sessionData = localStorage.getItem("missing-children-session")
  if (!sessionData) return null

  try {
    return JSON.parse(sessionData)
  } catch {
    return null
  }
}

export function saveSessionToStorage(session: AuthSession) {
  if (typeof window === "undefined") return
  localStorage.setItem("missing-children-session", JSON.stringify(session))
}

export function clearSessionFromStorage() {
  if (typeof window === "undefined") return
  localStorage.removeItem("missing-children-session")
}
