import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE = 'admin_session';
const SESSION_VALUE = Buffer.from('authenticated').toString('base64');

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedPage = pathname.startsWith('/admin/dashboard');
  const isProtectedApi = pathname.startsWith('/api/admin/updateMetadata');

  if (!isProtectedPage && !isProtectedApi) {
    return NextResponse.next();
  }

  const session = request.cookies.get(SESSION_COOKIE);
  const isValid = session?.value === SESSION_VALUE;

  if (!isValid) {
    if (isProtectedApi) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard', '/admin/dashboard/:path*', '/api/admin/updateMetadata'],
};
