import React, { useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Input from '../../src/features/keyboard-guard/GuardWordInput.jsx';
import { createGuard, guardInput } from '../../src/features/keyboard-guard/engine.js';
import { GUARD_LEVEL } from '../../src/features/keyboard-guard/level.js';
function App() {
  const s = useRef(null);
  if (!s.current) {
    s.current = createGuard({
      ...GUARD_LEVEL,
      confirmationMode: new URLSearchParams(location.search).get('mode') || 'enter',
    });
    s.current.targets = [
      'tiếng Việt',
      'trường học',
      'gia đình',
      'động vật',
      'thiên thạch',
      'phi thuyền',
      'nguyễn',
      'đường',
    ].map((key, i) => ({
      id: i + 1,
      key,
      x: 120 + i * 20,
      y: 300,
      state: 'falling',
      vx: 0,
      vy: 0,
    }));
  }
  const [v, set] = useState({ value: '', feedback: 'empty' }),
    [log, logs] = useState([]);
  return (
    <main>
      <h1>Thử nhập Vệ binh · local</h1>
      <Input
        confirmationMode={new URLSearchParams(location.search).get('mode') || 'enter'}
        value={v.value}
        feedback={v.feedback}
        onValue={(value, o) => {
          guardInput(s.current, value, o);
          set({ value: s.current.input, feedback: s.current.inputFeedback });
          logs((old) => [
            ...old.slice(-30),
            JSON.stringify({
              value,
              o,
              input: s.current.input,
              target: s.current.inputTargetId,
              presses: s.current.presses,
              bullets: s.current.bullets.length,
            }),
          ]);
          return s.current.input;
        }}
      />
      <button
        type="button"
        onClick={() => {
          s.current = null;
          set({ value: '', feedback: 'empty' });
          logs([]);
        }}
      >
        Xóa nhật ký / lượt mới
      </button>
      <pre id="log">{log.join('\n')}</pre>
    </main>
  );
}
createRoot(document.getElementById('root')).render(<App />);
