import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGuard, guardTick } from '../src/features/keyboard-guard/engine.js';
import { playGuardEvents, GUARD_AUDIO } from '../src/features/keyboard-guard/audio.js';
import { GameAudio } from '../src/game/audio.js';

test('hurt cues follow real HP loss once, never a shield/protected collision, including final HP', () => {
  const s = createGuard();
  s.spawnAt = 999;
  s.time = 1;
  const collide = () => {
    s.targets.push({
      id: s.nextId++,
      key: 'a',
      state: 'falling',
      x: s.config.ship.x,
      y: s.config.ship.y,
      vx: 0,
      vy: 0,
      rotation: 0,
    });
    guardTick(s, 0.01);
    const events = s.events.splice(0),
      played = [];
    playGuardEvents(events, (k) => played.push(k));
    return played;
  };
  assert.deepEqual(collide(), ['guardHurt']);
  assert.equal(s.lives, 4);
  assert.equal(s.hurtAt, s.time);
  assert.deepEqual(collide(), []);
  assert.equal(s.lives, 4);
  s.time += 2;
  s.energy = 5;
  assert.deepEqual(collide(), ['shield_block']);
  assert.equal(s.lives, 4);
  assert.equal(s.energy, 0);
  s.time += 2;
  s.lives = 1;
  assert.deepEqual(collide(), ['finish', 'guardHurt']);
  assert.equal(s.lives, 0);
  assert.equal(s.status, 'lost');
  assert.deepEqual(collide(), []);
});
test('three distinct real WAV candidates are 150–300 ms and default matches source manifest', () => {
  const hashes = new Set();
  for (const key of ['a', 'b', 'c']) {
    const b = readFileSync(`public/guard-audio/ship_hurt_${key}.wav`);
    assert.equal(b.toString('ascii', 0, 4), 'RIFF');
    assert.equal(b.toString('ascii', 8, 12), 'WAVE');
    const seconds = b.readUInt32LE(40) / b.readUInt32LE(28);
    assert.ok(seconds >= 0.15 && seconds <= 0.3);
    hashes.add(b.toString('base64'));
  }
  assert.equal(hashes.size, 3);
  assert.equal(GUARD_AUDIO.guardHurt.src, '/guard-audio/ship_hurt_a.wav');
});
test('hurt samples use existing effects gain/mute, one source, and cleanup', () => {
  const param = { setValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} };
  let started = 0,
    stopped = 0,
    connections = [];
  const context = {
    state: 'running',
    currentTime: 1,
    createGain: () => ({
      gain: param,
      connect(destination) {
        connections.push(destination);
      },
      disconnect() {},
    }),
    createBufferSource: () => ({
      connect() {},
      disconnect() {},
      start() {
        started++;
      },
      stop() {
        stopped++;
      },
    }),
  };
  const audio = new GameAudio(() => context, GUARD_AUDIO);
  audio.context = context;
  audio.effectsGain = {};
  audio.buffers.guardHurt = { duration: 0.22 };
  audio.play('guardHurt');
  assert.equal(started, 1);
  assert.ok(connections.includes(audio.effectsGain));
  audio.preferences.effectsEnabled = false;
  audio.play('guardHurt');
  assert.equal(started, 1);
  audio.preferences.effectsEnabled = true;
  audio.preferences.effectsVolume = 0;
  audio.play('guardHurt');
  assert.equal(started, 1);
  audio.stopEffects();
  assert.equal(stopped, 1);
});
