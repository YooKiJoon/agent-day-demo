import type { Pool, PoolClient } from 'pg';

import { qualityColumns, riskCondition, type Standards } from './quality-standards';

const aggregate = { avg: 'AVG', sum: 'SUM' } as const;

export async function getMetrics(db: Pool | PoolClient, standards: Standards) {
  return Promise.all(standards.metrics.map(async (metric) => {
    const values: number[] = [];
    let expression: string;
    if (metric.operation === 'count') {
      expression = 'COUNT(*)';
      if (metric.filter === 'risk') {
        expression += ` FILTER (WHERE ${riskCondition})`;
        values.push(standards.batchRisk.value);
      }
    } else {
      expression = `${aggregate[metric.operation]}(${qualityColumns[metric.field]})`;
    }

    const exceedsWarning = 'value >= $' + (values.length + 1) + '::numeric';
    if (metric.warning) values.push(metric.warning.value);
    const { rows: [result] } = await db.query<{ value: string | null; warning: boolean }>(
      `SELECT ROUND(value, 2)::text AS value,
              ${metric.warning ? `(${exceedsWarning}) IS TRUE` : 'false'} AS warning
         FROM (SELECT (${expression})::numeric AS value FROM production_batches) aggregate`,
      values,
    );
    return {
      ...metric,
      value: result.value === null ? null : Number(result.value),
      isWarning: result.warning,
    };
  }));
}
