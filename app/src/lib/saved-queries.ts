import { randomBytes } from 'node:crypto';

import type { BatchFilter } from './quality-batches';
import type { Standards } from './quality-standards';

type SavedQuery = {
  filter: BatchFilter;
  risk: Standards['batchRisk'];
  expires: number;
};

const ttl = 15 * 60 * 1000;
const limit = 500;
const storage: typeof globalThis & { qualitySavedQueries?: Map<string, SavedQuery> } = globalThis;
const queries = storage.qualitySavedQueries ??= new Map();

export function saveQuery(filter: BatchFilter, risk: Standards['batchRisk']) {
  const now = Date.now();
  for (const [id, query] of queries) if (query.expires <= now) queries.delete(id);
  const oldest = queries.keys().next();
  if (queries.size >= limit && !oldest.done) queries.delete(oldest.value);
  const id = randomBytes(16).toString('hex');
  queries.set(id, { filter, risk, expires: now + ttl });
  return id;
}

export function getQuery(id: string) {
  const query = queries.get(id);
  if (query && query.expires > Date.now()) return query;
  queries.delete(id);
}
