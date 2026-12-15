import { z } from 'zod';

import { database } from '@/lib/db';
import { parseBatchNumber } from '@/lib/quality-batches';

type Context = { params: Promise<{ batchId: string }> };
type Action = { content: string | null };
const input = z.object({ content: z.string().trim().min(1).max(4000) }).strict();
const missingBatch = () => Response.json({ error: '배치를 찾을 수 없습니다.' }, { status: 404 });

export async function GET(_request: Request, { params }: Context) {
  const id = parseBatchNumber((await params).batchId);
  if (id === null) return missingBatch();
  try {
    const { rows: [action] } = await database().query<Action>(
      `SELECT c.content FROM production_batches b
       LEFT JOIN corrective_actions c ON c.batch_id = b.id WHERE b.id = $1`, [id],
    );
    return action ? Response.json(action) : missingBatch();
  } catch (error) {
    console.error('CAPA read failed', error);
    return Response.json({ error: '시정조치를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  const id = parseBatchNumber((await params).batchId);
  if (id === null) return missingBatch();
  const body = input.safeParse(await request.json().catch(() => undefined));
  if (!body.success) {
    return Response.json({ error: '조치 내용을 1~4,000자로 입력하세요.' }, { status: 400 });
  }
  try {
    const { rows: [action] } = await database().query<Action>(
      `INSERT INTO corrective_actions (batch_id, content)
       SELECT id, $2 FROM production_batches WHERE id = $1
       ON CONFLICT (batch_id) DO UPDATE SET content = EXCLUDED.content
       RETURNING content`, [id, body.data.content],
    );
    return action ? Response.json(action) : missingBatch();
  } catch (error) {
    console.error('CAPA save failed', error);
    return Response.json({ error: '시정조치를 저장하지 못했습니다.' }, { status: 500 });
  }
}
