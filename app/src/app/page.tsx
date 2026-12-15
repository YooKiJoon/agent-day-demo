import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/card';
import { Link } from '@repo/ui/link';

import { database } from '@/lib/db';
import { getBatches } from '@/lib/quality-batches';
import { getMetrics } from '@/lib/quality-metrics';
import { getStandards } from '@/lib/quality-standards';
import { BatchList } from './batch-list';

export const dynamic = 'force-dynamic';
const number = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });
const operation = { avg: '평균', count: '개수', sum: '합계' };

async function HomePage({ searchParams }: { searchParams: Promise<{ page?: string; risk?: string }> }) {
  const params = await searchParams;
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage - 1 : 0;
  const riskOnly = params.risk === '1';
  const standards = await getStandards().catch((error: unknown) => {
    console.error('Quality standards could not be loaded', error);
    return null;
  });
  const data = standards && await Promise.all([
    getMetrics(database(), standards),
    getBatches(database(), standards.batchRisk, { riskOnly }, page),
  ]);
  return (
    <main className="pb-24">
      <header className="space-y-2 border-b pb-5">
        <Badge variant="outline">품질 관리 · 데모</Badge>
        <h1 className="text-3xl">생산 품질 대시보드</h1>
        <p className="text-sm text-muted-foreground">전체 품질을 확인하고, 위험 배치에 남긴 조치를 관리하세요.</p>
      </header>
      {data && standards ? (
        <>
          <section aria-labelledby="quality-heading" className="space-y-3">
            <h2 id="quality-heading">품질 현황</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {data[0].map((metric) => (
                <Card key={metric.id}>
                  <CardHeader>
                    <CardTitle>{metric.name}</CardTitle>
                    <CardDescription>{operation[metric.operation]} · {metric.unit}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-3xl font-semibold tabular-nums">{metric.value === null ? '집계 대상 없음' : number.format(metric.value)}</p>
                    {metric.warning && <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      {metric.isWarning && <Badge variant="destructive">경고</Badge>}
                      {number.format(metric.warning.value)} 이상일 때 경고
                    </p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
          <BatchList result={data[1]} page={page} riskOnly={riskOnly} threshold={standards.batchRisk.value} />
        </>
      ) : (
        <Card role="alert">
          <CardHeader><CardTitle>품질 기준을 불러오지 못했습니다</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p>기준을 확인할 수 없어 현황과 배치 판정을 표시하지 않습니다.</p>
            <Button asChild variant="outline"><Link href="/">다시 불러오기</Link></Button>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

export default HomePage;
