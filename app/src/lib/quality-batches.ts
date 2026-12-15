import type { Pool, PoolClient } from 'pg';

import { riskCondition, type Standards } from './quality-standards';

export const pageSize = 20;

export type BatchFilter = { riskOnly: boolean; batchId?: number };
type BatchRow = {
  id: number | null;
  volume: number;
  rate: string;
  score: string;
  supplier: string;
  risk: boolean;
};

export function batchNumber(id: number) {
  return `B-${String(id).padStart(4, '0')}`;
}

export function parseBatchNumber(value: string) {
  if (!/^B-\d{4,10}$/.test(value)) return null;
  const id = Number(value.slice(2));
  return id > 0 && id <= 2147483647 && batchNumber(id) === value ? id : null;
}

export async function getBatches(
  db: Pool | PoolClient, risk: Standards['batchRisk'], filter: BatchFilter, page: number,
) {
  const { rows } = await db.query<BatchRow & { total: number }>(
    `WITH matching AS (
       SELECT id, production_volume AS volume, ROUND(defect_rate, 2) AS rate,
              ROUND(quality_score, 2) AS score, ROUND(supplier_quality, 2) AS supplier,
              ${riskCondition} AS risk
         FROM production_batches
        WHERE ($2::integer IS NULL OR id = $2) ${filter.riskOnly ? `AND ${riskCondition}` : ''}
     ), paged AS (
       SELECT * FROM matching ORDER BY id LIMIT ${pageSize} OFFSET ($3::bigint * ${pageSize})
     )
     SELECT paged.*, totals.total
       FROM (SELECT COUNT(*)::integer AS total FROM matching) totals
       LEFT JOIN paged ON true ORDER BY paged.id`,
    [risk.value, filter.batchId ?? null, page],
  );
  return {
    total: rows[0].total,
    batches: rows.flatMap((row) => row.id === null ? [] : [{
      id: batchNumber(row.id),
      volume: row.volume,
      rate: Number(row.rate),
      score: Number(row.score),
      supplier: Number(row.supplier),
      risk: row.risk,
    }]),
  };
}
