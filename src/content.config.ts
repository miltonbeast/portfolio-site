import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const slug = z.string().regex(/^[a-z0-9-]+$/, 'Use lowercase letters, digits and hyphens');

// An exploded layer diagram for a case study: see docs/exploded-diagram.md.
// Layers are listed top first, from what a visitor sees down to the foundations.
const diagram = z
  .object({
    title: z.string().default('How it works'),
    intro: z.string().optional(),
    layers: z
      .array(
        z.object({
          id: slug,
          name: z.string(),
          role: z.string(),
          plain: z.string(),
          technical: z.string(),
          items: z
            .array(
              z.object({
                id: slug,
                label: z.string().max(24),
                detail: z.string(),
                col: z.number().int().min(1).max(4).optional(),
                row: z.number().int().min(1).max(2).optional(),
              }),
            )
            .min(1)
            .max(6),
        }),
      )
      .min(2)
      .max(5),
    links: z
      .array(z.object({ from: slug, to: slug, label: z.string() }))
      .default([]),
  })
  .superRefine((value, ctx) => {
    const layerOf = new Map<string, number>();
    const seen = new Set<string>();
    value.layers.forEach((layer, index) => {
      if (seen.has(layer.id)) ctx.addIssue({ code: 'custom', message: `Duplicate layer id "${layer.id}"` });
      seen.add(layer.id);
      const cells = new Set<string>();
      for (const item of layer.items) {
        if (layerOf.has(item.id)) ctx.addIssue({ code: 'custom', message: `Duplicate item id "${item.id}"` });
        layerOf.set(item.id, index);
        if (item.col && item.row) {
          const cell = `${item.col},${item.row}`;
          if (cells.has(cell)) ctx.addIssue({ code: 'custom', message: `Two items share column ${item.col}, row ${item.row} in layer "${layer.id}"` });
          cells.add(cell);
        }
      }
    });
    for (const link of value.links) {
      const from = layerOf.get(link.from);
      const to = layerOf.get(link.to);
      if (from === undefined || to === undefined) {
        ctx.addIssue({ code: 'custom', message: `Link "${link.from}" to "${link.to}" names an item that does not exist` });
      } else if (from === to) {
        ctx.addIssue({ code: 'custom', message: `Link "${link.from}" to "${link.to}" must join items on different layers` });
      }
    }
  });

// One Markdown file per project in src/content/projects.
// The body is the case study, following the documentation standard in
// docs/standards.md (overview, problem, architecture, stack, and so on).
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(220),
    status: z.enum(['live', 'in-progress', 'planned', 'archived']),
    started: z.coerce.date(),
    updated: z.coerce.date().optional(),
    stack: z.array(z.string()).default([]),
    links: z
      .object({
        demo: z.string().url().optional(),
        repo: z.string().url().optional(),
      })
      .default({}),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    draft: z.boolean().default(false),
    // 'private' marks a demo shared by personal invite only. Its card and
    // case study offer an "Ask me for access" button and never link to it.
    access: z.enum(['public', 'private']).default('public'),
    diagram: diagram.optional(),
  }).refine((data) => data.access !== 'private' || !data.links.demo, {
    message: 'A private demo must not have links.demo: keep its address off the public site',
    path: ['links', 'demo'],
  }),
});

export const collections = { projects };
