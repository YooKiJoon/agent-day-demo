import { Pool, type PoolClient } from 'pg';

import { config } from '@/config/env';

const globalForRead: typeof globalThis & { qualityReadonlyPool?: Pool } = globalThis;

export async function readQuality<T>(read: (client: PoolClient) => Promise<T>): Promise<T> {
  const pool = globalForRead.qualityReadonlyPool ??= new Pool({
    connectionString: config.readonlyUrl(),
    connectionTimeoutMillis: 5000,
    max: 5,
  });
  const client = await pool.connect();
  try {
    await client.query('BEGIN READ ONLY');
    const result = await read(client);
    await client.query('COMMIT');
    client.release();
    return result;
  } catch (error) {
    client.release(true);
    throw error;
  }
}
