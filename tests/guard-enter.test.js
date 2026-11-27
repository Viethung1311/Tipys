import test from 'node:test';
import assert from 'node:assert/strict';
import { createGuard, guardInput, guardTick } from '../src/features/keyboard-guard/engine.js';
import { GUARD_LEVEL } from '../src/features/keyboard-guard/level.js';
import {
  guardLevel,
  defaultGuardSettings,
  validGuardSettings,
} from '../src/features/keyboard-guard/settings.js';
import {
  createGuardAssessment,
  guardAssessmentInput,
  guardAssessmentTick,
  guardEvidence,
  replayGuardAssessment,
  upgradeGuardInput,
} from '../src/features/keyboard-guard/assessment.js';
const words = [
  'tiếng Việt',
  'trường học',
  'gia đình',
  'động vật',
  'thiên thạch',
  'phi thuyền',
  'nguyễn',
  'đường',
];
const game = (mode = 'enter') => {
  const s = createGuard({ ...GUARD_LEVEL, confirmationMode: mode });
  s.targets = words.map((key, i) => ({
    id: i + 1,
    key,
    x: 180 + i * 10,
    y: 300,
    state: 'falling',
  }));
  return s;
};
test('Enter default settings validate while old immutable assessment configs retain automatic rules', () => {
  assert.equal(defaultGuardSettings().confirmationMode, 'enter');
  assert.equal(guardLevel().confirmationMode, 'enter');
  assert.equal(createGuard().config.confirmationMode, undefined);
  assert.equal(
    validGuardSettings({ ...defaultGuardSettings(), confirmationMode: 'invalid' }),
    false,
  );
});
test('Enter counts confirmations, waits through IME, NFC only at comparison, preserves input and rejects wrong accents', () => {
  for (const text of words) {
    const s = game();
    guardInput(s, 't', { composing: true });
    assert.equal(s.inputTargetId, null);
    assert.equal(s.presses, 0);
    guardInput(s, text.normalize('NFD'));
    assert.equal(s.input, text.normalize('NFD'));
    assert.equal(s.bullets.length, 0);
    assert.equal(s.presses, 0);
    guardInput(s, text.normalize('NFD'), { confirm: true });
    assert.equal(s.bullets.length, 3);
    assert.equal(s.presses, 1);
    assert.equal(s.hits, 1);
    assert.equal(s.input, '');
    guardInput(s, text, { confirm: true, repeat: true });
    assert.equal(s.bullets.length, 3);
  }
  const s = game();
  guardInput(s, 'duong');
  assert.notEqual(s.inputFeedback, 'wrong');
  assert.equal(s.events.length, 0);
  guardInput(s, 'duong', { confirm: true });
  assert.equal(s.input, 'duong');
  assert.equal(s.inputFeedback, 'wrong');
  assert.deepEqual(s.events, ['wrong']);
  assert.equal(s.lives, 5);
  guardInput(s, 'đường', { confirm: true });
  assert.equal(s.presses, 2);
  assert.equal(s.hits, 1);
  guardInput(s, '', { confirm: true });
  assert.equal(s.presses, 2);
});
test('auto waits for composition before target lock; expired Enter target reselects safely', () => {
  const s = game('auto');
  guardInput(s, 't', { composing: true });
  assert.equal(s.inputTargetId, null);
  guardInput(s, 'tiếng Việt', { composing: true });
  assert.equal(s.bullets.length, 0);
  guardInput(s, 'tiếng Việt');
  assert.equal(s.targets[0].state, 'targeted');
  const e = game();
  guardInput(e, 'đường');
  e.targets = e.targets.filter((t) => t.key !== 'đường');
  guardInput(e, 'đường', { confirm: true });
  assert.equal(e.bullets.length, 0);
  assert.equal(e.input, 'đường');
});
test('Enter proof replay uses the same explicit confirmation and actual Unicode input', () => {
  const section = {
    id: 'guard',
    type: 'guard',
    items: [{ id: 'assigned', target: 'đường' }],
    order: 'sequential',
    config: { ...GUARD_LEVEL, confirmationMode: 'enter', waves: 1, totalTargets: 1 },
    passScore: 0,
    goodScore: 10,
  };
  const run = createGuardAssessment(section, 'attempt');
  while (!run.state.targets.some((t) => t.y > 0)) guardAssessmentTick(run);
  guardAssessmentInput(run, 'đường'.normalize('NFD'), { composing: true });
  guardAssessmentInput(run, 'đường'.normalize('NFD'));
  assert.equal(run.state.bullets.length, 0);
  guardAssessmentInput(run, 'đường'.normalize('NFD'), { confirm: true });
  const evidence = guardEvidence(run),
    replayed = replayGuardAssessment(section, 'attempt', evidence);
  assert.equal(replayed.state.bullets.length, 3);
  assert.equal(replayed.state.presses, 1);
  assert.equal(evidence.inputs.at(-1)[3], 2);
});
import { GameAudio } from '../src/game/audio.js';
import {
  GUARD_AUDIO,
  GUARD_AUDIO_OPTIONS,
  playGuardEvents,
} from '../src/features/keyboard-guard/audio.js';
test('one engine loop switches once, stops on pause/mute/destroy; no generated background music', () => {
  const param = { setValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} };
  let starts = 0,
    stops = 0;
  const buffer = () => ({
    sampleRate: 1000,
    length: 1000,
    numberOfChannels: 1,
    getChannelData: () => new Float32Array(1000),
  });
  const ctx = {
    state: 'running',
    currentTime: 0,
    createBuffer: buffer,
    createGain: () => ({ gain: param, connect() {}, disconnect() {} }),
    createBufferSource: () => {
      let assigned = false;
      return {
        set buffer(v) {
          assert.equal(assigned, false);
          assigned = true;
        },
        connect() {},
        disconnect() {},
        start() {
          starts++;
        },
        stop() {
          stops++;
        },
      };
    },
    close: () => Promise.resolve(),
  };
  const a = new GameAudio(() => ctx, GUARD_AUDIO, GUARD_AUDIO_OPTIONS);
  a.context = ctx;
  a.effectsGain = { gain: param };
  a.musicGain = { gain: param };
  a.buffers.engine_normal_loop = buffer();
  a.buffers.boost_light_loop = buffer();
  a.setActive(true);
  a.setLoop('engine_normal_loop');
  a.setLoop('engine_normal_loop');
  a.syncLoop();
  assert.equal(starts, 1);
  a.setLoop('boost_light_loop');
  assert.equal(starts, 2);
  assert.equal(stops, 1);
  a.setActive(false);
  assert.equal(stops, 2);
  a.setActive(true);
  assert.equal(starts, 3);
  a.configure({ ...a.preferences, effectsEnabled: false, musicEnabled: true });
  assert.equal(stops, 3);
  assert.equal(a.musicTimer, null);
  a.destroy();
  assert.equal(stops, 3);
  const calls = [];
  playGuardEvents(['won'], (kind) => calls.push(kind), { assessment: true });
  assert.deepEqual(calls, []);
});
test('old assessment progress keeps its proof prefix and upgrades subsequent IME typing once', () => {
  const section = {
    id: 'guard',
    type: 'guard',
    items: [{ id: 'one', target: 'trường học' }],
    order: 'sequential',
    config: { ...GUARD_LEVEL, waves: 1, totalTargets: 1 },
  };
  const run = createGuardAssessment(section, 'old-attempt');
  while (!run.state.targets.some((t) => t.y > 0)) guardAssessmentTick(run);
  guardAssessmentInput(run, 't', { composing: true });
  const prefix = structuredClone(run.inputs);
  upgradeGuardInput(run);
  upgradeGuardInput(run);
  assert.equal(run.inputs.length, prefix.length + 1);
  assert.deepEqual(run.inputs.slice(0, prefix.length), prefix);
  guardAssessmentInput(run, 'trường học', { composing: true });
  assert.equal(run.state.inputTargetId, null);
  guardAssessmentInput(run, 'trường học');
  const replayed = replayGuardAssessment(section, 'old-attempt', guardEvidence(run));
  assert.equal(replayed.state.bullets.length, 3);
  assert.equal(replayed.state.config.inputRulesVersion, 2);
});
test('auto composition completion prefers the actual accented word over a nearer folded homograph', () => {
  const s = game('auto');
  s.targets = [
    { id: 1, key: 'dương', x: 240, y: 600, state: 'falling' },
    { id: 2, key: 'đường', x: 120, y: 300, state: 'falling' },
  ];
  guardInput(s, 'đường', { composing: true });
  guardInput(s, 'đường');
  assert.equal(s.targets[0].state, 'falling');
  assert.equal(s.targets[1].state, 'targeted');
});
