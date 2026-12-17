import type { APIRoute } from 'astro';
import { services } from '../data/services';
import { projects } from '../data/projects';
import { release } from '../data/release';

export const GET: APIRoute = ({ site }) => {
  const paths = [
    '/',
    '/projects/',
    '/about/',
    ...services.map(({ slug }) => `/services/${slug}/`),
    '/privacy/',
    '/cookies/',
    '/business-information/',
    ...projects.map(({ slug }) => `/projects/${encodeURIComponent(slug)}/`),
  ];
  const urls =
    release.publicSite && site
      ? paths.map((path) => `<url><loc>${new URL(path, site)}</loc></url>`)
      : [];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  );
};
