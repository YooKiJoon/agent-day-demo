'use client';

import type { Spec } from '@json-render/core';
import { MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { Button } from '../button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../dialog';
import { GenerativeView } from '../generative-view';
import { Input } from '../input';

type Turn = { question: string; spec?: Spec; error?: string };
const suggestions = ['평균 불량률은 얼마야?', '위험 배치를 보여줘'];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [turns, busy, open]);

  async function ask(value: string) {
    const trimmed = value.trim();
    if (busy || !trimmed) return;
    const prior = turns.filter((turn) => turn.spec);
    const pending = { question: trimmed };
    setQuestion('');
    setBusy(true);
    setTurns([...turns, pending]);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, history: prior.slice(-6).map((turn) => turn.question) }),
      });
      if (!response.ok) throw new Error(`Chat response: ${response.status}`);
      const spec: Spec = await response.json();
      setTurns([...turns, { ...pending, spec }]);
    } catch {
      setTurns([...turns, { ...pending, error: '답변을 가져오지 못했습니다. 다시 시도해 주세요.' }]);
      setQuestion(trimmed);
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" className="fixed right-4 bottom-4 z-40 size-12 rounded-full shadow-lg" aria-label="품질 챗봇 열기">
          <MessageCircle aria-hidden="true" className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="inset-auto right-2 bottom-2 flex max-h-[85dvh] w-[calc(100%-1rem)] max-w-lg translate-0 flex-col gap-3 rounded-lg p-4 sm:right-4 sm:bottom-4">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle>품질 챗봇</DialogTitle>
          <DialogDescription>배치 품질과 요약 지표를 물어보세요. 시정조치는 조회하지 않습니다.</DialogDescription>
        </DialogHeader>
        <div ref={scroller} className="min-h-24 min-w-0 space-y-3 overflow-y-auto" aria-live="polite">
          {!turns.length && <div className="flex flex-wrap gap-2">
            {suggestions.map((text) => <Button key={text} size="sm" variant="outline" onClick={() => void ask(text)}>{text}</Button>)}
          </div>}
          {turns.map((turn, index) => (
            <div className="min-w-0 space-y-2" key={index}>
              <p className="ml-auto w-fit max-w-full rounded-lg bg-muted px-3 py-2 text-sm wrap-break-word">{turn.question}</p>
              {turn.error && <p role="alert" className="text-sm text-destructive">{turn.error}</p>}
              {turn.spec && <GenerativeView spec={turn.spec} />}
            </div>
          ))}
          {busy && <p role="status" className="text-sm text-muted-foreground">품질 데이터를 확인하는 중…</p>}
        </div>
        <form className="flex gap-2" onSubmit={submit}>
          <Input className="min-w-0" aria-label="품질 질문" placeholder="질문을 입력하세요" maxLength={500}
            value={question} onChange={(event) => setQuestion(event.target.value)} />
          <Button type="submit" disabled={busy || !question.trim()}>보내기</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
