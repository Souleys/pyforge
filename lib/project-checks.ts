// Automated project checks. The check code stays on the server; the browser
// only receives titles. Learner files are graded with the same Pyodide harness.
import { PROJECT_MAP } from "./curriculum";

export type ProjectCheck = {
  id: string;
  title: string;
  /** Python executed after the learner files are written into the virtual filesystem. */
  code: string;
};

function runMain(stdin: string, expect: string): string {
  return `
import io, sys, runpy
sys.stdin = io.StringIO(${JSON.stringify(stdin)})
buf = io.StringIO()
old = sys.stdout
sys.stdout = buf
try:
    runpy.run_path("main.py", run_name="__main__")
finally:
    sys.stdout = old
out = buf.getvalue()
assert ${JSON.stringify(expect)} in out, "Expected output to include " + ${JSON.stringify(expect)} + ". Got: " + out
`;
}

const CHECKS: Record<string, ProjectCheck[]> = {
  "p-calculator": [
    { id: "add", title: "Adds two numbers", code: runMain("2\n3\n+\nq\n", "5") },
    { id: "div0", title: "Refuses division by zero", code: runMain("2\n0\n/\nq\n", "error") },
  ],
};

export function checksFor(projectId: string): ProjectCheck[] {
  if (CHECKS[projectId]) return CHECKS[projectId];
  const project = PROJECT_MAP[projectId];
  if (!project) return [];
  return [
    {
      id: "syntax",
      title: "main.py is valid Python",
      code: `
import ast
src = open("main.py", encoding="utf-8").read()
ast.parse(src)
assert src.strip(), "main.py is empty"
`,
    },
    {
      id: "functions",
      title: "The program defines at least one function",
      code: `
import ast
tree = ast.parse(open("main.py", encoding="utf-8").read())
assert any(isinstance(n, ast.FunctionDef) for n in ast.walk(tree)), "Define at least one function."
`,
    },
    {
      id: "readme",
      title: "README.md explains how to run the project",
      code: `
text = open("README.md", encoding="utf-8").read().lower()
assert len(text) >= 40, "Write a README of at least 40 characters."
assert "run" in text or "python" in text, "Say how to run the project."
`,
    },
  ];
}

export function projectChecksPublic(projectId: string) {
  return checksFor(projectId).map((c) => ({ id: c.id, title: c.title }));
}

export function starterFiles(projectId: string): Record<string, string> {
  const project = PROJECT_MAP[projectId];
  return {
    "main.py": `# ${project?.title ?? "Project"}\n# ${project?.starterHint ?? "Start with a function and a main() entry point."}\n\ndef main():\n    print("TODO")\n\nif __name__ == "__main__":\n    main()\n`,
    "README.md": `# ${project?.title ?? "Project"}\n\nWhat it does:\n\nHow to run:\n\n    python main.py\n`,
  };
}
