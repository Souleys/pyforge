// Checks rate limits and at-rest encryption for saved API keys.
// Uses a temporary DATA_DIR, so it never touches the real database.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pyforge-security-"));
process.env.DATA_DIR = tmp;
process.env.KEY_ENCRYPTION_KEY = "";
// This check always uses the temporary local SQLite database.
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

function cleanup() {
  try {
    fs.rmSync(tmp, { recursive: true, force: true });
  } catch {
    // Windows may keep the SQLite file open; the OS temp folder can hold it.
  }
}

async function main() {
  const { rateLimit, resetRateLimit } = await import("../lib/rate-limit");
  const { dbGet, dbInsert, dbUpdate, eq } = await import("../lib/db");
  const { setUserApiKey, getUserApiKey, getUserApiKeyRecord, apiKeyStatus } = await import("../lib/api-keys");
  const { decryptApiKey, isEncryptedApiKey, encryptApiKey } = await import("../lib/key-cipher");

  // 1. Rate limit allows the limit, blocks the next call, and reset clears it.
  for (let i = 0; i < 3; i++) {
    check((await rateLimit("t", "k", 3, 60000)).allowed, `attempt ${i + 1} must be allowed`);
  }
  const blocked = await rateLimit("t", "k", 3, 60000);
  check(!blocked.allowed && blocked.retryAfterSec > 0, "4th attempt must be blocked with retryAfter");
  await resetRateLimit("t", "k");
  check((await rateLimit("t", "k", 3, 60000)).allowed, "reset must clear the limit");
  const stored = await dbGet<{ count?: number }>("rate_limits", [eq("id", "t:k")]);
  check(Number(stored?.count ?? 0) === 1, "rate limit count must be stored in rate_limits");

  // 2. Encryption round trip with the generated local secret file.
  const plain = "sk-test-secret-value-1234567890";
  const enc = encryptApiKey(plain);
  check(enc.startsWith("enc:v1:"), "ciphertext must carry the enc:v1 prefix");
  check(!enc.includes(plain), "ciphertext must not contain the plain key");
  check(encryptApiKey(plain) !== enc, "each encryption must use a fresh IV");
  check(decryptApiKey(enc) === plain, "decrypt must return the plain key");
  check(fs.existsSync(path.join(tmp, ".pyforge-key-secret")), "local secret file must be created");
  check(decryptApiKey("enc:v1:AAAA") === null, "corrupt ciphertext must not decrypt");

  // 3. Database round trip: stored value is encrypted, record decrypts it.
  await dbInsert("users", { id: "u1", email: "a@b.c", name: "A", password_hash: "x", created_at: 1 });
  await setUserApiKey("u1", plain);
  const raw = String((await dbGet<{ api_key: string }>("api_keys", [eq("user_id", "u1")]))?.api_key ?? "");
  check(isEncryptedApiKey(raw) && !raw.includes(plain), "database row must hold ciphertext, not the key");
  check((await getUserApiKey("u1")) === plain, "getUserApiKey must decrypt the saved key");
  check((await getUserApiKeyRecord("u1"))?.key === plain, "getUserApiKeyRecord must decrypt the saved key");
  const status = await apiKeyStatus("u1");
  check(status.hint === "••••••••7890", `masked hint must use last 4 chars, got ${status.hint}`);

  // 4. Legacy plaintext row still works and is encrypted in place.
  await dbUpdate("api_keys", [eq("user_id", "u1")], { api_key: "AIzaLegacyPlainKey123456" });
  check((await getUserApiKey("u1")) === "AIzaLegacyPlainKey123456", "legacy plaintext key must still work");
  const migrated = String((await dbGet<{ api_key: string }>("api_keys", [eq("user_id", "u1")]))?.api_key ?? "");
  check(isEncryptedApiKey(migrated) && !migrated.includes("AIzaLegacyPlainKey"), "legacy plaintext row must be encrypted in place");

  // 5. KEY_ENCRYPTION_KEY is used when set.
  process.env.KEY_ENCRYPTION_KEY = "different-secret";
  const other = encryptApiKey(plain);
  check(decryptApiKey(other) === plain, "env secret must encrypt and decrypt");
  process.env.KEY_ENCRYPTION_KEY = "";

  console.log(JSON.stringify({ ok: problems.length === 0, problems }));
  cleanup();
  process.exit(problems.length === 0 ? 0 : 1);
}

main().catch((err) => {
  cleanup();
  console.log(JSON.stringify({ ok: false, problems: [String(err)] }));
  process.exit(1);
});
