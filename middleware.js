// Phones get the phone home page at the main address itself, so the address never shows /mobile.
export const config = { matcher: '/' };
export default function middleware(req) {
  if (!/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(req.headers.get('user-agent') || '')) return;
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/mobile', req.url).href } });
}
