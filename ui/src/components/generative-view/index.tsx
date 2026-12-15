'use client';

import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react';
import type { Spec } from '@json-render/core';
import { useEffect, useState } from 'react';
import type { z } from 'zod';

import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent, CardHeader, CardTitle } from '../card';
import { catalog, rowsSchema } from '../generative-catalog';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '../table';

const number = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });

function BatchResults({ query }: { query: string }) {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<z.infer<typeof rowsSchema>>();
  const [error, setError] = useState('');
  const loading = !data && !error;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/api/rows?id=${encodeURIComponent(query)}&page=${page}`, {
          signal: controller.signal,
        });
        if (response.status === 404) throw new Error('표가 만료되었습니다. 질문을 다시 보내 주세요.');
        if (!response.ok) throw new Error('표를 불러오지 못했습니다.');
        setData(rowsSchema.parse(await response.json()));
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error instanceof Error && error.message.startsWith('표')
            ? error.message : '표를 불러오지 못했습니다.');
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [query, page]);

  function move(next: number) {
    setData(undefined);
    setError('');
    setPage(next);
  }

  if (loading) return <p role="status" className="text-sm">표 불러오는 중…</p>;
  if (error || !data) return <p role="alert" className="text-sm text-destructive">{error} 질문을 다시 보낼 수 있습니다.</p>;
  if (!data.batches.length) return <p className="text-sm">조건에 맞는 배치가 없습니다.</p>;
  return (
    <div className="min-w-0 space-y-3">
      <TableElement aria-label="챗봇 배치 결과" className="whitespace-nowrap tabular-nums">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">배치</TableHead>
            <TableHead scope="col">생산량 (개)</TableHead>
            <TableHead scope="col">불량률 (1,000개당)</TableHead>
            <TableHead scope="col">품질 점수</TableHead>
            <TableHead scope="col">공급업체 품질</TableHead>
            <TableHead scope="col">판정</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.batches.map((batch) => (
            <TableRow key={batch.id}>
              <TableCell>{batch.id}</TableCell>
              <TableCell>{number.format(batch.volume)}</TableCell>
              <TableCell>{batch.rate.toFixed(2)}</TableCell>
              <TableCell>{number.format(batch.score)}</TableCell>
              <TableCell>{number.format(batch.supplier)}</TableCell>
              <TableCell>{batch.risk ? '위험' : '정상'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableElement>
      <nav className="flex flex-wrap items-center justify-between gap-2" aria-label="챗봇 표 페이지">
        <span className="text-xs text-muted-foreground">총 {number.format(data.total)}개 · {page + 1} 페이지</span>
        <div className="flex gap-1">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => move(page - 1)}>이전</Button>
          <Button size="sm" variant="outline" disabled={(page + 1) * data.pageSize >= data.total} onClick={() => move(page + 1)}>다음</Button>
        </div>
      </nav>
    </div>
  );
}

const { registry } = defineRegistry(catalog, {
  components: {
    Stack: ({ children }) => <div className="space-y-2">{children}</div>,
    Card: ({ props, children }) => (
      <Card className="min-w-0">
        <CardHeader className="p-3"><CardTitle>{props.title}</CardTitle></CardHeader>
        <CardContent className="px-3 pb-3">{children}</CardContent>
      </Card>
    ),
    Metric: ({ props }) => (
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <span>{props.label}</span>
        <strong className="text-lg tabular-nums">{props.value === null ? '집계 대상 없음' : number.format(props.value)}</strong>
        <span className="text-xs text-muted-foreground">{props.unit}</span>
      </p>
    ),
    Badge: ({ props }) => <Badge variant="destructive">{props.text}</Badge>,
    Text: ({ props }) => <p className="text-sm">{props.text}</p>,
    DataTable: ({ props }) => <BatchResults key={props.query} query={props.query} />,
  },
});

export function GenerativeView({ spec }: { spec: Spec }) {
  return (
    <JSONUIProvider registry={registry} initialState={spec.state ?? {}}>
      <Renderer spec={spec} registry={registry} />
    </JSONUIProvider>
  );
}
