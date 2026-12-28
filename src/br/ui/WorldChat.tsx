import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MessageCircle, SendHorizontal } from 'lucide-react';
import { chat, useChat, type Line } from '../client/chat';
import { ui } from '../client/uiSound';
import { SAY_MAX } from '../shared/say';

const CODE_RE = /\b[A-HJ-NP-Z2-9]{5}\b/;

function findCode(text: string): string | null {
  const m = CODE_RE.exec(text);
  return m ? m[0] : null;
}

function ChatLineRow({ l, onCode, compact }: { l: Line; onCode?: (code: string) => void; compact?: boolean }) {
  const code = !compact && onCode ? findCode(l.text) : null;
  return (
    <p className={`wc-row ${l.me ? 'me' : ''}`}>
      <b translate="no">{l.name}</b>
      <span translate="no">{l.text}</span>
      {code && (
        <button
          type="button"
          className="wc-join"
          aria-label={`เข้าร่วมห้อง ${code}`}
          onClick={(e) => {
            e.stopPropagation();
            ui.deploy();
            onCode?.(code);
          }}
        >
          เข้าร่วม
        </button>
      )}
    </p>
  );
}

/** Minimal, collapsible bottom-right World Chat widget for the home screen and queue. */
export function WorldChat({ onCode, connected = true }: { onCode?: (code: string) => void; connected?: boolean }) {
  const c = useChat();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [seenId, setSeenId] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const errTimer = useRef(0);

  const lines = c.lines.world ?? [];
  const lastLine = lines.at(-1);
  const lastId = lastLine?.id ?? 0;

  useEffect(() => {
    if (!c.on || !connected) return;
    void chat.look('world');
  }, [c.on, connected]);

  useEffect(() => {
    if (open && lastId > seenId) setSeenId(lastId);
  }, [open, lastId, seenId]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({ top: 1e6 });
  }, [open, lastId]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => () => window.clearTimeout(errTimer.current), []);

  if (!c.on || !connected) return null;

  const hasUnread = !open && lines.some((l) => !l.me && l.seen > 0 && l.id > seenId);
  const preview = lines.slice(-2);

  const toggle = (next: boolean) => {
    ui.select();
    if (next && lastId > seenId) setSeenId(lastId);
    setOpen(next);
  };

  const send = async () => {
    const clean = text.trim();
    if (!clean) return;
    const r = await chat.say('world', clean);
    window.clearTimeout(errTimer.current);
    if (r.ok) {
      setErr('');
      setText('');
    } else {
      setErr(r.error ?? '');
      errTimer.current = window.setTimeout(() => setErr(''), 3500);
    }
  };

  if (!open) {
    return (
      <div className="wc wc-pill" role="region" aria-label="แชทโลก">
        <button
          type="button"
          className="wc-bar"
          aria-expanded="false"
          aria-label="เปิดแชทโลก"
          onClick={() => toggle(true)}
        >
          <span className="wc-ic" aria-hidden>
            <MessageCircle size={15} strokeWidth={2} />
            {hasUnread && <i className="wc-dot" />}
          </span>
          <span className="wc-prev">
            {preview.length > 0
              ? preview.map((l) => <ChatLineRow key={l.id} l={l} compact />)
              : <em className="wc-ph">แชทโลก • พิมพ์คุยหรือหาเพื่อนเล่น</em>}
          </span>
        </button>
      </div>
    );
  }

  return (
    <section
      className="wc wc-open"
      aria-label="แชทโลก"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') toggle(false);
      }}
    >
      <header className="wc-hd">
        <span className="wc-title">
          <MessageCircle size={14} strokeWidth={2} aria-hidden />
          <span>แชทโลก</span>
        </span>
        <button
          type="button"
          className="wc-min"
          aria-label="ย่อแชทโลก"
          onClick={() => toggle(false)}
        >
          <ChevronDown size={16} />
        </button>
      </header>
      <div className="wc-list" ref={listRef} aria-live="polite">
        {lines.length > 0
          ? lines.map((l) => <ChatLineRow key={l.id} l={l} onCode={onCode} />)
          : <p className="wc-empty">ยังไม่มีข้อความ ทักทายหรือชวนเพื่อนเล่นได้เลย</p>}
      </div>
      {err && <p className="wc-err" role="alert">{err}</p>}
      <form
        className="wc-form"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          ref={inputRef}
          className="wc-in"
          value={text}
          maxLength={SAY_MAX}
          placeholder="พิมพ์คุยในแชทโลก..."
          aria-label="พิมพ์คุยในแชทโลก"
          enterKeyHint="send"
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="submit"
          className="wc-send"
          aria-label="ส่งข้อความ"
          disabled={!text.trim()}
        >
          <SendHorizontal size={15} />
        </button>
      </form>
    </section>
  );
}
