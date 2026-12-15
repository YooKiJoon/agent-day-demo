'use client';

import { Button } from '@repo/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/card';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>생산 품질 대시보드</h1>
      <Card role="alert">
        <CardHeader><CardTitle>품질 데이터를 불러오지 못했습니다</CardTitle></CardHeader>
        <CardContent><Button variant="outline" onClick={reset}>다시 시도</Button></CardContent>
      </Card>
    </main>
  );
}
