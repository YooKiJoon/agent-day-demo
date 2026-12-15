import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card, CardContent, CardHeader } from '@repo/ui/card';
import { Link } from '@repo/ui/link';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '@repo/ui/table';

import { getBatches, pageSize } from '@/lib/quality-batches';
import { CapaEditor } from './capa-editor';

const number = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });
const batchUrl = (page: number, riskOnly: boolean) => `/?page=${page + 1}${riskOnly ? '&risk=1' : ''}#batches`;

export function BatchList({
  result, page, riskOnly, threshold,
}: {
  result: Awaited<ReturnType<typeof getBatches>>;
  page: number;
  riskOnly: boolean;
  threshold: number;
}) {
  const pages = Math.ceil(result.total / pageSize);
  return (
    <section id="batches" aria-labelledby="batch-heading">
      <Card className="min-w-0">
        <CardHeader className="gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div className="space-y-1">
            <h2 id="batch-heading">배치 목록</h2>
            <p className="text-sm text-muted-foreground">
              1,000개당 불량이 {number.format(threshold)}개 이상이면 위험입니다.
            </p>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="배치 필터">
            <Button asChild size="sm" variant={riskOnly ? 'outline' : 'default'}>
              <Link href={batchUrl(0, false)} aria-current={riskOnly ? undefined : 'true'}>전체</Link>
            </Button>
            <Button asChild size="sm" variant={riskOnly ? 'default' : 'outline'}>
              <Link href={batchUrl(0, true)} aria-current={riskOnly ? 'true' : undefined}>위험만</Link>
            </Button>
          </nav>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          {result.batches.length ? (
            <TableElement aria-label="생산 배치" className="whitespace-nowrap tabular-nums">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead scope="col">배치</TableHead>
                  <TableHead scope="col" className="text-right">생산량 (개)</TableHead>
                  <TableHead scope="col" className="text-right">
                    불량률 <span className="block text-xs sm:inline">(1,000개당)</span>
                  </TableHead>
                  <TableHead scope="col">판정</TableHead>
                  <TableHead scope="col" className="text-right">시정조치</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.batches.map((batch) => (
                  <TableRow key={batch.id}>
                    <TableCell className="font-medium">{batch.id}</TableCell>
                    <TableCell className="text-right">{number.format(batch.volume)}</TableCell>
                    <TableCell className="text-right">{batch.rate.toFixed(2)}</TableCell>
                    <TableCell><Badge variant={batch.risk ? 'destructive' : 'secondary'}>{batch.risk ? '위험' : '정상'}</Badge></TableCell>
                    <TableCell className="text-right"><CapaEditor batch={batch.id} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </TableElement>
          ) : <p className="py-6 text-sm text-muted-foreground">{pages ? '이 페이지에 배치가 없습니다.' : '조건에 맞는 배치가 없습니다.'}</p>}
          <nav aria-label="배치 페이지" className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
            <p className="text-sm text-muted-foreground">총 {number.format(result.total)}개{pages > 0 && ` · ${Math.min(page + 1, pages)} / ${pages} 페이지`}</p>
            <div className="flex gap-2">
              {page > 0 && <Button asChild variant="outline" size="sm"><Link href={batchUrl(Math.min(page - 1, Math.max(0, pages - 1)), riskOnly)}>이전</Link></Button>}
              {page + 1 < pages && <Button asChild variant="outline" size="sm"><Link href={batchUrl(page + 1, riskOnly)}>다음</Link></Button>}
            </div>
          </nav>
        </CardContent>
      </Card>
    </section>
  );
}
