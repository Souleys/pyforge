// Kokoro playback helpers: health checks and a widely supported 16-bit WAV.

export type AudioHealth = {
  ok: boolean;
  reason: string;
  peak: number;
  rms: number;
  samples: number;
};

/** Reject empty, non-finite, silent, or insanely loud buffers. */
export function inspectKokoroAudio(samples: ArrayLike<number>, text: string): AudioHealth {
  const n = samples.length;
  if (n < 800) return { ok: false, reason: "too short", peak: 0, rms: 0, samples: n };
  let peak = 0;
  let sumSq = 0;
  let finite = 0;
  for (let i = 0; i < n; i++) {
    const v = Number(samples[i]);
    if (!Number.isFinite(v)) continue;
    finite++;
    const a = Math.abs(v);
    if (a > peak) peak = a;
    sumSq += v * v;
  }
  const rms = finite ? Math.sqrt(sumSq / finite) : 0;
  if (finite < n * 0.98) return { ok: false, reason: "non-finite samples", peak, rms, samples: n };
  if (peak > 1.05) return { ok: false, reason: "clipped or corrupt peak", peak, rms, samples: n };
  const spoken = String(text ?? "").trim();
  if (spoken.length >= 8 && (peak < 0.01 || rms < 0.002)) {
    return { ok: false, reason: "nearly silent", peak, rms, samples: n };
  }
  return { ok: true, reason: "ok", peak, rms, samples: n };
}

/** Encode mono float samples as 16-bit PCM WAV at the given sample rate. */
export function encodePcm16Wav(samples: ArrayLike<number>, sampleRate: number): ArrayBuffer {
  const n = samples.length;
  const buffer = new ArrayBuffer(44 + n * 2);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + n * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, n * 2, true);
  let offset = 44;
  for (let i = 0; i < n; i++, offset += 2) {
    const clipped = Math.max(-1, Math.min(1, Number(samples[i]) || 0));
    view.setInt16(offset, clipped < 0 ? Math.round(clipped * 0x8000) : Math.round(clipped * 0x7fff), true);
  }
  return buffer;
}

export function readWavPcm(buffer: ArrayBuffer): { samples: Float32Array; sampleRate: number; format: number; bits: number } {
  const view = new DataView(buffer);
  const format = view.getUint16(20, true);
  const bits = view.getUint16(34, true);
  const sampleRate = view.getUint32(24, true);
  const dataBytes = view.getUint32(40, true);
  if (format === 1 && bits === 16) {
    const samples = new Float32Array(dataBytes / 2);
    for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(44 + i * 2, true) / 0x8000;
    return { samples, sampleRate, format, bits };
  }
  if (format === 3 && bits === 32) {
    const samples = new Float32Array(dataBytes / 4);
    for (let i = 0; i < samples.length; i++) samples[i] = view.getFloat32(44 + i * 4, true);
    return { samples, sampleRate, format, bits };
  }
  throw new Error(`Unsupported WAV format ${format}/${bits}`);
}
