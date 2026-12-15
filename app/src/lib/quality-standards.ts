import { z } from 'zod';

import { config } from '@/config/env';

export const qualityColumns = {
  DefectRate: 'defect_rate',
  ProductionVolume: 'production_volume',
  QualityScore: 'quality_score',
  SupplierQuality: 'supplier_quality',
} as const;

const warning = z.object({ operator: z.literal('gte'), value: z.number() });
const metricBase = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1),
  unit: z.string().trim().min(1),
  warning: warning.nullable(),
});
const metric = z.discriminatedUnion('operation', [
  metricBase.extend({
    operation: z.literal('count'),
    field: z.null(),
    filter: z.literal('risk').nullable(),
  }),
  metricBase.extend({
    operation: z.enum(['avg', 'sum']),
    field: z.enum(['DefectRate', 'ProductionVolume', 'QualityScore', 'SupplierQuality']),
    filter: z.null(),
  }),
]);

const standardsSchema = z.object({
  batchRisk: warning.extend({ field: z.literal('DefectRate') }),
  metrics: z.array(metric).min(1).refine(
    (metrics) => new Set(metrics.map(({ id }) => id)).size === metrics.length,
    'Duplicate metric IDs',
  ),
});

export type Standards = z.infer<typeof standardsSchema>;

export async function getStandards(): Promise<Standards> {
  const response = await fetch(new URL('/quality-standards', config.standardsUrl()), {
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Quality standards API: ${response.status}`);
  return standardsSchema.parse(await response.json());
}

export const riskCondition = 'defect_rate >= $1::numeric';
