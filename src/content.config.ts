import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      role: z.string(),
      period: z.string(),
      status: z.enum(['em produção', 'em beta', 'entregue', 'em desenvolvimento', 'pausado']),
      stack: z.array(z.string()).default([]),
      changesTitle: z.string().default('Antes e depois'),
      changes: z.array(z.object({ before: z.string(), after: z.string() })).default([]),
      visual: z.enum(['board', 'compare']).optional(), // demonstração interativa no lugar da imagem
      metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
      featured: z.boolean().default(false),
      hero: image().optional(),
      heroAlt: z.string().default(''),
      cover: image().optional(), // imagem do case na home
      date: z.coerce.date().optional(),
    }),
});

export const collections = { cases };
