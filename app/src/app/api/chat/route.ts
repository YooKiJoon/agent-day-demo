import { z } from 'zod';

import { generateUi } from '@/lib/generate-ui';

export const runtime = 'nodejs';
const question = z.string().trim().min(1).max(500);
const requestSchema = z.object({ question, history: z.array(question).max(6).default([]) }).strict();

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return Response.json({ error: '질문을 1~500자로 입력하세요.' }, { status: 400 });
  try {
    return Response.json(await generateUi(parsed.data.question, parsed.data.history));
  } catch (error) {
    console.error('Quality chat failed', error instanceof Error ? error.message : 'Unknown error');
    return Response.json({ error: '품질 답변을 준비하지 못했습니다. 다시 시도해 주세요.' }, { status: 502 });
  }
}
