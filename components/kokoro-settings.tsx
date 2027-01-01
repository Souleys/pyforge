"use client";

import { useSyncExternalStore } from "react";
import {
  KOKORO_MODEL_DOWNLOAD_MB,
  KOKORO_VOICES,
  getKokoroSettingsServerSnapshot,
  getKokoroSettingsSnapshot,
  subscribeKokoroSettings,
  writeKokoroSettings,
  type KokoroVoiceId,
} from "@/lib/kokoro";
import { SPEECH_RATES } from "@/lib/speech";

export function useKokoroSettings() {
  return useSyncExternalStore(subscribeKokoroSettings, getKokoroSettingsSnapshot, getKokoroSettingsServerSnapshot);
}

/** Local Kokoro voice, speed, and device-voice fallback. Saved in this browser only. */
export default function KokoroSettings() {
  const settings = useKokoroSettings();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <label className="label" htmlFor="kokoro-voice">
          Read-aloud voice
        </label>
        <select
          id="kokoro-voice"
          className="input min-h-11"
          value={settings.voice}
          disabled={settings.useDeviceVoice}
          onChange={(e) => writeKokoroSettings({ voice: e.target.value as KokoroVoiceId })}
        >
          {KOKORO_VOICES.map((voice) => (
            <option key={voice.id} value={voice.id}>
              {voice.name} — {voice.detail}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-muted">
          Kokoro runs in this browser. The first Listen downloads about {KOKORO_MODEL_DOWNLOAD_MB} MB and then keeps the model cached.
        </p>
      </div>
      <div>
        <label className="label" htmlFor="kokoro-rate">
          Read-aloud speed
        </label>
        <select
          id="kokoro-rate"
          className="input min-h-11"
          value={settings.rate}
          onChange={(e) => writeKokoroSettings({ rate: Number(e.target.value) })}
        >
          {SPEECH_RATES.map((rate) => (
            <option key={rate} value={rate}>
              {rate}×{rate === 1 ? " (normal)" : ""}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="h-5 w-5 accent-[var(--accent)]"
            checked={settings.useDeviceVoice}
            onChange={(e) => writeKokoroSettings({ useDeviceVoice: e.target.checked })}
          />
          <span>
            <span className="font-medium">Use the device voice instead</span>
            <span className="block text-xs text-muted">Skip Kokoro and use this browser’s built-in speech.</span>
          </span>
        </label>
      </div>
    </div>
  );
}
