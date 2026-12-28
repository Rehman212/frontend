import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SEO_REDIRECTS, normalizeRedirectPath } from './app/lib/seo-redirects';

const API = process.env.NEXT_PUBLIC_API_URL || 'https://api.godoclab.com/api';
const STATIC_REDIRECTS = new Map(
  SEO_REDIRECTS.map((item) => [normalizeRedirectPath(item.source), item.destination]),
);

type LiveRedirect = { fromPath: string; toPath: string; statusCode: number };
let liveCache: { at: number; rows: LiveRedirect[] } | null = null;

async function liveRedirects(): Promise<LiveRedirect[]> {
  if (liveCache && Date.now() - liveCache.at < 60_000) return liveCache.rows;
  try {
    const res = await fetch(`${API}/redirects`, { cache: 'no-store' });
    if (!res.ok) return liveCache?.rows ?? [];
    const rows = (await res.json()) as LiveRedirect[];
    liveCache = { at: Date.now(), rows: Array.isArray(rows) ? rows : [] };
    return liveCache.rows;
  } catch {
    return liveCache?.rows ?? [];
  }
}

function applyDestination(request: NextRequest, destination: string, status: number) {
  if (/^https?:\/\//i.test(destination)) {
    return NextResponse.redirect(destination, status);
  }
  const url = request.nextUrl.clone();
  url.pathname = destination.startsWith('/') ? destination : `/${destination}`;
  return NextResponse.redirect(url, status);
}

export async function middleware(request: NextRequest) {
  const host = (request.headers.get('host') || '').toLowerCase();

  // Canonical host: www → apex (indexing / duplicate URLs)
  if (host.startsWith('www.')) {
    const url = request.nextUrl.clone();
    url.hostname = host.replace(/^www\./, '');
    url.protocol = 'https:';
    url.port = '';
    return NextResponse.redirect(url, 301);
  }

  const { pathname, search } = request.nextUrl;
  const cleanPath = normalizeRedirectPath(pathname);

  const staticTo = STATIC_REDIRECTS.get(cleanPath);
  if (staticTo) return applyDestination(request, staticTo, 301);

  if (
    !pathname.startsWith('/admin') &&
    !pathname.startsWith('/api') &&
    !pathname.startsWith('/_next')
  ) {
    const rows = await liveRedirects();
    const hit = rows.find((row) => normalizeRedirectPath(row.fromPath) === cleanPath);
    if (hit?.toPath) {
      return applyDestination(request, hit.toPath, hit.statusCode === 302 ? 302 : 301);
    }
  }

  if (!pathname.includes('//')) return nextWithPath(request);
  const cleaned = pathname.replace(/\/{2,}/g, '/');
  if (cleaned === pathname) return nextWithPath(request);
  return NextResponse.redirect(new URL(cleaned + search, request.url), 301);
}

function nextWithPath(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-gdl-pathname', request.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    /*
     * All paths except Next internals / static assets.
     * www redirect needs site-wide coverage; // cleanup still applies to /blog.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|xml)$).*)',
  ],
};
