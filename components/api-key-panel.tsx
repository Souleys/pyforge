"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, FlaskConical, KeyRound, Loader2, ShieldCheck, Trash2, X, XCircle } from "lucide-react";
import { useApp } from "./app-context";
import { detectProvider, isAiProvider, providerLabel, type AiProvider } from "@/lib/providers";

type KeyStatus = {
  configured: boolean;
  source: "user" | "env" | null;
  hint: string | null;
  userConfigured: boolean;
  provider: AiProvider | null;
  model?: string;
};

type TestResult = {
  ok: boolean;
  provider?: AiProvider;
  providerLabel?: string;
  model?: string;
  status?: number | null;
  reason?: string;
  detail?: string;
};

type ProviderChoice = "auto" | AiProvider;

export default function ApiKeyPanel() {
  const { toast, tutor } = useApp();
  const [status, setStatus] = useState<KeyStatus | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [providerChoice, setProviderChoice] = useState<ProviderChoice>("auto");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [providerSaving, setProviderSaving] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/api-key", { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load the key status.");
      const data = await res.json();
      setStatus(data.status as KeyStatus);
      setLoadError(null);
    } catch {
      setLoadError("Could not load your saved key status. Reload the page to try again.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!dialogOpen) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) setDialogOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dialogOpen, saving]);

  const applyStatus = (next: KeyStatus) => {
    setStatus(next);
    tutor.setConfigured(Boolean(next.configured));
  };

  const openDialog = () => {
    setKeyInput("");
    setProviderChoice("auto");
    setFormError(null);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setDialogOpen(false);
    setKeyInput("");
    setFormError(null);
  };

  const save = async () => {
    if (saving) return;
    const value = keyInput.trim();
    if (!value) {
      setFormError("Enter an API key first.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const res = await fetch("/api/api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: value, ...(providerChoice === "auto" ? {} : { provider: providerChoice }) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(String(data.error ?? "Could not save the API key."));
        return;
      }
      applyStatus(data.status as KeyStatus);
      setTestResult(null);
      setKeyInput("");
      setDialogOpen(false);
      toast("API key saved.", "success");
    } catch {
      setFormError("Network error. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (removing || testing) return;
    setRemoving(true);
    try {
      const res = await fetch("/api/api-key", { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(String(data.error ?? "Could not remove the API key."), "error");
        return;
      }
      applyStatus(data.status as KeyStatus);
      setTestResult(null);
      toast("API key removed.", "info");
    } catch {
      toast("Network error. Check your connection and try again.", "error");
    } finally {
      setRemoving(false);
    }
  };

  const changeProvider = async (next: AiProvider) => {
    if (providerSaving || testing || removing) return;
    if ((status?.provider ?? "openai") === next) return;
    setProviderSaving(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/api-key", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(String(data.error ?? "Could not update the provider."), "error");
        return;
      }
      applyStatus(data.status as KeyStatus);
      toast(`Provider set to ${providerLabel(next)}.`, "success");
    } catch {
      toast("Network error. Check your connection and try again.", "error");
    } finally {
      setProviderSaving(false);
    }
  };

  const test = async () => {
    if (testing || removing || saving) return;
    setTesting(true);
    setTestResult(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch("/api/api-key/test", { method: "POST", signal: controller.signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok && data.reason === undefined) {
        setTestResult({ ok: false, reason: "no key", status: null, detail: String(data.error ?? "Could not test the key.") });
      } else {
        setTestResult(data as TestResult);
      }
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      setTestResult({
        ok: false,
        status: null,
        reason: aborted ? "timeout" : "network error",
        detail: aborted ? "The test took too long. Try again." : "Network error. Check your connection and try again.",
      });
    } finally {
      clearTimeout(timer);
      setTesting(false);
    }
  };

  const userConfigured = Boolean(status?.userConfigured);
  const detectedFromInput = keyInput.trim() ? detectProvider(keyInput.trim()) : null;

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-bold">
            <KeyRound size={16} className="text-accent" /> AI provider key
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-muted">
            Use an OpenAI-compatible provider or Google AI Studio (Gemini). The AI tutor, the AI interview scorer and the natural
            read-aloud voice use this key. Your key is stored on your account and is never shown in full again. Without a key, the
            app uses the built-in rule-based tutor, the interview rubric and the free browser voice.
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-muted">
            <li>Open Google AI Studio and create a free API key.</li>
            <li>Paste it here and leave the provider on Google AI Studio (Gemini).</li>
            <li>Press Test key. Code review and project feedback use only your saved key.</li>
          </ol>
        </div>
        <button type="button" onClick={openDialog} className="btn-primary shrink-0">
          <KeyRound size={15} /> {userConfigured ? "Replace key" : "Set API key"}
        </button>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-surface2/40 p-3 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-2">
            {loadError ? (
              <span className="text-danger">{loadError}</span>
            ) : !status ? (
              <span className="text-muted">Checking saved key…</span>
            ) : userConfigured ? (
              <>
                <span className="flex flex-wrap items-center gap-2">
                  <ShieldCheck size={15} className="text-success" />
                  <span>Key saved on your account:</span>
                  <code className="code-inline" aria-label="Masked API key">
                    {status.hint}
                  </code>
                </span>
                <label className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span>Provider</span>
                  <select
                    aria-label="Key provider"
                    className="input py-1.5 text-xs"
                    style={{ width: "auto", maxWidth: "100%" }}
                    value={status.provider ?? "openai"}
                    disabled={providerSaving || testing || removing}
                    onChange={(e) => void changeProvider(e.target.value as AiProvider)}
                  >
                    <option value="openai">OpenAI compatible</option>
                    <option value="google">Google AI Studio (Gemini)</option>
                  </select>
                  <span>Model: {status.model}</span>
                  {providerSaving && <Loader2 size={13} className="animate-spin" aria-hidden />}
                </label>
              </>
            ) : status.source === "env" ? (
              <>
                <span className="flex items-center gap-2 text-muted">
                  <ShieldCheck size={15} className="text-success" /> A server key is active. Add your own key to use it instead.
                </span>
                <span className="block text-xs text-muted">
                  Provider: {status.provider ? providerLabel(status.provider) : "—"} · model {status.model}
                </span>
              </>
            ) : (
              <span className="text-muted">No key saved. The tutor runs in built-in offline mode.</span>
            )}
          </div>
          {status?.configured && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void test()}
                disabled={testing || removing || saving}
                className="btn-soft text-xs"
                aria-busy={testing}
              >
                {testing ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <FlaskConical size={14} aria-hidden />}
                {testing ? "Testing…" : "Test key"}
              </button>
              {userConfigured && (
                <button type="button" onClick={remove} disabled={removing || testing} className="btn-danger text-xs">
                  <Trash2 size={14} /> {removing ? "Removing…" : "Remove key"}
                </button>
              )}
            </div>
          )}
        </div>

        {testResult && (
          <div
            role={testResult.ok ? "status" : "alert"}
            className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-sm ${
              testResult.ok ? "border-success/50 bg-success/10" : "border-danger/50 bg-danger/10"
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" aria-hidden />
            ) : (
              <XCircle size={16} className="mt-0.5 shrink-0 text-danger" aria-hidden />
            )}
            <div className="min-w-0">
              {testResult.ok ? (
                <>
                  <div className="font-semibold">Key works</div>
                  <div className="mt-0.5 break-words text-xs text-muted">
                    {testResult.providerLabel ?? (testResult.provider ? providerLabel(testResult.provider) : "Provider")} · model{" "}
                    {testResult.model ?? status?.model ?? "unknown"}
                    {testResult.detail ? ` · reply: “${testResult.detail}”` : ""}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-semibold">
                    Test failed: {testResult.reason ?? "request failed"}
                    {testResult.status ? ` (HTTP ${testResult.status})` : ""}
                  </div>
                  {testResult.detail && <div className="mt-0.5 break-words text-xs text-muted">{testResult.detail}</div>}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {dialogOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={closeDialog} aria-hidden />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="api-key-dialog-title"
            className="card relative z-10 w-full max-w-md p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 id="api-key-dialog-title" className="text-base font-bold">
                {userConfigured ? "Replace API key" : "Set API key"}
              </h3>
              <button type="button" onClick={closeDialog} disabled={saving} className="btn-ghost rounded-lg p-1.5" aria-label="Close dialog">
                <X size={16} />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">
              Paste the key from your AI provider. It is hidden as you type, and after saving only the last 4 characters are shown.
            </p>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                void save();
              }}
            >
              <div>
                <label className="label" htmlFor="api-key-provider">
                  Provider
                </label>
                <select
                  id="api-key-provider"
                  className="input"
                  value={providerChoice}
                  onChange={(e) => setProviderChoice(e.target.value as ProviderChoice)}
                  disabled={saving}
                >
                  <option value="auto">Auto-detect from key</option>
                  <option value="openai">OpenAI compatible</option>
                  <option value="google">Google AI Studio (Gemini)</option>
                </select>
                <p className="mt-1 text-xs text-muted">
                  {providerChoice === "auto"
                    ? detectedFromInput
                      ? `Will be saved as ${providerLabel(detectedFromInput)} (auto-detected).`
                      : "Keys that start with AIza or AQ. are saved as Google AI Studio (Gemini). Other keys are saved as OpenAI compatible."
                    : `Will be saved as ${providerLabel(providerChoice)}. You can change this later on the card.`}
                </p>
              </div>
              <div>
                <label className="label" htmlFor="api-key-input">
                  API key
                </label>
                <input
                  ref={inputRef}
                  id="api-key-input"
                  type="password"
                  className="input font-mono"
                  value={keyInput}
                  onChange={(e) => {
                    setKeyInput(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="sk-… or AIza…"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={512}
                  disabled={saving}
                />
              </div>
              {formError && (
                <div className="rounded-lg border border-danger/40 bg-danger/10 p-2.5 text-xs text-danger" role="alert">
                  {formError}
                </div>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" onClick={closeDialog} disabled={saving} className="btn-ghost">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !keyInput.trim()} className="btn-primary">
                  {saving ? "Saving…" : "Save key"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
