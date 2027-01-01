// Checks Kokoro settings helpers and tutor speech text cleaning.
import { DEFAULT_KOKORO_SETTINGS, isKokoroVoiceId, normalizeKokoroSettings, tutorRaScript } from "../lib/kokoro";
import { stripForSpeech } from "../lib/speech";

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

console.log(JSON.stringify({ ok: problems.length === 0, problems, sentences: script.length, spoken }));
process.exit(problems.length === 0 ? 0 : 1);
