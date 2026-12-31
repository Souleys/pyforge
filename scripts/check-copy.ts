// Checks the tutor Copy button: the text sent to the clipboard is the message
// exactly as written, so backslash escapes such as \n stay literal, and the
// button renders a keyboard-reachable, labelled control. Prints one JSON line.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CopyButton, clipboardText } from "../components/tutor-message";

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

const raw = 'In Python, "\\n" means a new line. `print("a\\nb")`\n```python\nprint("a\\nb")\n```';
const copied = clipboardText(raw);
check(copied === raw, "clipboard text must equal the reply text as written");
check(copied.includes('print("a\\nb")'), `copied text should keep literal \\n, got: ${JSON.stringify(copied)}`);
check(!copied.includes('print("a\nb")'), "copied text must not turn \\n into a real newline");

const html = renderToStaticMarkup(React.createElement(CopyButton, { text: raw, label: "Copy tutor reply" }));
check(html.includes("<button") && html.includes('type="button"'), `copy control should be a button, got: ${html}`);
check(html.includes('aria-label="Copy tutor reply"'), `copy button should have a readable label, got: ${html}`);
check(html.includes(">Copy<"), `copy button should show a short Copy label, got: ${html}`);

console.log(JSON.stringify({ ok: problems.length === 0, problems, copied }));
process.exit(problems.length === 0 ? 0 : 1);
