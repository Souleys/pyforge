// Browser-side client for the Pyodide worker. Runs real CPython in a Web Worker
// (WASM sandbox) with a hard timeout so infinite loops cannot freeze the page.

export type PyError = { type: string; message: string; line: number | null; text: string };
export type TestOutcome = { name: string; passed: boolean; hidden: boolean; message: string };
export type RunResult = {
  ok: boolean;
  stdout: string;
  error: PyError | null;
  results: TestOutcome[];
  ms: number;
  /** true when the worker had to be restarted (timeout or crash) */
  crashed?: boolean;
  timeout?: boolean;
  fatal?: string;
};
export type TestCaseIn = { name?: string; input?: string; expectedOutput?: string; code?: string; hidden?: boolean };

type Pending = {
  resolve: (r: RunResult) => void;
  timer: ReturnType<typeof setTimeout>;
  isFirst: boolean;
};

type StatusListener = (status: "idle" | "loading" | "ready" | "error", detail?: string) => void;

class PythonRunner {
  private worker: Worker | null = null;
  private pending = new Map<number, Pending>();
  private seq = 1;
  private ready = false;
  private loading = false;
  private listeners = new Set<StatusListener>();

  onStatus(fn: StatusListener): () => void {
    this.listeners.add(fn);
    fn(this.ready ? "ready" : this.loading ? "loading" : "idle");
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(status: "idle" | "loading" | "ready" | "error", detail?: string) {
    for (const fn of this.listeners) fn(status, detail);
  }

  private spawn() {
    this.ready = false;
    this.worker = new Worker("/pyodide-worker.js", { type: "module" });
    this.worker.onmessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; status?: string; id?: number; result?: RunResult; error?: string };
      if (data.type === "status") {
        if (data.status === "loading") {
          // Only show the loading state for the initial runtime download; later
          // "loading" notices are sent before every run and must be ignored.
          if (!this.ready) {
            this.loading = true;
            this.emit("loading");
          }
        } else if (data.status === "ready") {
          this.loading = false;
          this.ready = true;
          this.emit("ready");
        }
        return;
      }
      if (typeof data.id === "number") {
        const p = this.pending.get(data.id);
        if (!p) return;
        this.pending.delete(data.id);
        clearTimeout(p.timer);
        if (data.result) p.resolve(data.result);
        else p.resolve(this.failure(data.error ?? "The Python runtime returned an error.", false));
      }
    };
    this.worker.onerror = (event: ErrorEvent) => {
      this.loading = false;
      this.emit("error", event.message || "Python runtime failed to load");
      this.reset(this.failure("The Python runtime failed to load. Check your connection and refresh the page.", true));
    };
  }

  private failure(message: string, crashed: boolean): RunResult {
    return { ok: false, stdout: "", error: null, results: [], ms: 0, crashed, fatal: message };
  }

  private reset(pendingResult?: RunResult) {
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        // ignore
      }
    }
    this.worker = null;
    this.ready = false;
    this.loading = false;
    const entries = [...this.pending.values()];
    this.pending.clear();
    for (const p of entries) {
      clearTimeout(p.timer);
      p.resolve(pendingResult ?? this.failure("The Python runtime was restarted. Please run again.", true));
    }
  }

  /** Run code. mode "run" executes top-level code; mode "tests" grades against test cases. */
  run(
    code: string,
    mode: "run" | "tests",
    tests: TestCaseIn[] = [],
    stdin = "",
    timeoutMs?: number
  ): Promise<RunResult> {
    if (!this.worker) this.spawn();
    const isFirst = !this.ready;
    const limit = timeoutMs ?? (isFirst ? 60000 : mode === "tests" ? 20000 : 12000);
    const id = this.seq++;
    return new Promise<RunResult>((resolve) => {
      const timer = setTimeout(() => {
        const p = this.pending.get(id);
        this.pending.delete(id);
        this.reset();
        resolve({
          ok: false,
          stdout: "",
          error: null,
          results: [],
          ms: limit,
          crashed: true,
          timeout: true,
          fatal: "Your program took too long and was stopped. The most likely cause is an infinite loop — check that every `while` loop changes its condition.",
        });
        if (p) {
          // already resolved above
        }
      }, limit);
      this.pending.set(id, { resolve, timer, isFirst });
      try {
        this.worker!.postMessage({ id, code, mode, tests, stdin });
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        resolve(this.failure(String((err as Error)?.message ?? err), true));
      }
    });
  }
}

let singleton: PythonRunner | null = null;

export function getRunner(): PythonRunner {
  if (typeof window === "undefined") throw new Error("PythonRunner is browser-only");
  if (!singleton) singleton = new PythonRunner();
  return singleton;
}

export function formatPyError(err: PyError | null | undefined): string {
  if (!err) return "";
  return `${err.text}${err.line ? ` (line ${err.line})` : ""}`;
}
