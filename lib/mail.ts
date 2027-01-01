// Optional outbound mail for password reset and email verification.
// Preferred sender: BREVO_API_KEY + MAIL_FROM. RESEND_API_KEY is an alternative.
// APP_URL is the public origin used in the links.
// Failures are logged with the provider status and body. Keys, tokens, and links are not.

export function mailConfigured(): boolean {
  return Boolean((process.env.BREVO_API_KEY || process.env.RESEND_API_KEY || "").trim() && parseMailFrom(process.env.MAIL_FROM || ""));
}

export function appOrigin(req: Request): string {
  const env = (process.env.APP_URL || "").trim().replace(/\/$/, "");
  if (env) return env;
  const vercel = (process.env.VERCEL_URL || "").trim();
  if (vercel) return `https://${vercel}`;
  return new URL(req.url).origin;
}

/** MAIL_FROM may be a bare address or `Name <address@example.com>`. */
export function parseMailFrom(raw: string): { email: string; name?: string } | null {
  const value = raw.trim().replace(/^["']|["']$/g, "");
  if (!value) return null;
  const angled = value.match(/^(.*)<([^>]+)>$/);
  const email = (angled ? angled[2] : value).trim();
  const name = angled ? angled[1].trim().replace(/^["']|["']$/g, "") : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return name ? { email, name } : { email };
}

/** Remove secrets and one-time links before a provider body is written to the log. */
export function redactMailLog(text: string): string {
  return text
    .replace(/xkeysib-[A-Za-z0-9_-]+/gi, "[redacted-key]")
    .replace(/xsmtpsib-[A-Za-z0-9_-]+/gi, "[redacted-key]")
    .replace(/re_[A-Za-z0-9_-]+/g, "[redacted-key]")
    .replace(/https?:\/\/\S+/gi, "[redacted-url]")
    .replace(/\b[a-f0-9]{32,}\b/gi, "[redacted-token]")
    .slice(0, 800);
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function readProviderBody(res: Response): Promise<string> {
  try {
    return redactMailLog(await res.text());
  } catch {
    return "";
  }
}

function logMailFailure(provider: string, status: number, body: string): void {
  let code = "";
  let message = "";
  try {
    const parsed = JSON.parse(body) as { code?: unknown; message?: unknown };
    if (typeof parsed.code === "string") code = parsed.code;
    if (typeof parsed.message === "string") message = parsed.message;
  } catch {
    // The body is already redacted; keep it even when it is not JSON.
  }
  console.error("Mail send failed", { provider, status, code, message, body });
}

export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const from = parseMailFrom(process.env.MAIL_FROM || "");
  const brevo = (process.env.BREVO_API_KEY || "").trim();
  const resend = (process.env.RESEND_API_KEY || "").trim();
  if (!from || (!brevo && !resend)) {
    console.error("Mail send skipped", { reason: !from ? "MAIL_FROM is missing or is not an email address" : "no mail API key" });
    return false;
  }
  if (brevo && !brevo.startsWith("xkeysib-")) {
    console.error("Mail send warning", { provider: "brevo", reason: "BREVO_API_KEY does not look like a Brevo API key. SMTP keys cannot call the transactional email API." });
  }
  try {
    if (brevo) {
      const sender = from.name ? { email: from.email, name: from.name } : { email: from.email };
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": brevo, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          sender,
          to: [{ email: to }],
          subject,
          textContent: text,
          htmlContent: `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>`,
        }),
      });
      const body = await readProviderBody(res);
      if (!res.ok) {
        logMailFailure("brevo", res.status, body);
        return false;
      }
      let messageId = "";
      try {
        const parsed = JSON.parse(body) as { messageId?: unknown };
        if (typeof parsed.messageId === "string") messageId = parsed.messageId;
      } catch {
        // A 201 with an unexpected body is still a successful accept.
      }
      console.info("Mail accepted", { provider: "brevo", status: res.status, messageId });
      return true;
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: from.name ? `${from.name} <${from.email}>` : from.email, to: [to], subject, text }),
    });
    const body = await readProviderBody(res);
    if (!res.ok) {
      logMailFailure("resend", res.status, body);
      return false;
    }
    console.info("Mail accepted", { provider: "resend", status: res.status });
    return true;
  } catch (err) {
    console.error("Mail send failed", { provider: brevo ? "brevo" : "resend", status: 0, code: "network", message: redactMailLog(err instanceof Error ? err.message : "request failed"), body: "" });
    return false;
  }
}
