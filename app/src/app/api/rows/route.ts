import { getBatches, pageSize } from '@/lib/quality-batches';
import { readQuality } from '@/lib/readonly-db';
import { getQuery } from '@/lib/saved-queries';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const id = search.get('id') ?? '';
  const rawPage = search.get('page') ?? '0';
  const page = Number(rawPage);
  if (!/^\d+$/.test(rawPage) || !Number.isSafeInteger(page) || page > 2147483647) {
    return Response.json({ error: '잘못된 페이지입니다.' }, { status: 400 });
  }
  const query = getQuery(id);
  if (!query) {
    return Response.json({ error: '표가 만료되었습니다. 질문을 다시 보내 주세요.' }, { status: 404 });
  }
  try {
    const result = await readQuality((db) => getBatches(db, query.risk, query.filter, page));
    return Response.json({ ...result, pageSize });
  } catch (error) {
    console.error('Chat batch page failed', error);
    return Response.json({ error: '표를 불러오지 못했습니다.' }, { status: 500 });
  }
}
