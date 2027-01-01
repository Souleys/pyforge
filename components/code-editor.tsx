"use client";

import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";

export default function CodeEditor({
  value,
  onChange,
  readOnly = false,
  minHeight = "180px",
  ariaLabel = "Python code editor",
}: {
  value: string;
  onChange: (next: string) => void;
  readOnly?: boolean;
  minHeight?: string;
  ariaLabel?: string;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line/80 bg-[#0d1117] text-left" aria-label={ariaLabel}>
      <CodeMirror
        value={value}
        height="auto"
        minHeight={minHeight}
        theme={oneDark}
        extensions={[python()]}
        editable={!readOnly}
        readOnly={readOnly}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLine: true,
          highlightActiveLineGutter: true,
          foldGutter: false,
          autocompletion: true,
          bracketMatching: true,
          closeBrackets: true,
          indentOnInput: true,
          tabSize: 4,
        }}
        style={{ fontSize: "13.5px" }}
      />
    </div>
  );
}
