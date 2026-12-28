import type { FetchHandler } from '@prototype/contract';

/** The server with the parent page in front of it. They share one address, so nothing needs cross-origin headers. */
export function withParentPage(serve: FetchHandler, page: string): FetchHandler {
  const headers = {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff',
    'content-security-policy': "frame-ancestors 'none'", // the rest is in the page itself, but this part only works as a header
  };
  return async (request) => (request.method === 'GET' && new URL(request.url).pathname === '/' ? new Response(page, { headers }) : serve(request));
}
