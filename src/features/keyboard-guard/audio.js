import catalog from './audio-catalog.json' with { type: 'json' };
const sample = (key) => ({
  ...catalog[key],
  volume: key === 'ship_hurt' ? 0.8 : catalog[key].volume / 0.65,
});
export const GUARD_AUDIO = {
  ...Object.fromEntries(Object.keys(catalog).map((key) => [key, sample(key)])),
  guardHurt: { ...sample('ship_hurt'), fallback: 'missed' },
  click: sample('ui_click'),
  select: sample('ui_click'),
  deselect: sample('ui_click'),
  start: sample('ship_start'),
  finish: sample('game_over'),
  record: sample('victory'),
  wrong: sample('low_hp'),
};
export const GUARD_AUDIO_OPTIONS = { scope: 'guard', generatedMusic: false };
export function playGuardEvents(events, play, { assessment = false, destroyed = 0 } = {}) {
  const ended = events.includes('lost') || events.includes('won');
  if (ended && !assessment) play(events.includes('won') ? 'record' : 'finish');
  if (events.includes('damage')) play('guardHurt');
  let variant = Math.max(0, destroyed - events.filter((e) => e === 'explosion').length);
  for (const event of events) {
    if (event === 'shot') play('laser_shot');
    if (event === 'explosion') {
      play('meteor_hit');
      play(`meteor_break_0${(variant++ % 3) + 1}`);
    }
    if (event === 'energy') play('energy_gain');
    if (event === 'shield_ready') play('shield_activate');
    if (event === 'shield') play('shield_block');
    if (event === 'low_hp') play('low_hp');
    if (event === 'wrong') play('wrong');
    if (event === 'rest') play('wave_clear');
    if (event === 'wave2') play('boost_light_start');
    if (event === 'wave3') play('boost_heavy_start');
  }
}
