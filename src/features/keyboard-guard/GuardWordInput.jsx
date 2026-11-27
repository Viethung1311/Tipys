import { useEffect, useRef } from 'react';
const messages = {
  empty: 'Gõ từ để bắn',
  correct: 'Tiếp tục gõ…',
  wrong: 'Chưa đúng',
  composing: 'Đang ghép dấu…',
  ready: 'Nhấn Enter để kiểm tra và bắn',
  fired: 'Đã bắn!',
  'lost-target': 'Mục tiêu đã qua. Gõ từ khác nhé.',
};
export default function GuardWordInput({
  value,
  feedback,
  disabled,
  onValue,
  confirmationMode = 'enter',
}) {
  const input = useRef(null),
    composing = useRef(false),
    skip = useRef(null),
    cancelled = useRef(false),
    imeEnter = useRef(false),
    committed = useRef(false);
  useEffect(() => {
    if (feedback === 'lost-target' && composing.current) cancelled.current = true;
  }, [feedback]);
  useEffect(() => {
    if (!disabled) input.current?.focus({ preventScroll: true });
    else {
      composing.current = false;
      committed.current = false;
      imeEnter.current = false;
      skip.current = null;
    }
  }, [disabled]);
  return (
    <>
      <input
        ref={input}
        aria-label="Gõ từ để bắn"
        value={value}
        disabled={disabled}
        maxLength={80}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="Gõ từ ở đây"
        inputMode="text"
        enterKeyHint={confirmationMode === 'enter' ? 'go' : 'done'}
        onCompositionStart={() => {
          cancelled.current = false;
          composing.current = true;
          onValue(input.current.value, { composing: true });
        }}
        onCompositionUpdate={() => {
          composing.current = true;
        }}
        onCompositionEnd={(e) => {
          composing.current = false;
          committed.current = true;
          skip.current = e.currentTarget.value;
          if (cancelled.current) {
            cancelled.current = false;
            onValue('', { composing: false });
            return;
          }
          onValue(e.currentTarget.value, { composing: false });
        }}
        onChange={(e) => {
          if (cancelled.current) return;
          const text = e.currentTarget.value;
          if (!composing.current && skip.current === text) {
            skip.current = null;
            return;
          }
          skip.current = null;
          if (!composing.current && !e.nativeEvent.isComposing) committed.current = false;
          onValue(text, { composing: composing.current || e.nativeEvent.isComposing });
        }}
        onKeyDown={(e) => {
          // Let the native input/IME own all editing, including repeated deletion.
          if (e.key !== 'Enter') {
            committed.current = false;
            if (e.repeat && e.key.length === 1 && !composing.current && !e.nativeEvent.isComposing)
              e.preventDefault();
            return;
          }
          e.stopPropagation();
          if (composing.current || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) {
            imeEnter.current = true;
            return;
          }
          e.preventDefault();
          if (committed.current) {
            committed.current = false;
            imeEnter.current = true;
            return;
          }
          if (e.repeat || imeEnter.current || disabled) return;
          if (confirmationMode === 'enter') onValue(e.currentTarget.value, { confirm: true });
        }}
        onKeyUp={(e) => {
          if (e.key === 'Enter') {
            e.stopPropagation();
            imeEnter.current = false;
            committed.current = false;
          }
        }}
        onBlur={() => {
          composing.current = false;
          imeEnter.current = false;
          committed.current = false;
          skip.current = null;
        }}
      />
      <span className="guard-input-feedback" role="status" aria-live="polite">
        {messages[feedback] || messages.empty}
      </span>
    </>
  );
}
