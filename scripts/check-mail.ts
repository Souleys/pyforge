import { parseMailFrom, redactMailLog, sendMail } from "../lib/mail";

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

const bare = parseMailFrom("noreply@example.com");
check(bare?.email === "noreply@example.com" && !bare.name, "bare MAIL_FROM must parse");
const named = parseMailFrom('PyForge <noreply@example.com>');
check(named?.email === "noreply@example.com" && named.name === "PyForge", "display-name MAIL_FROM must split the address");
check(parseMailFrom("not-an-email") === null, "invalid MAIL_FROM must be rejected");

const redacted = redactMailLog('key xkeysib-abc123 url https://pyforge-lac.vercel.app/reset-password?token=deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef');
check(!redacted.includes("xkeysib-abc123"), "API key must be redacted");
check(!redacted.includes("reset-password"), "reset link must be redacted");
check(!redacted.includes("deadbeef"), "token must be redacted");

const logs: string[] = [];
const originalError = console.error;
const originalInfo = console.info;
async function main() {
  console.error = (...args: unknown[]) => {
    logs.push(args.map((arg) => (typeof arg === "string" ? arg : JSON.stringify(arg))).join(" "));
  };
  console.info = () => {};

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ code: "unauthorized", message: "Key not found" }), { status: 401 })) as typeof fetch;

  process.env.BREVO_API_KEY = "xkeysib-secret-value-should-not-appear";
  process.env.MAIL_FROM = "PyForge <noreply@example.com>";
  process.env.RESEND_API_KEY = "";

  const sent = await sendMail("learner@example.com", "Reset your PyForge password", "Use this link:\n\nhttps://example.com/reset-password?token=abc\n");
  check(sent === false, "a provider rejection must return false");
  const joined = logs.join("\n");
  check(joined.includes("401") && joined.includes("unauthorized") && joined.includes("Key not found"), "failure log must include status, code, and message");
  check(!joined.includes("xkeysib-secret-value-should-not-appear"), "failure log must not include the API key");
  check(!joined.includes("reset-password"), "failure log must not include the reset link");

  globalThis.fetch = originalFetch;
  console.error = originalError;
  console.info = originalInfo;

  console.log(JSON.stringify({ ok: problems.length === 0, problems }));
  process.exit(problems.length === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error = originalError;
  console.log(JSON.stringify({ ok: false, problems: [String(err)] }));
  process.exit(1);
});
