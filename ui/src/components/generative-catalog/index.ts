import { defineCatalog } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { z } from 'zod';

export const catalog = defineCatalog(schema, {
  actions: {},
  components: {
    Stack: { props: z.object({}), slots: ['default'], description: 'Vertical answer layout' },
    Card: { props: z.object({ title: z.string() }), slots: ['default'], description: 'Answer group' },
    Metric: {
      props: z.object({ label: z.string(), value: z.number().nullable(), unit: z.string() }),
      description: 'Database metric',
    },
    Badge: { props: z.object({ text: z.string() }), description: 'Warning label' },
    Text: { props: z.object({ text: z.string() }), description: 'Answer guidance' },
    DataTable: { props: z.object({ query: z.string() }), description: 'Paged batch results' },
  },
});

export const rowsSchema = z.object({
  total: z.number().int().nonnegative(),
  pageSize: z.number().int().positive(),
  batches: z.array(z.object({
    id: z.string(),
    volume: z.number(),
    rate: z.number(),
    score: z.number(),
    supplier: z.number(),
    risk: z.boolean(),
  })),
});
