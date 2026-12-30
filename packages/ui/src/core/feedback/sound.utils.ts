import { SAMPLE_RATE } from './feedback.constants';
import type { SoundVoice } from './feedback.types';

const TAU = Math.PI * 2;
/** A voice is taken as gone once it's this quiet: 1/150, about -44 dB. */
const TAIL = 5;

const WAVES = {
  sine: (phase: number) => Math.sin(phase * TAU),
  triangle: (phase: number) => 1 - 4 * Math.abs(((phase + 0.25) % 1) - 0.5),
  square: (phase: number) => (phase % 1 < 0.5 ? 1 : -1),
};

const addVoice = (out: Float32Array, voice: SoundVoice) => {
  const start = Math.round(((voice.at ?? 0) / 1000) * SAMPLE_RATE);
  const length = Math.round((voice.decay / 1000) * SAMPLE_RATE);
  const attack = Math.max(1, ((voice.attack ?? 2) / 1000) * SAMPLE_RATE);
  // Pitch and loudness change by the same part at every sample, so each comes from the one before: a power for every one of a few
  // hundred thousand samples is a tenth of a second on a phone.
  const glide = ((voice.to ?? voice.from) / voice.from) ** (1 / length);
  const fade = Math.exp(-TAIL / length);
  let pitch = voice.from;
  let loud = 1;
  let phase = 0;
  let low = 0;
  // The same hiss every time, so a sound is the same sound: a small linear congruential generator.
  let random = 12345;
  for (let i = 0; i < length; i++) {
    const envelope = i < attack ? (i / attack) * loud : loud;
    let sample: number;
    if (voice.wave === 'noise') {
      random = (random * 1664525 + 1013904223) % 4294967296;
      // One-pole low pass: `pitch` is where the hiss stops being bright.
      low += (1 - Math.exp((-TAU * pitch) / SAMPLE_RATE)) * (random / 2147483648 - 1 - low);
      sample = low;
    } else {
      phase += pitch / SAMPLE_RATE;
      sample = WAVES[voice.wave](phase);
    }
    out[start + i] = (out[start + i] ?? 0) + sample * envelope * voice.gain;
    pitch *= glide;
    loud *= fade;
  }
};

/** A sound's samples: mono, between -1 and 1, at `SAMPLE_RATE`. Made once and kept by whoever plays them. */
export const synth = (voices: SoundVoice[]): Float32Array => {
  const ms = Math.max(...voices.map((voice) => (voice.at ?? 0) + voice.decay));
  const out = new Float32Array(Math.round((ms / 1000) * SAMPLE_RATE) + 1);
  for (const voice of voices) addVoice(out, voice);
  for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i] ?? 0));
  return out;
};

/** The samples as a 16-bit WAV file, for a player that wants a file (expo-audio, a native module). */
export const toWav = (samples: Float32Array): Uint8Array => {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) view.setInt16(44 + i * 2, Math.round((samples[i] ?? 0) * 32767), true);
  return bytes;
};
