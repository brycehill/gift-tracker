import { NextResponse } from 'next/server'

// Password-protect the whole app (pages and API) with HTTP Basic Auth.
// The password comes from GIFT_TRACKER_PASSWORD in .env; any username works.
// If no password is configured, every request is refused (fail closed).

const REALM = 'Gift Tracker'

// Compare without short-circuiting so timing doesn't reveal the password
function safeEqual(a, b) {
  let diff = a.length ^ b.length
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0)
  }
  return diff === 0
}

function passwordFrom(request) {
  const header = request.headers.get('authorization') || ''
  const [scheme, encoded] = header.split(' ')
  if (scheme !== 'Basic' || !encoded) return null
  try {
    const decoded = atob(encoded)
    return decoded.slice(decoded.indexOf(':') + 1)
  } catch {
    return null
  }
}

export function proxy(request) {
  const expected = process.env.GIFT_TRACKER_PASSWORD
  if (!expected) {
    return new NextResponse(
      'GIFT_TRACKER_PASSWORD is not set in .env, so access is blocked.',
      { status: 503 },
    )
  }

  const given = passwordFrom(request)
  if (given !== null && safeEqual(given, expected)) {
    return NextResponse.next()
  }

  return new NextResponse('Password required', {
    status: 401,
    headers: { 'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"` },
  })
}

export const config = {
  // Everything except Next's static build assets
  matcher: ['/((?!_next/static|_next/image).*)'],
}
