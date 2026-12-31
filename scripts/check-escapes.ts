// Checks that tutor replies keep backslash escape sequences (for example \n)
// as visible text in fenced code, inline code and prose, while real newlines
// and basic Markdown (bold, lists) still render. Prints one JSON line.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MessageBody } from "../components/tutor-message";
import { RichText } from "../components/ui";

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

function renderTutor(content: string): string {
  return renderToStaticMarkup(React.createElement(MessageBody, { content }));
}

// 1. Backslash-n inside a fenced code block stays two characters.
const fenced = renderTutor('Here is an example:\n```python\nprint("a\\nb")\n```\nDone.');
check(fenced.includes("<pre"), "fenced code block should render a <pre> element");
check(fenced.includes('print(&quot;a\\nb&quot;)'), `fenced code should keep literal \\n, got: ${fenced}`);
check(!fenced.includes('print(&quot;a\nb&quot;)'), "fenced code must not turn \\n into a real newline");

// 2. Backslash-n inside inline code in a sentence stays two characters.
const inline = renderTutor('The code `print("a\\nb")` prints two lines.');
check(inline.includes('<code class="code-inline">print(&quot;a\\nb&quot;)</code>'), `inline code should keep literal \\n, got: ${inline}`);
check(!inline.includes('print(&quot;a\nb&quot;)'), "inline code must not turn \\n into a real newline");

// 3. A real multi-line code block keeps its real newline.
const multiline = renderTutor("```python\nx = 1\ny = 2\n```");
check(multiline.includes("<code>x = 1\ny = 2</code>"), `real newlines in code must stay, got: ${multiline}`);

// 4. Plain prose escape sequences stay literal for tutor text.
const prose = renderTutor('In Python, "\\n" means a new line, and "\\t" means a tab. A literal backslash is "\\\\" and a quote is "\\"".');
check(prose.includes("&quot;\\n&quot;"), `prose should keep literal \\n, got: ${prose}`);
check(prose.includes("&quot;\\t&quot;"), `prose should keep literal \\t, got: ${prose}`);
check(prose.includes("&quot;\\\\&quot;"), `prose should keep literal \\\\, got: ${prose}`);
check(prose.includes("&quot;\\&quot;&quot;"), `prose should keep literal \\", got: ${prose}`);

// 5. Bold and list formatting still work in tutor replies.
const rich = renderTutor("**Bold** idea:\n\n- first item\n- second item");
check(rich.includes("<strong") && rich.includes("<ul") && rich.includes("<li"), `bold and lists should still render, got: ${rich}`);

// 6. Lesson content keeps its existing behaviour: literal \n and [br] become line breaks.
const lesson = renderToStaticMarkup(React.createElement(RichText, { text: "Line one\\nLine two[br]Line three" }));
check(lesson.includes("<br"), `lesson text should still turn literal \\n and [br] into line breaks, got: ${lesson}`);
check(!lesson.includes("\\n") && !lesson.includes("[br]"), `lesson text should not show literal markers, got: ${lesson}`);

console.log(
  JSON.stringify({
    ok: problems.length === 0,
    problems,
    cases: { fenced, inline, multiline, prose, rich, lesson },
  })
);
process.exit(problems.length === 0 ? 0 : 1);
