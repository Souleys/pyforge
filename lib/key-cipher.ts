// AES-256-GCM encryption for user API keys stored in the database.
//
// The encryption key comes from KEY_ENCRYPTION_KEY (any long secret; hashed with
// SHA-256 to 32 bytes) when set. Without it, a random 32-byte secret is created
// once at DATA_DIR/.pyforge-key-secret. If that secret is lost or replaced, saved
// keys cannot be decrypted and users must save their key again.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const ENCRYPTED_KEY_PREFIX = "enc:v1:";
const IV_BYTES = 12;
const TAG_BYTES = 16;

function dataDir(): string {
  return process.env.DATA_DIR || path.join(process.cwd(), "data");
}

function secretFile(): string {
  return path.join(dataDir(), ".pyforge-key-secret");
}

function envSecret(): Buffer | null {
  const raw = (process.env.KEY_ENCRYPTION_KEY || "").trim();
  if (!raw) return null;
  return createHash("sha256").update(raw, "utf8").digest();
}

function fileSecret(create: boolean): Buffer | null {
  const file = secretFile();
  try {
    if (fs.existsSync(file)) {
      const buf = Buffer.from(fs.readFileSync(file, "utf8").trim(), "base64");
      if (buf.length === 32) return buf;
    }
    if (!create) return null;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const buf = randomBytes(32);
    fs.writeFileSync(file, buf.toString("base64"), { mode: 0o600 });
    return buf;
  } catch {
    return null;
  }
}

/** Secrets that may have encrypted the data: the env secret first, then the local file. */
function decryptSecrets(): Buffer[] {
  const out: Buffer[] = [];
  const env = envSecret();
  if (env) out.push(env);
  const file = fileSecret(false);
  if (file) out.push(file);
  return out;
}

export function isEncryptedApiKey(value: string): boolean {
  return value.startsWith(ENCRYPTED_KEY_PREFIX);
}

export function encryptApiKey(plain: string): string {
  const key = envSecret() ?? fileSecret(true);
  if (!key) throw new Error("No encryption key is available for saved API keys.");
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ENCRYPTED_KEY_PREFIX + Buffer.concat([iv, tag, ciphertext]).toString("base64");
}

/**
 * Returns the plain key. Legacy plaintext values (no enc:v1: prefix) are returned
 * unchanged. Returns null when the value cannot be decrypted.
 */
export function decryptApiKey(stored: string): string | null {
  const value = String(stored ?? "").trim();
  if (!value) return null;
  if (!isEncryptedApiKey(value)) return value;
  let raw: Buffer;
  try {
    raw = Buffer.from(value.slice(ENCRYPTED_KEY_PREFIX.length), "base64");
  } catch {
    return null;
  }
  if (raw.length <= IV_BYTES + TAG_BYTES) return null;
  const iv = raw.subarray(0, IV_BYTES);
  const tag = raw.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const ciphertext = raw.subarray(IV_BYTES + TAG_BYTES);
  for (const key of decryptSecrets()) {
    try {
      const decipher = createDecipheriv("aes-256-gcm", key, iv);
      decipher.setAuthTag(tag);
      const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
      if (plain) return plain;
    } catch {
      // Wrong secret; try the next one.
    }
  }
  return null;
}
