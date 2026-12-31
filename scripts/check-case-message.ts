// Checks the capitalization-only feedback message from the real Python harness
// (same code the browser worker uses). Prints one JSON line.
import { loadPyodide } from "pyodide";
import { PY_HARNESS } from "../lib/python-harness";

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

async function main() {
  const py = await loadPyodide();
  py.runPython(PY_HARNESS);
  const fn = py.globals.get("pyforge_run") as (code: string, mode: string, tests: string, stdin: string) => string;
  type Outcome = { name: string; passed: boolean; hidden: boolean; message: string };
  const run = (code: string, tests: object[]) =>
    JSON.parse(fn(code, "tests", JSON.stringify(tests), "")) as { ok: boolean; results: Outcome[] };

  // 1. Lowercase labels fail and name both lines.
  const lowercaseCode = [
    'language = "Python"',
    "version = 3",
    "is_free = True",
    'print("language:", language)',
    'print("version:", version)',
    'print("Free:", is_free)',
  ].join("\n");
  const guided = [{ name: "Prints language, version and free status", input: "", expectedOutput: "Language: Python\nVersion: 3\nFree: True" }];
  const lowercaseRes = run(lowercaseCode, guided);
  const lowercaseResult = lowercaseRes.results[0];
  const lowercaseMessage = lowercaseResult?.message ?? "";
  check(lowercaseRes.ok === false && lowercaseResult?.passed === false, `lowercase labels must still fail, got: ${JSON.stringify(lowercaseRes)}`);
  check(lowercaseMessage.includes("Almost: your output matches except for capitals."), `missing capitalization hint, got: ${lowercaseMessage}`);
  check(lowercaseMessage.includes("`Language: Python`") && lowercaseMessage.includes("`language: Python`"), `message should name Language line, got: ${lowercaseMessage}`);
  check(lowercaseMessage.includes("`Version: 3`") && lowercaseMessage.includes("`version: 3`"), `message should name Version line, got: ${lowercaseMessage}`);
  check(lowercaseMessage.includes("Line 1:") && lowercaseMessage.includes("Line 2:"), `multi-line message should name line numbers, got: ${lowercaseMessage}`);
  check(!lowercaseMessage.includes("Line 3:"), `matching Free line should not be listed, got: ${lowercaseMessage}`);

  // 2. One-line case difference uses the exact short form.
  const oneLine = run('print("language: python")', [{ input: "", expectedOutput: "Language: Python" }]);
  const expectedOne = "Almost: your output matches except for capitals. Expected `Language: Python`, you printed `language: python`.";
  check(oneLine.results[0]?.passed === false, "one-line lowercase output must fail");
  check(oneLine.results[0]?.message === expectedOne, `one-line message mismatch, got: ${oneLine.results[0]?.message}`);

  // 3. Spacing, punctuation and value differences keep the old Expected/Got message.
  const spacing = run('print("Language:  Python")\nprint("Version: 3")\nprint("Free: True")', guided);
  check(!spacing.results[0].message.includes("Almost"), `spacing difference must not get the capitalization hint, got: ${spacing.results[0].message}`);
  check(spacing.results[0].message.includes("Expected:"), `spacing difference should keep the old message, got: ${spacing.results[0].message}`);
  const punctuation = run('print("Language: Python!")\nprint("Version: 3")\nprint("Free: True")', guided);
  check(!punctuation.results[0].message.includes("Almost"), `punctuation difference must not get the capitalization hint, got: ${punctuation.results[0].message}`);
  check(punctuation.results[0].message.includes("Expected:"), `punctuation difference should keep the old message, got: ${punctuation.results[0].message}`);
  const order = run('print("Version: 3")\nprint("Language: Python")\nprint("Free: True")', guided);
  check(!order.results[0].message.includes("Almost"), `line-order difference must not get the capitalization hint, got: ${order.results[0].message}`);
  check(order.results[0].message.includes("Expected:"), `line-order difference should keep the old message, got: ${order.results[0].message}`);

  // 4. Correct output still passes.
  const good = run(lowercaseCode.replace('"language:"', '"Language:"').replace('"version:"', '"Version:"'), guided);
  check(good.ok === true && good.results[0].passed === true, `correct output should pass, got: ${JSON.stringify(good)}`);

  // 5. Hidden case-only failure gets the hint without leaking expected text.
  const hidden = run('print("python")', [{ input: "", expectedOutput: "PYTHON", hidden: true }]);
  const hiddenMessage = hidden.results[0]?.message ?? "";
  check(hidden.results[0]?.passed === false, "hidden case-only output must still fail");
  check(hiddenMessage.includes("Almost: your output matches except for capitals.") && hiddenMessage.includes("hidden case"), `hidden case hint missing, got: ${hiddenMessage}`);
  check(!hiddenMessage.includes("PYTHON"), `hidden message must not reveal the expected text, got: ${hiddenMessage}`);

  console.log(JSON.stringify({ ok: problems.length === 0, problems }));
  process.exit(problems.length === 0 ? 0 : 1);
}

main().catch((err) => {
  console.log(JSON.stringify({ ok: false, problems: [String(err)] }));
  process.exit(1);
});
