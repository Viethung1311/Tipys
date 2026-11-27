import { useCallback, useEffect, useRef, useState } from 'react';
import { GameAudio, normalizeAudio } from '../game/audio.js';
import { load, save } from '../game/config.js';

const NO_SAMPLES = {};
const DEFAULT_OPTIONS = {};
export default function useGameAudio(active, samples = NO_SAMPLES, options = DEFAULT_OPTIONS) {
  const [preferences, setPreferences] = useState(() =>
    normalizeAudio(load('tipy-audio', {}), load('tipy-muted', false)),
  );
  const engine = useRef(null);
  useEffect(() => {
    const audio = new GameAudio(undefined, samples, options);
    engine.current = audio;
    const unlock = () => audio.unlock();
    const click = (event) => {
      const button = event.target.closest?.('button');
      const owner = button?.closest('[data-game-audio]')?.dataset.gameAudio;
      if (owner !== options.scope) return;
      if (
        !button ||
        button.disabled ||
        button.closest('[data-audio-control]') ||
        button.closest('.touchboard')
      )
        return;
      audio.unlock();
      const picker = button.closest('.picker');
      audio.play(
        picker ? (button.getAttribute('aria-pressed') === 'true' ? 'deselect' : 'select') : 'click',
      );
    };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock);
    document.addEventListener('click', click, true);
    const changed = ({ detail }) =>
      setPreferences((previous) =>
        JSON.stringify(previous) === JSON.stringify(detail) ? previous : normalizeAudio(detail),
      );
    window.addEventListener('tipy-audio-preferences', changed);
    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
      document.removeEventListener('click', click, true);
      window.removeEventListener('tipy-audio-preferences', changed);
      audio.destroy();
      engine.current = null;
    };
  }, [samples, options]);
  useEffect(() => {
    save('tipy-audio', preferences);
    engine.current?.configure(preferences);
    window.dispatchEvent(new window.CustomEvent('tipy-audio-preferences', { detail: preferences }));
  }, [preferences]);
  useEffect(() => {
    engine.current?.setActive(active);
  }, [active]);
  const play = useCallback((kind, sample) => engine.current?.play(kind, sample), []);
  const setLoop = useCallback((kind) => engine.current?.setLoop(kind), []);
  return { preferences, setPreferences, play, setLoop };
}
