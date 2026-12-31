// Natural read-aloud speech from Google Gemini text-to-speech.
// The default speech model is gemini-3.8-flash-tts (see lib/providers.ts for
// the model checks; the text model gemini-3.5-flash-lite cannot make audio).
// The key stays on the server.
import { geminiTtsModel } from "./api-keys";
import { classifyProviderFailure, extractProviderError, sanitizeErrorMessage } from "./ai";
import { GEMINI_VOICES } from "./providers";

export type TtsResult =
  | { ok: true; audio: Uint8Array; mime: string }
  | { ok: false; reason: string; status: number | null; detail: string };

/** Wrap raw 16-bit little-endian PCM in a WAV header so a browser can play it. */
export function pcmToWav(pcm: Uint8Array, sampleRate = 24000, channels = 1, bitsPerSample = 16): Uint8Array {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  const dataSize = pcm.byteLength;
  const blockAlign = (channels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  write(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  write(36, "data");
  view.setUint32(40, dataSize, true);
  const out = new Uint8Array(44 + dataSize);
  out.set(new Uint8Array(header), 0);
  out.set(pcm, 44);
  return out;
}

type TtsPart = { inlineData?: { mimeType?: string; data?: string }; text?: string };

export async function synthesizeGeminiSpeech(
  text: string,
  voiceId: string,
  opts: { key: string; baseUrl?: string; model?: string; timeoutMs?: number }
): Promise<TtsResult> {
  const apiVoice = GEMINI_VOICES.find((v) => v.id === voiceId)?.apiName;
  if (!apiVoice) return { ok: false, reason: "request rejected", status: null, detail: "Unknown Google voice." };
  const base = (opts.baseUrl || "https://generativelanguage.googleapis.com/v1beta").trim().replace(/\/+$/, "");
  const model = (opts.model || geminiTtsModel()).trim();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 25000);
  try {
    const res = await fetch(`${base}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": opts.key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: `Read this aloud exactly, in a clear and friendly teaching voice:\n\n${text}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: apiVoice } } },
        },
      }),
      signal: controller.signal,
    });
    const raw = await res.text().catch(() => "");
    if (!res.ok) {
      const providerMessage = sanitizeErrorMessage(extractProviderError(raw), opts.key, 160);
      return {
        ok: false,
        status: res.status,
        reason: classifyProviderFailure(res.status, providerMessage),
        detail: providerMessage || "The speech request was rejected.",
      };
    }
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      return { ok: false, status: res.status, reason: "unexpected reply", detail: "The speech service returned an unexpected response." };
    }
    const parts = ((data as { candidates?: { content?: { parts?: TtsPart[] } }[] })?.candidates?.[0]?.content?.parts ?? []) as TtsPart[];
    const audioPart = parts.find((p) => typeof p.inlineData?.data === "string" && p.inlineData.data.length > 0);
    if (!audioPart?.inlineData?.data) {
      return { ok: false, status: res.status, reason: "unexpected reply", detail: "The speech service returned no audio." };
    }
    const mime = audioPart.inlineData.mimeType || "audio/L16;codec=pcm;rate=24000";
    const bytes = Uint8Array.from(Buffer.from(audioPart.inlineData.data, "base64"));
    if (bytes.byteLength === 0) {
      return { ok: false, status: res.status, reason: "unexpected reply", detail: "The speech service returned empty audio." };
    }
    if (/wav/i.test(mime)) return { ok: true, audio: bytes, mime: "audio/wav" };
    if (/mpeg|mp3|ogg/i.test(mime)) return { ok: true, audio: bytes, mime: mime.split(";")[0] };
    // Gemini returns raw 16-bit PCM (audio/L16;codec=pcm;rate=24000): wrap it as WAV.
    const rateMatch = /rate=(\d+)/i.exec(mime);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    return { ok: true, audio: pcmToWav(bytes, sampleRate), mime: "audio/wav" };
  } catch (err) {
    const aborted = err instanceof Error && (err.name === "AbortError" || /abort/i.test(err.message));
    return {
      ok: false,
      status: null,
      reason: aborted ? "timeout" : "network error",
      detail: aborted ? "The speech service did not answer in time." : "Could not reach the speech service.",
    };
  } finally {
    clearTimeout(timer);
  }
}
