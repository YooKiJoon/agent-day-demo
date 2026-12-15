import { Pool } from 'pg';

import { config } from '@/config/env';

const globalForDb: typeof globalThis & { qualityPool?: Pool } = globalThis;

export function database() {
  return globalForDb.qualityPool ??= new Pool({
    connectionString: config.databaseUrl(),
    connectionTimeoutMillis: 5000,
    statement_timeout: 10000,
  });
}
