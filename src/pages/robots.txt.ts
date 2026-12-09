import type { APIRoute } from 'astro';
import { release } from '../data/release';

export const GET: APIRoute = ({ site }) => {
  const body =
    release.publicSite && site
      ? `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', site)}\n`
      : 'User-agent: *\nDisallow: /\n';
  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
