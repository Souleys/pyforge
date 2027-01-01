// Optional outbound mail for password reset and email verification.
// Preferred sender: BREVO_API_KEY + MAIL_FROM. RESEND_API_KEY is an alternative.
// APP_URL is the public origin used in the links.

export function mailConfigured(): boolean {
  return Boolean((process.env.BREVO_API_KEY || process.env.RESEND_API_KEY || "").trim() && (process.env.MAIL_FROM || "").trim());
}

export function appOrigin(req: Request): string {
  const env = (process.env.APP_URL || "").trim().replace(/\/$/, "");
  if (env) return env;
  const vercel = (process.env.VERCEL_URL || "").trim();
  if (vercel) return `https://${vercel}`;
  return new URL(req.url).origin;
}

export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const from = (process.env.MAIL_FROM || "").trim();
  const brevo = (process.env.BREVO_API_KEY || "").trim();
  const resend = (process.env.RESEND_API_KEY || "").trim();
  if (!from || (!brevo && !resend)) return false;
  if (brevo) {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": brevo, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ sender: { email: from }, to: [{ email: to }], subject, textContent: text }),
    });
    return res.ok;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  return res.ok;
}
