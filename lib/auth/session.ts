import { getIronSession, IronSession } from 'iron-session'
import { cookies } from 'next/headers'

export interface SessionData {
  userId: string
  email: string
  isLoggedIn: boolean
}

const sessionOptions = {
  password: process.env.AUTH_SECRET || 'dev-secret-key-for-local-development-only-min-32-chars',
  cookieName: 'decision-brief-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
}

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies()
  return getIronSession<SessionData>(cookieStore, sessionOptions)
}

export async function createSession(userId: string, email: string) {
  const session = await getSession()
  session.userId = userId
  session.email = email
  session.isLoggedIn = true
  await session.save()
}

export async function destroySession() {
  const session = await getSession()
  session.destroy()
}

export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession()
  return session.isLoggedIn === true
}

export async function getCurrentUser(): Promise<{ userId: string; email: string } | null> {
  const session = await getSession()
  if (!session.isLoggedIn || !session.userId) {
    return null
  }
  return {
    userId: session.userId,
    email: session.email,
  }
}
