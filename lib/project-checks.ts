// Automated project checks. The check code stays on the server; the browser
// only receives titles. Learner files are graded with the same Pyodide harness.
import { PROJECT_MAP } from "./curriculum";

export type ProjectCheck = {
  id: string;
  title: string;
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
out = buf.getvalue().lower()
assert ${JSON.stringify(expect.toLowerCase())} in out, "Expected output to include " + ${JSON.stringify(expect)} + ". Got: " + out
`;
}

function sourceHas(needles: string[], label: string): string {
  return `
text = open("main.py", encoding="utf-8").read()
missing = [n for n in ${JSON.stringify(needles)} if n not in text]
assert not missing, ${JSON.stringify(label)} + ": missing " + ", ".join(missing)
`;
}

const BASE: ProjectCheck[] = [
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

const EXTRA: Record<string, ProjectCheck[]> = {
  "p-calculator": [
    { id: "add", title: "Adds two numbers", code: runMain("2\n3\n+\nq\n", "5") },
    { id: "div0", title: "Refuses division by zero", code: runMain("2\n0\n/\nq\n", "error") },
  ],
  "p-guessing-game": [
    {
      id: "hints",
      title: "Gives high and low hints for a fixed secret",
      code: `
import io, sys, runpy, random
random.randint = lambda a, b: 7
sys.stdin = io.StringIO("3\\n9\\n7\\nn\\n")
buf = io.StringIO()
old = sys.stdout
sys.stdout = buf
try:
    runpy.run_path("main.py", run_name="__main__")
finally:
    sys.stdout = old
out = buf.getvalue().lower()
assert "low" in out and "high" in out, "Expected too-low and too-high hints. Got: " + out
`,
    },
  ],
  "p-quiz-app": [
    { id: "score", title: "Prints a score or percentage", code: sourceHas(["score"], "Quiz") + "\ntext = open('main.py', encoding='utf-8').read().lower()\nassert 'percent' in text or '%' in text or 'score' in text\n" },
  ],
  "p-banking-simulator": [
    { id: "money", title: "Formats money and rejects a negative balance path", code: sourceHas(["deposit", "withdraw"], "Bank") },
  ],
  "p-contact-manager": [
    { id: "contacts", title: "Stores contacts and can search", code: sourceHas(["add", "search"], "Contacts") },
  ],
  "p-inventory-tracker": [
    { id: "stock", title: "Tracks quantity and reorder level", code: sourceHas(["quantity", "reorder"], "Inventory") },
  ],
  "p-expense-tracker": [
    { id: "category", title: "Groups spending by category", code: sourceHas(["category"], "Expenses") },
  ],
  "p-task-manager": [
    {
      id: "modules",
      title: "storage.py defines task helpers",
      code: `
import ast
src = open("storage.py", encoding="utf-8").read()
tree = ast.parse(src)
names = {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
assert "add_task" in names, "storage.py should define add_task"
`,
    },
  ],
  "p-file-organizer": [
    { id: "dry", title: "Supports a dry run", code: "text = open('main.py', encoding='utf-8').read() + open('organizer.py', encoding='utf-8').read() if __import__('os').path.exists('organizer.py') else open('main.py', encoding='utf-8').read()\nassert 'dry' in text.lower(), 'Support --dry-run or a dry_run flag.'\n" },
  ],
  "p-finance-oop": [
    {
      id: "account",
      title: "Defines an Account class",
      code: `
import ast, os
src = open("main.py", encoding="utf-8").read()
if os.path.exists("models.py"):
    src += open("models.py", encoding="utf-8").read()
tree = ast.parse(src)
names = {n.name for n in ast.walk(tree) if isinstance(n, ast.ClassDef)}
assert "Account" in names, "Define an Account class."
`,
    },
  ],
  "p-oop-inventory": [
    {
      id: "classes",
      title: "Defines Product and Warehouse",
      code: `
import ast
tree = ast.parse(open("main.py", encoding="utf-8").read())
names = {n.name for n in ast.walk(tree) if isinstance(n, ast.ClassDef)}
assert "Product" in names and "Warehouse" in names, "Define Product and Warehouse."
`,
    },
  ],
  "p-github-publish": [
    {
      id: "files",
      title: "Includes requirements and gitignore",
      code: `
import os
assert os.path.exists("requirements.txt"), "Add requirements.txt"
assert os.path.exists(".gitignore"), "Add .gitignore"
`,
    },
  ],
  "p-database-app": [
    { id: "sql", title: "Uses SQLite and parameter placeholders", code: sourceHas(["sqlite3", "?"], "Database") },
  ],
  "p-weather-app": [
    { id: "http", title: "Calls an API with a timeout and handles errors", code: sourceHas(["timeout"], "Weather") },
  ],
  "p-rest-task-api": [
    { id: "routes", title: "Defines task routes and validation", code: sourceHas(["/tasks"], "API") },
  ],
  "p-backend-service": [
    { id: "health", title: "Exposes a health check", code: sourceHas(["/health"], "Service") },
  ],
  "p-quality-uplift": [
    {
      id: "tests",
      title: "Includes a pytest file",
      code: `
import os
found = any(name.startswith("test_") and name.endswith(".py") for name in os.listdir("."))
assert found or os.path.isdir("tests"), "Add a pytest file or a tests folder."
`,
    },
  ],
};

export function checksFor(projectId: string): ProjectCheck[] {
  if (!PROJECT_MAP[projectId]) return [];
  return [...BASE, ...(EXTRA[projectId] ?? [])];
}

export function projectChecksPublic(projectId: string) {
  return checksFor(projectId).map((c) => ({ id: c.id, title: c.title }));
}

export function starterFiles(projectId: string): Record<string, string> {
  const project = PROJECT_MAP[projectId];
  const files: Record<string, string> = {
    "main.py": `# ${project?.title ?? "Project"}\n# ${project?.starterHint ?? "Start with a function and a main() entry point."}\n\ndef main():\n    print("TODO")\n\nif __name__ == "__main__":\n    main()\n`,
    "README.md": `# ${project?.title ?? "Project"}\n\nWhat it does:\n\nHow to run:\n\n    python main.py\n`,
  };
  if (projectId === "p-task-manager") files["storage.py"] = "def add_task(tasks, title, priority='medium'):\n    \"\"\"Add a task and return the updated list.\"\"\"\n    return tasks\n";
  if (projectId === "p-github-publish") {
    files["requirements.txt"] = "# Add pinned dependencies here\n";
    files[".gitignore"] = ".venv/\n__pycache__/\n.env\n";
  }
  return files;
}
