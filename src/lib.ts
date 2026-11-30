import { getCollection, type CollectionEntry } from 'astro:content';
import { profile } from './data/profile';

export type Project = CollectionEntry<'projects'>;

export const statusLabel: Record<Project['data']['status'], string> = {
  live: 'Live',
  'in-progress': 'In progress',
  planned: 'Planned',
  archived: 'Archived',
};

/** The badge a project shows: private demos say so instead of their status. */
export function badge(project: Project): { label: string; className: string } {
  if (project.data.access === 'private') return { label: 'Private demo', className: 'private' };
  return { label: statusLabel[project.data.status], className: project.data.status };
}

/**
 * Where "Ask me for access" goes: a public email address if one is set,
 * then LinkedIn, otherwise the contact section on the home page.
 */
export function accessHref(title: string): string {
  const { email, linkedin } = profile.links;
  if (email) return `mailto:${email}?subject=${encodeURIComponent(`Access to the ${title.split(":")[0]} demo`)}`;
  if (linkedin) return linkedin;
  return '/#contact';
}

/** Published projects, featured first, then by order, then newest. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects', ({ data }) => !data.draft);
  return all.sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      a.data.order - b.data.order ||
      b.data.started.valueOf() - a.data.started.valueOf(),
  );
}

export function formatMonth(date: Date): string {
  return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
