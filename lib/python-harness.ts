// Python source executed inside the Pyodide runtime (browser worker and validation script).
// pyforge_run(code, mode, tests_json, stdin_text) -> JSON string
export const PY_HARNESS = String.raw`
import sys, io, json, traceback, time

def _pyforge_error(e):
    tb = traceback.extract_tb(e.__traceback__)
    frame = None
    for f in tb:
        if f.filename == "<your_code>":
            frame = f
    line = frame.lineno if frame else None
    name = type(e).__name__
    msg = str(e)
    return {"type": name, "message": msg, "line": line, "text": name + (": " + msg if msg else "")}

def _pyforge_exec(code, stdin_text, ns):
    old_in, old_out, old_err = sys.stdin, sys.stdout, sys.stderr
    sys.stdin = io.StringIO(stdin_text or "")
    out = io.StringIO()
    err = io.StringIO()
    sys.stdout = out
    sys.stderr = err
    error = None
    try:
        exec(compile(code, "<your_code>", "exec"), ns)
    except BaseException as e:
        if isinstance(e, KeyboardInterrupt):
            raise
        error = _pyforge_error(e)
    finally:
        sys.stdin, sys.stdout, sys.stderr = old_in, old_out, old_err
    return out.getvalue(), error

def _pyforge_norm(text):
    lines = [ln.rstrip() for ln in text.replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return "\n".join(lines)

def _pyforge_case_message(got, expected, hidden):
    header = "Almost: your output matches except for capitals."
    if hidden:
        return header + " Check the capital letters in your output for this hidden case."
    got_lines = got.split("\n")
    expected_lines = expected.split("\n")
    diffs = []
    for i, exp_line in enumerate(expected_lines):
        got_line = got_lines[i] if i < len(got_lines) else ""
        if exp_line != got_line:
            diffs.append((i + 1, exp_line, got_line))
    tick = chr(96)
    if len(diffs) == 1 and len(expected_lines) == 1:
        n, exp_line, got_line = diffs[0]
        return header + " Expected " + tick + exp_line + tick + ", you printed " + tick + got_line + tick + "."
    parts = [header]
    for n, exp_line, got_line in diffs:
        parts.append("Line " + str(n) + ": expected " + tick + exp_line + tick + ", you printed " + tick + got_line + tick + ".")
    return "\n".join(parts)

def pyforge_run(code, mode, tests_json, stdin_text):
    started = time.time()
    tests = json.loads(tests_json) if tests_json else []
    if mode == "run":
        ns = {"__name__": "__main__"}
        out, error = _pyforge_exec(code, stdin_text or "", ns)
        return json.dumps({"ok": error is None, "stdout": out, "error": error, "ms": int((time.time() - started) * 1000)})
    if not tests:
        return json.dumps({"ok": False, "results": [], "error": {"type": "ConfigError", "message": "No tests configured", "line": None, "text": "ConfigError: No tests configured"}})
    results = []
    is_io = "expectedOutput" in tests[0]
    if is_io:
        for i, t in enumerate(tests):
            ns = {"__name__": "__main__"}
            out, error = _pyforge_exec(code, t.get("input", ""), ns)
            name = t.get("name") or ("Test " + str(i + 1))
            hidden = bool(t.get("hidden"))
            if error is not None:
                message = "Error: " + error["text"] + (" (line %s)" % error["line"] if error.get("line") else "")
                results.append({"name": name, "passed": False, "hidden": hidden, "message": message})
                continue
            got = _pyforge_norm(out)
            expected = _pyforge_norm(t.get("expectedOutput") or "")
            if got == expected:
                results.append({"name": name, "passed": True, "hidden": hidden, "message": ""})
            elif got.lower() == expected.lower():
                message = _pyforge_case_message(got, expected, hidden)
                results.append({"name": name, "passed": False, "hidden": hidden, "message": message})
            else:
                message = "The output does not match this hidden case." if hidden else "Expected:\n" + expected + "\n\nGot:\n" + (got if got else "(no output)")
                results.append({"name": name, "passed": False, "hidden": hidden, "message": message})
    else:
        ns = {"__name__": "__main__"}
        out, error = _pyforge_exec(code, "", ns)
        if error is not None:
            return json.dumps({"ok": False, "results": [], "error": error, "stdout": out, "ms": int((time.time() - started) * 1000)})
        for i, t in enumerate(tests):
            name = t.get("name") or ("Check " + str(i + 1))
            hidden = bool(t.get("hidden"))
            try:
                exec(compile(t.get("code") or "", "<test>", "exec"), ns)
                results.append({"name": name, "passed": True, "hidden": hidden, "message": ""})
            except AssertionError as e:
                message = str(e) or "The result was not correct."
                results.append({"name": name, "passed": False, "hidden": hidden, "message": message})
            except BaseException as e:
                if isinstance(e, KeyboardInterrupt):
                    raise
                results.append({"name": name, "passed": False, "hidden": hidden, "message": "Check crashed: " + type(e).__name__ + ": " + str(e)})
    ok = all(r["passed"] for r in results) and len(results) == len(tests)
    return json.dumps({"ok": ok, "results": results, "stdout": "", "error": None, "ms": int((time.time() - started) * 1000)})
`;
