import type { APIRoute } from 'astro';
import { getProjects } from '../lib';

export const GET: APIRoute = async ({ site }) => {
  const projects = await getProjects();
  const paths = ['/', '/projects', '/cv', ...projects.map((p) => `/projects/${p.id}`)];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
