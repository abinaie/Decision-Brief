import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getIronSession } from 'iron-session'
import { SessionData } from '@/lib/auth/session'

const sessionOptions = {
  password: process.env.AUTH_SECRET || 'dev-secret-key-for-local-development-only-min-32-chars',
  cookieName: 'decision-brief-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Protect /app/* routes
  if (pathname.startsWith('/app')) {
    const response = NextResponse.next()
    const session = await getIronSession<SessionData>(request, response, sessionOptions)

    if (!session.isLoggedIn || !session.userId) {
      // Redirect to landing page if not authenticated
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/app/:path*'],
}
