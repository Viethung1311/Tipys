import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(process.argv[2] || 'C:/Users/boof1/Pictures/Tài Nguyên/Vũ Trụ/Sounds');
const path = resolve(root, 'Selected/AUDIO_INVENTORY.json'),
  data = JSON.parse(readFileSync(path));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4212');
  // Decoding/measurement only. No connection to an audio output and no claim of listening.
  await page.evaluate(() => {
    window.auditAudio = new AudioContext({ sampleRate: 48000 });
  });
  const fingerprints = new Map();
  for (const [i, file] of data.files.entries()) {
    const result = await page.evaluate(async (source) => {
      try {
        const response = await fetch(
          '/audio/' + source.split('/').map(encodeURIComponent).join('/'),
        );
        if (!response.ok) throw Error('HTTP ' + response.status);
        const buffer = await window.auditAudio.decodeAudioData(await response.arrayBuffer());
        let sum = 0,
          peak = 0,
          differences = 0,
          count = 0;
        const packed = new Float32Array(buffer.length * buffer.numberOfChannels);
        for (let c = 0; c < buffer.numberOfChannels; c++) {
          const samples = buffer.getChannelData(c);
          packed.set(samples, c * buffer.length);
          for (let n = 0; n < samples.length; n++) {
            const v = samples[n];
            sum += v * v;
            peak = Math.max(peak, Math.abs(v));
            count++;
            if (n) differences += (v - samples[n - 1]) ** 2;
          }
        }
        const digest = await crypto.subtle.digest('SHA-256', packed.buffer);
        return {
          decoded: true,
          duration: buffer.duration,
          decodedSampleRate: buffer.sampleRate,
          channels: buffer.numberOfChannels,
          peakDb: 20 * Math.log10(Math.max(peak, 1e-10)),
          rmsDb: 20 * Math.log10(Math.max(Math.sqrt(sum / count), 1e-10)),
          highFrequencyProxy: sum ? differences / sum : 0,
          pcmHash: [...new Uint8Array(digest)].map((n) => n.toString(16).padStart(2, '0')).join(''),
        };
      } catch (e) {
        return { decoded: false, error: e.message };
      }
    }, file.source);
    Object.assign(file, result);
    if (result.pcmHash) {
      const duplicate = fingerprints.get(result.pcmHash);
      if (duplicate) file.duplicateOf = duplicate;
      else fingerprints.set(result.pcmHash, file.source);
    }
    if ((i + 1) % 100 === 0) console.log('Decoded', i + 1);
  }
  await page.evaluate(() => window.auditAudio.close());
  writeFileSync(path, JSON.stringify(data, null, 2));
  console.log(
    JSON.stringify({
      total: data.files.length,
      decoded: data.files.filter((f) => f.decoded).length,
      duplicates: data.files.filter((f) => f.duplicateOf).length,
      errors: data.files
        .filter((f) => !f.decoded)
        .map((f) => ({ source: f.source, error: f.error })),
    }),
  );
} finally {
  await browser.close();
}
