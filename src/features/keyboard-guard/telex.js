import { createEngine, loadModule, REPLACE, PASSTHROUGH } from '@viettelex/core';
export const prepareGuardTelex = () => loadModule();

// Use syllable rules, without English auto-restore changing the student's answer.
export const TELEX_OPTIONS = {
  autoRestore: false,
  contextualEnglish: false,
  englishWordRestore: false,
};

export async function attachGuardTelex(field, onExternalIme) {
  const engine = await createEngine(TELEX_OPTIONS);
  let enabled = true,
    external = false,
    own = false,
    pending = null;
  let expectedValue = '',
    expectedCaret = -1;
  const reset = () => {
    engine.reset();
    engine.resetContext();
    expectedValue = '';
    expectedCaret = -1;
  };
  const yieldIme = () => {
    if (!enabled || external) return;
    external = true;
    reset();
    onExternalIme();
  };
  const before = (event) => {
    if (own || !enabled || external || field.disabled) return;
    if (event.isComposing || event.inputType.includes('Composition')) return;
    // Paste, undo, replacement and deletion remain native edits, never Telex sources.
    if (event.inputType !== 'insertText' || !event.cancelable || event.data?.length !== 1) {
      reset();
      return;
    }
    const ch = event.data;
    if (/[^\x20-\x7e]/.test(ch)) {
      yieldIme();
      return;
    }
    const start = field.selectionStart,
      end = field.selectionEnd;
    if (field.value !== expectedValue || start !== expectedCaret || start !== end) {
      reset();
      // Rebuild from actual text before the caret after any native edit or navigation.
      const word = field.value.slice(0, start).match(/[\p{L}\p{M}]+$/u)?.[0];
      if (word) engine.seed(word);
    }
    const letter = /^[A-Za-z]$/.test(ch);
    const action = letter ? engine.feed(ch) : engine.commitBoundary();
    let from = start,
      text = ch;
    if (action.kind === REPLACE) {
      from = Math.max(0, start - action.backspaces);
      text = action.insert + (letter ? '' : ch);
    } else if (letter && action.kind !== PASSTHROUGH) text = '';
    event.preventDefault();
    if (field.value.length - (end - from) + text.length > field.maxLength) {
      reset();
      return;
    }
    pending = { composing: letter, boundary: !letter ? ch : null };
    own = true;
    try {
      field.setSelectionRange(from, end);
      // Native editing preserves selection and the browser undo stack (setRangeText does not).
      const edited = field.ownerDocument.execCommand('insertText', false, text);
      if (!edited) {
        field.setRangeText(text, from, end, 'end');
        field.dispatchEvent(
          new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }),
        );
      }
      expectedValue = field.value;
      expectedCaret = field.selectionStart;
      if (!expectedValue) reset();
    } finally {
      own = false;
      pending = null;
    }
  };
  const input = (event) => {
    if (own) event.guardTelex = pending;
    else reset();
  };
  const composition = () => yieldIme();
  field.addEventListener('beforeinput', before);
  field.addEventListener('input', input);
  field.addEventListener('compositionstart', composition);
  return {
    setEnabled(value) {
      enabled = value;
      external = false;
      reset();
    },
    reset,
    destroy() {
      field.removeEventListener('beforeinput', before);
      field.removeEventListener('input', input);
      field.removeEventListener('compositionstart', composition);
      engine.destroy();
    },
  };
}
