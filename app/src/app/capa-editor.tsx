'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@repo/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@repo/ui/dialog';
import { Textarea } from '@repo/ui/textarea';

async function actionRequest(url: string, init?: RequestInit): Promise<{ content: string | null }> {
  const response = await fetch(url, init);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

function ActionForm({ batch }: { batch: string }) {
  const url = `/api/batches/${batch}/capa`;
  const [content, setContent] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    actionRequest(url, { signal: controller.signal }).then(({ content }) => {
      setContent(content ?? '');
      setReady(true);
    }).catch(() => {
      if (!controller.signal.aborted) setError('조치를 불러오지 못했습니다. 닫았다가 다시 열어 주세요.');
    });
    return () => controller.abort();
  }, [url]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const saved = await actionRequest(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      setContent(saved.content ?? '');
      setMessage('시정조치를 저장했습니다.');
    } catch (error) {
      setError(error instanceof Error && error.message.startsWith('조치 내용')
        ? error.message : '조치를 저장하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={save}>
      <label className="text-sm font-medium" htmlFor={`action-${batch}`}>조치 내용</label>
      <Textarea
        id={`action-${batch}`} value={content} maxLength={4000} required disabled={!ready || saving}
        placeholder={ready ? '배치에 대해 어떤 조치를 했는지 적어 주세요.' : '조치 불러오는 중…'}
        onChange={(event) => { setContent(event.target.value); setMessage(''); }}
      />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="text-sm">{message}</p>}
      <Button type="submit" disabled={!ready || saving || !content.trim()} isLoading={saving}>
        저장
      </Button>
    </form>
  );
}

export function CapaEditor({ batch }: { batch: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`${batch} 시정조치`}>조치</Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-2rem)] rounded-lg">
        <DialogHeader>
          <DialogTitle>{batch} 시정조치(CAPA)</DialogTitle>
          <DialogDescription>배치별로 조치 한 건을 남길 수 있습니다. 다시 저장하면 기존 기록을 수정합니다.</DialogDescription>
        </DialogHeader>
        {open && <ActionForm batch={batch} />}
      </DialogContent>
    </Dialog>
  );
}
