import type { APIRoute } from 'astro';
import { CANONICAL_ORIGIN } from '../lib/seo';

export const GET: APIRoute = () => {
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap-index.xml`,
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
