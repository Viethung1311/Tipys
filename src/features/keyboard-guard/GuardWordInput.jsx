import { useEffect, useRef, useState } from 'react';
const messages = {
  wrong: 'Chưa đúng',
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
  const [externalIme, setExternalIme] = useState(false);
  const [telexReady, setTelexReady] = useState(false);
  const [telexError, setTelexError] = useState(false);
  const useTelex = !externalIme && !telexError;
  const telex = useRef(null);
  const input = useRef(null),
    composing = useRef(false),
    skip = useRef(null),
    cancelled = useRef(false),
    imeEnter = useRef(false),
    committed = useRef(false);
  useEffect(() => {
    let alive = true;
    const field = input.current;
    import('./telex.js')
      .then(({ attachGuardTelex }) =>
        attachGuardTelex(field, () => {
          if (alive) setExternalIme(true);
        }),
      )
      .then((handle) => {
        if (!alive) return handle.destroy();
        telex.current = handle;
        setTelexReady(true);
      })
      .catch(() => {
        if (alive) {
          setTelexError(true);
          setExternalIme(true);
        }
      });
    return () => {
      alive = false;
      telex.current?.destroy();
      telex.current = null;
    };
  }, []);
  useEffect(() => {
    telex.current?.setEnabled(useTelex);
  }, [useTelex, telexReady]);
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
      telex.current?.reset();
    }
  }, [disabled, telexReady, useTelex]);
  return (
    <>
      <input
        ref={input}
        aria-label="Gõ từ để bắn"
        value={value}
        disabled={disabled || (useTelex && !telexReady)}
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
          if (
            useTelex &&
            confirmationMode === 'auto' &&
            e.nativeEvent.guardTelex?.boundary === ' '
          ) {
            // Space commits the current word, but belongs to the answer only if it continues a phrase.
            if (onValue(text.slice(0, -1), { composing: false }) !== '')
              onValue(text, { composing: true });
            return;
          }
          onValue(text, {
            composing:
              composing.current ||
              e.nativeEvent.isComposing ||
              Boolean(e.nativeEvent.guardTelex?.composing ?? useTelex),
          });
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
          telex.current?.reset();
          if (confirmationMode === 'enter') onValue(e.currentTarget.value, { confirm: true });
          else if (useTelex) onValue(e.currentTarget.value, { composing: false });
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
      {(telexError || ['wrong', 'fired', 'lost-target'].includes(feedback)) && (
        <span className="guard-input-feedback" role="status" aria-live="polite">
          {telexError ? 'Chưa tải được Telex. Em tải lại trang để thử nhé.' : messages[feedback]}
        </span>
      )}
    </>
  );
}
