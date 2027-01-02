// Checks Kokoro settings helpers and tutor speech text cleaning.
import { DEFAULT_KOKORO_SETTINGS, isKokoroVoiceId, normalizeKokoroSettings, tutorRaScript } from "../lib/kokoro";
import { encodePcm16Wav, inspectKokoroAudio, readWavPcm } from "../lib/kokoro-audio";
import { stripForSpeech } from "../lib/speech";
import { kokoroPlaybackChunks } from "../lib/speech-queue";
import { lessonRaScript } from "../lib/readalong";
import { LESSON_MAP } from "../lib/curriculum";

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

check(isKokoroVoiceId("af_heart"), "af_heart should be a supported voice");
check(!isKokoroVoiceId("gemini:kore"), "Gemini ids are not Kokoro voices");

const normalized = normalizeKokoroSettings({ voice: "nope", rate: 9, useDeviceVoice: "yes", downloadNoticeSeen: 1 });
check(normalized.voice === DEFAULT_KOKORO_SETTINGS.voice, "unknown voice falls back to Heart");
check(normalized.rate === 2, `rate should clamp to 2, got ${normalized.rate}`);
check(normalized.useDeviceVoice === false, "useDeviceVoice only accepts true");
check(normalized.downloadNoticeSeen === false, "downloadNoticeSeen only accepts true");

const reply = [
  "A **variable** stores a value.",
  "Use `print()` to show it.",
  "```python",
  "print('hello')",
  "```",
  "Then run the file.",
].join("\n");
const script = tutorRaScript(reply);
const spoken = script.map((s) => s.spoken).join(" ");
check(script.length >= 2, `tutor script should keep prose sentences, got ${script.length}`);
check(!/print\('hello'\)/.test(spoken), `fenced code should be skipped, got: ${spoken}`);
check(/variable stores a value/i.test(spoken), `markdown should be cleaned, got: ${spoken}`);
check(/print\(\)/i.test(spoken) || /print/i.test(spoken), `inline code words can stay, got: ${spoken}`);
check(!spoken.includes("**"), "spoken tutor text should not keep markdown stars");
check(stripForSpeech("Hello → world").includes("to"), "arrows should be spoken as words");

const tone = new Float32Array(2400);
for (let i = 0; i < tone.length; i++) tone[i] = Math.sin(i / 8) * 0.2;
check(inspectKokoroAudio(tone, "Hello there.").ok, "healthy tone should pass the audio check");
check(!inspectKokoroAudio(new Float32Array(2400), "Hello there.").ok, "silence should fail the audio check");
const bad = new Float32Array(2400);
bad[10] = Number.NaN;
check(!inspectKokoroAudio(bad, "Hello there.").ok, "NaN samples should fail the audio check");
const wav = encodePcm16Wav(tone, 24000);
const decoded = readWavPcm(wav);
check(decoded.format === 1 && decoded.bits === 16 && decoded.sampleRate === 24000, "playback WAV should be 16-bit PCM at 24 kHz");
check(decoded.samples.length === tone.length, "16-bit WAV should keep every sample");

const lessonChunks = kokoroPlaybackChunks(lessonRaScript(LESSON_MAP["l1-1"]));
check(lessonChunks.length >= 2, "lesson playback should produce more than one chunk");
check(lessonChunks[0].text.length < 80, `first chunk should stay short, got ${lessonChunks[0].text.length}`);
check(lessonChunks.every((chunk) => chunk.text.trim().length > 0), "playback chunks should not be empty");
check(lessonChunks.length === lessonRaScript(LESSON_MAP["l1-1"]).filter((s) => s.spoken.trim()).length, "playback should stay sentence-sized so the next line can be prepared during playback");

console.log(JSON.stringify({ ok: problems.length === 0, problems, sentences: script.length, spoken }));
process.exit(problems.length === 0 ? 0 : 1);
