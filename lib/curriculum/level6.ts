import type { Lesson } from "./types";

export const level6Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l6-1
  {
    id: "l6-1",
    level: 6,
    order: 1,
    title: "Git and GitHub: Version Control You Can Trust",
    tagline: "Save points for code, branches for ideas, pull requests for teamwork.",
    minutes: 24,
    xp: 65,
    concepts: ["git", "commits", "branches", "pull requests", "version control"],
    prerequisites: ["l5-5"],
    objectives: [
      "Explain the working directory, staging area, and repository.",
      "Make commits with clear messages and work with branches.",
      "Describe the pull request workflow on GitHub.",
      "Use a .gitignore file for secrets and generated files.",
    ],
    connectsFrom:
      "You have been running code in the browser. Real developers keep every change in Git so they can undo mistakes, try ideas safely, and collaborate. Every project from here on goes into a GitHub repository.",
    explain: [
      {
        heading: "Git records snapshots of your project",
        body:
          "**Git** is a version control system. It tracks changes to your files and saves **commits** — snapshots you can return to at any time. Git has three places: the **working directory** (your files), the **staging area** (changes you chose for the next commit), and the **repository** (the saved history).\n\nThe basic loop is: edit files → `git add <file>` to stage changes → `git commit -m \"message\"` to save a snapshot. `git status` shows what changed, and `git log --oneline` shows history. **GitHub** hosts a copy of the repository online so you can back it up and collaborate: `git push` uploads commits, `git pull` downloads them, and `git clone` copies a remote repo to your machine.",
        analogy:
          "Git is a photo album of your project. You edit the scene (working directory), choose which photos go in the album (staging), and paste them in with a caption (commit). The album keeps every previous photo, so you can always compare with the past.",
        professional:
          "Every team you join uses version control. Recruiters look at your GitHub history: consistent commits with clear messages show how you work.",
      },
      {
        heading: "Branches, pull requests, and good commit messages",
        body:
          "A **branch** is an independent line of work. Create one with `git switch -c feature/login`, make commits, then merge it back with `git switch main` and `git merge feature/login`. Branches keep unfinished or risky work away from the working `main` branch.\n\nOn GitHub, you merge through a **pull request (PR)**: you propose your branch, teammates review the diff, leave comments, and approve. Small, focused PRs get reviewed quickly.\n\nWrite **meaningful commit messages**: a short imperative summary (\"Add CSV export for reports\"), then a blank line and *why* the change exists if needed. Avoid \"fix\", \"stuff\", or \"final final\". Never commit secrets (`.env`, API keys) or generated folders (`.venv`, `__pycache__`): list them in `.gitignore`.",
        professional:
          "Most companies work with feature branches and PR reviews. Knowing how to resolve a merge conflict and write a reviewable PR is expected of every junior developer from day one.",
      },
    ],
    examples: [
      {
        title: "A first Git workflow in the terminal",
        goal: "Initialise a repository, commit, branch, and merge.",
        language: "terminal",
        code: `git init
git status
git add python_basics.py
git commit -m "Add first Python program"
git switch -c feature/greeting
# edit python_basics.py, then:
git add python_basics.py
git commit -m "Add personalised greeting"
git switch main
git merge feature/greeting
git log --oneline`,
        walkthrough: [
          { lines: "1", note: "Creates a hidden `.git` folder in the current directory. Run it once per project." },
          { lines: "2", note: "Shows untracked and modified files plus which branch you are on." },
          { lines: "3-4", note: "Stage one file and commit it. The message describes the change in the imperative." },
          { lines: "5-9", note: "Create a feature branch, make a change, and commit it. The work stays isolated from `main`." },
          { lines: "10-11", note: "Return to `main` and merge the feature branch in." },
          { lines: "12", note: "Shows the history on one line per commit." },
        ],
        output: `* 3f9a2c1 (HEAD -> main) Add personalised greeting
* 8b2d7e4 Add first Python program`,
        mistakes: [
          "Committing `.env`, API keys, or virtual environments. Add them to `.gitignore` before the first commit.",
          "Writing vague messages like \"update\" or \"fix\". A future you will not know what changed.",
          "Working directly on `main` for every experiment instead of using a branch.",
        ],
        improve: "Use `git status` before each commit to confirm which files are staged. Many teams use Conventional Commits such as `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.",
        tryIt: "Practise in a new folder: create a file, init, add, commit, then run `git log --oneline`.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Teams often enforce commit message rules. Write `valid_commit(message)` that returns True when the message follows this convention: `type: description` where `type` is one of feat, fix, docs, test, refactor, chore (lowercase), followed by `: ` and a description of at least 5 characters. Messages longer than 72 characters are invalid. Anything else returns False.",
      requirements: [
        "Split at the first `: ` to get type and description.",
        "All checks can be done with string methods and `in`.",
        "Return a boolean.",
      ],
      starter: `TYPES = {"feat", "fix", "docs", "test", "refactor", "chore"}

def valid_commit(message):
    pass`,
      solution: `TYPES = {"feat", "fix", "docs", "test", "refactor", "chore"}

def valid_commit(message):
    if len(message) > 72 or ": " not in message:
        return False
    kind, description = message.split(": ", 1)
    return kind in TYPES and len(description.strip()) >= 5`,
      hints: [
        "First reject messages without `\": \"` or longer than 72 characters.",
        "`message.split(\": \", 1)` gives `[kind, description]` at the first separator.",
        "Return `kind in TYPES and len(description.strip()) >= 5`.",
      ],
      tests: [
        { name: "Valid feat commit", code: "assert valid_commit('feat: add login form') is True, 'feat with a clear description is valid'" },
        { name: "Unknown type", code: "assert valid_commit('update: change stuff') is False, 'update is not an allowed type'" },
        { name: "Description too short", code: "assert valid_commit('fix: bug') is False, 'description must have at least 5 characters'" },
        { name: "Hidden check: too long and mangled", hidden: true, code: "assert valid_commit('feat: ' + 'x' * 70) is False, 'messages over 72 characters are invalid'\nassert valid_commit('FEAT: add tests') is False, 'types must be lowercase'\nassert valid_commit('no separator here') is False, 'missing colon separator'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `changelog(messages)` that takes a list of commit messages and returns a dictionary grouping descriptions by type, ignoring invalid messages that do not contain `\": \"`. For example, `[\"feat: add login\", \"fix: crash on save\", \"feat: add logout\"]` returns `{\"feat\": [\"add login\", \"add logout\"], \"fix\": [\"crash on save\"]}`. Keep descriptions as they are (strip whitespace).",
      requirements: ["Use a dictionary of lists.", "Skip messages without `\": \"`.", "Use `dict.setdefault(kind, []).append(description)` or `get`."],
      starter: `def changelog(messages):
    pass`,
      solution: `def changelog(messages):
    grouped = {}
    for message in messages:
        if ": " not in message:
            continue
        kind, description = message.split(": ", 1)
        grouped.setdefault(kind, []).append(description.strip())
    return grouped`,
      hints: [
        "Loop over messages. Use `continue` when `\": \"` is missing.",
        "`kind, description = message.split(\": \", 1)` gives the two parts.",
        "`grouped.setdefault(kind, []).append(description.strip())` creates the list on first use.",
      ],
      tests: [
        { name: "Groups two types", code: "result = changelog(['feat: add login', 'fix: crash on save', 'feat: add logout'])\nassert result == {'feat': ['add login', 'add logout'], 'fix': ['crash on save']}, 'expected grouped descriptions'" },
        { name: "Empty input", code: "assert changelog([]) == {}, 'no messages means an empty dictionary'" },
        { name: "Hidden check: ignores invalid and strips", code: "assert changelog(['feat:  add search ', 'random text', 'docs: update readme']) == {'feat': ['add search'], 'docs': ['update readme']}, 'invalid messages should be ignored'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What is a Git commit?",
        options: ["A backup of the whole computer", "A saved snapshot of staged changes with a message", "A branch on GitHub", "A file that lists dependencies"],
        answer: 1,
        explain: "A commit records the staged changes as a snapshot with an author, time, and message. It can always be restored.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "You have edited a file. Which command stages it for the next commit?",
        options: ["`git commit`", "`git add <file>`", "`git push`", "`git clone`"],
        answer: 1,
        explain: "`git add` moves changes from the working directory into the staging area. `git commit` then saves the staged changes.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Which file should be listed in `.gitignore`?",
        options: ["README.md", "requirements.txt", ".env with API keys", "main.py"],
        answer: 2,
        explain: "Secrets such as API keys must never be committed. Virtual environments and `__pycache__` also belong in `.gitignore`.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "What is the main purpose of a pull request?",
        options: ["To run tests locally", "To propose changes from a branch for review before merging", "To delete old branches automatically", "To install dependencies"],
        answer: 1,
        explain: "A pull request lets teammates review, discuss, and approve a branch before its changes are merged into the main branch.",
      },
    ],
    remediation: {
      signs: ["Confused add and commit", "Scared to use branches", "Committed secrets"],
      analogy:
        "Git is a video game save system. `git add` chooses which items go into the save file, `git commit` creates the save point with a label, a branch is a separate save slot for an experiment, and merging loads the good parts of that experiment into the main save.",
      steps: [
        "Create a new folder and a file. Run `git init`, then `git status` to see it as untracked.",
        "Run `git add` on the file, then `git status` again to see it staged.",
        "Commit it with a clear message, then run `git log --oneline`.",
      ],
      explainAgain:
        "Git saves snapshots: working directory → `git add` → staging area → `git commit` → repository. Branches are separate lines of work merged back when ready. GitHub hosts the repository so teams can push, pull, and review pull requests. `.gitignore` keeps secrets and generated files out.",
      easier: {
        kind: "tests",
        prompt: "Write `is_feature_commit(message)` that returns True when the message starts with `feat: `.",
        requirements: ["Use `.startswith()`."],
        starter: `def is_feature_commit(message):
    pass`,
        solution: `def is_feature_commit(message):
    return message.startswith("feat: ")`,
        hints: ["Return `message.startswith(\"feat: \")`."],
        tests: [
          { name: "Feature commit", code: "assert is_feature_commit('feat: add search') is True, 'feat: prefix should count'" },
          { name: "Fix commit", code: "assert is_feature_commit('fix: typo') is False, 'fix is not a feature commit'" },
        ],
      },
    },
    recap: [
      "Git saves staged changes as commits you can always restore.",
      "Branches isolate work; pull requests review and merge it on GitHub.",
      "Clear commit messages and `.gitignore` protect history and secrets.",
    ],
    nextUp:
      "Git keeps your code safe. Next you will keep your project's dependencies clean with virtual environments, pip, requirements files, and environment variables.",
    jobContext:
      "Every team expects branches, pull requests, and readable commits. A clean GitHub profile with real projects is your strongest entry-level portfolio asset.",
  },

  // ------------------------------------------------------------------ l6-2
  {
    id: "l6-2",
    level: 6,
    order: 2,
    title: "Virtual Environments, pip and Project Structure",
    tagline: "Isolate dependencies, declare them, and organise the project like a professional.",
    minutes: 22,
    xp: 60,
    concepts: ["virtual environments", "pip", "requirements.txt", "project structure", "environment variables"],
    prerequisites: ["l6-1"],
    objectives: [
      "Explain why each project needs its own virtual environment.",
      "Install and freeze dependencies with pip and requirements.txt.",
      "Lay out a professional Python project.",
      "Read configuration from environment variables instead of hard-coding secrets.",
    ],
    connectsFrom:
      "You used `csv`, `json`, and `pathlib` from the standard library. Real projects also need third-party packages such as requests or pytest. Installing them globally causes version clashes — virtual environments fix that.",
    explain: [
      {
        heading: "Virtual environments and pip",
        body:
          "A **virtual environment** is a private folder of packages for one project. Create it with `python -m venv .venv`, activate it (Windows: `.venv\\\\Scripts\\\\activate`, macOS/Linux: `source .venv/bin/activate`), and install packages with `pip install requests`. While active, `python` and `pip` use the project's environment only.\n\nRecord dependencies in `requirements.txt` with `pip freeze > requirements.txt`. Another developer (or a server) recreates the exact environment with `pip install -r requirements.txt`. Add `.venv/` to `.gitignore` — you commit the requirements file, never the environment folder.",
        analogy:
          "A virtual environment is a separate toolbox for each project. One project needs a hammer of version 2, another needs version 3. Each toolbox holds its own tools, so they never clash, and the requirements file is the packing list to rebuild the toolbox.",
        professional:
          "Reproducible environments are essential for deployments and team work. \"It works on my machine\" usually means the requirements were not recorded.",
      },
      {
        heading: "Project structure and environment variables",
        body:
          "A clean layout separates application code, tests, and docs:[br]`project/`[br]`  src/app/` (code, split into modules)[br]`  tests/` (pytest files)[br]`  README.md`, `requirements.txt`, `.gitignore`, `.env.example`[br]`  pyproject.toml` (tool settings)\n\n**Environment variables** hold configuration that changes between machines: API keys, database URLs, debug flags. Read them with `os.environ.get(\"NAME\", \"default\")`. Locally, developers put values in a `.env` file (git-ignored) and load it with `python-dotenv`; in production the platform sets real environment variables. Never write a secret into source code.",
        professional:
          "Code and configuration must be separate: the same code runs in development, testing, and production with different environment variables. Leaking a key in a public repository is a serious security incident.",
      },
    ],
    examples: [
      {
        title: "Reading configuration from environment variables",
        goal: "Use defaults and never hard-code secrets.",
        code: `import os

# In this browser sandbox we set a variable for the demo.
# On a real machine, the operating system or .env file sets it.
os.environ["APP_MODE"] = "development"

mode = os.environ.get("APP_MODE", "production")
debug = mode == "development"
print("Mode:", mode)
print("Debug:", debug)
print("API key set:", bool(os.environ.get("API_KEY")))
print("Secret value:", os.environ.get("API_KEY", "not set"))`,
        walkthrough: [
          { lines: "1", note: "The `os` module gives access to environment variables." },
          { lines: "5", note: "This line simulates configuration set outside the program. Never hard-code real secrets like this." },
          { lines: "7-8", note: "`os.environ.get(\"APP_MODE\", \"production\")` returns the variable or a safe default. The rest of the program adapts." },
          { lines: "11-12", note: "Check whether the variable exists with `bool(...)` instead of printing secrets into logs." },
        ],
        output: `Mode: development
Debug: True
API key set: False
Secret value: not set`,
        mistakes: [
          "Hard-coding API keys or passwords in source files. They end up in Git history forever.",
          "Printing secrets in logs. Log only whether the value is set.",
          "Forgetting the default in `os.environ.get`: a missing variable returns None and can crash the app later.",
        ],
        improve: "Use `python-dotenv` locally (`load_dotenv()`) so a `.env` file sets the variables automatically, and commit only `.env.example` with empty placeholders.",
        tryIt: "Set `os.environ[\"APP_MODE\"] = \"production\"` and predict the output.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write `parse_requirements(text)` that turns the text of a requirements.txt file into a dictionary. Each non-empty line that does not start with `#` is split at the first `==`, `>=`, `<=`, or `~=` operator: the package name (lowercase, stripped) is the key and the whole version spec (operator included) is the value. Lines without a version get the value `\"\"`. Empty lines and comments are skipped.",
      requirements: [
        "Ignore empty lines and lines starting with `#`.",
        "Split package name from the version specifier.",
        "Return `{name: version_spec}`.",
      ],
      starter: `def parse_requirements(text):
    pass`,
      solution: `def parse_requirements(text):
    result = {}
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        for op in ("==", ">=", "<=", "~="):
            if op in line:
                name, version = line.split(op, 1)
                result[name.strip().lower()] = op + version.strip()
                break
        else:
            result[line.lower()] = ""
    return result`,
      hints: [
        "Loop over `text.splitlines()`; strip each line and skip comments and empty lines.",
        "Check operators in order: `==`, `>=`, `<=`, `~=`.",
        "For a match, store `name.strip().lower()` → `op + version.strip()`. For no match, store the name with `\"\"`.",
      ],
      tests: [
        { name: "Basic requirements", code: "text = 'requests==2.32.3\\nflask>=3.0.0\\n# comment\\n\\npytest\\n'\nassert parse_requirements(text) == {'requests': '==2.32.3', 'flask': '>=3.0.0', 'pytest': ''}, 'requirements should be parsed into name/version pairs'" },
        { name: "Empty file", code: "assert parse_requirements('') == {}, 'empty text should produce an empty dictionary'" },
        { name: "Hidden check: whitespace and case", hidden: true, code: "assert parse_requirements('  Django~=5.0 \\n  # skip me\\nPytest>=8.0\\n') == {'django': '~=5.0', 'pytest': '>=8.0'}, 'names should be lowercase and stripped'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `load_config(env)` where `env` is a dictionary (like `os.environ`). Return a configuration dictionary with:[br]- `host`: `env[\"APP_HOST\"]` or `\"127.0.0.1\"`[br]- `port`: integer from `env[\"APP_PORT\"]` or `8000`[br]- `debug`: True when `env[\"APP_DEBUG\"]` is `\"1\"` or `\"true\"` (any case), else False[br]- `database_url`: `env[\"DATABASE_URL\"]` or `\"sqlite:///app.db\"`[br]If `APP_PORT` is present but not a valid integer, raise ValueError.",
      requirements: ["Use `.get()` with defaults from the `env` dictionary.", "Convert the port to int and raise ValueError on bad values.", "Treat debug values case-insensitively."],
      starter: `def load_config(env):
    pass`,
      solution: `def load_config(env):
    port_text = env.get("APP_PORT", "8000")
    try:
        port = int(port_text)
    except ValueError:
        raise ValueError("APP_PORT must be an integer")
    debug = env.get("APP_DEBUG", "0").lower() in ("1", "true")
    return {
        "host": env.get("APP_HOST", "127.0.0.1"),
        "port": port,
        "debug": debug,
        "database_url": env.get("DATABASE_URL", "sqlite:///app.db"),
    }`,
      hints: [
        "Use `env.get(\"APP_HOST\", \"127.0.0.1\")` for each value.",
        "Convert the port: `int(env.get(\"APP_PORT\", \"8000\"))` inside try/except ValueError, then raise a clearer ValueError.",
        "Debug: `env.get(\"APP_DEBUG\", \"0\").lower() in (\"1\", \"true\")`.",
      ],
      tests: [
        { name: "Defaults with empty environment", code: "assert load_config({}) == {'host': '127.0.0.1', 'port': 8000, 'debug': False, 'database_url': 'sqlite:///app.db'}, 'empty env should give safe defaults'" },
        { name: "Custom values", code: "cfg = load_config({'APP_HOST': '0.0.0.0', 'APP_PORT': '5000', 'APP_DEBUG': 'true', 'DATABASE_URL': 'postgres://db/app'})\nassert cfg == {'host': '0.0.0.0', 'port': 5000, 'debug': True, 'database_url': 'postgres://db/app'}, 'custom values were not applied'" },
        { name: "Invalid port raises ValueError", code: "try:\n    load_config({'APP_PORT': 'abc'})\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('bad APP_PORT should raise ValueError')" },
        { name: "Hidden check: case-insensitive debug", hidden: true, code: "assert load_config({'APP_DEBUG': 'TRUE'})['debug'] is True, 'TRUE should enable debug'\nassert load_config({'APP_DEBUG': '0'})['debug'] is False, '0 should disable debug'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "Why create a virtual environment for each project?",
        options: ["It makes Python run faster", "It keeps each project's packages and versions separate", "It replaces Git", "It is required to write functions"],
        answer: 1,
        explain: "Each virtual environment has its own installed packages, so different projects can use different versions without conflicts.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which command recreates dependencies on a new machine from a requirements file?",
        options: ["`pip freeze > requirements.txt`", "`pip install -r requirements.txt`", "`python -m venv .venv`", "`pip list`"],
        answer: 1,
        explain: "`pip install -r requirements.txt` installs every package listed in the file. `pip freeze > requirements.txt` records them.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Where should an API key live?",
        options: ["In a constant at the top of main.py", "In the README so teammates can find it", "In an environment variable, with a .env file locally that is git-ignored", "In the commit message"],
        answer: 2,
        explain: "Configuration and secrets belong in environment variables. A local `.env` file holds them during development and must never be committed.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "Which files should a professional repository usually include?",
        options: [
          "Only a single main.py",
          "README.md, requirements.txt, .gitignore, source code and tests in folders",
          "The .venv folder and .env file",
          "A backup copy of every file",
        ],
        answer: 1,
        explain: "The README explains the project, requirements.txt lists dependencies, .gitignore excludes generated files, and code and tests are organised in folders.",
      },
    ],
    remediation: {
      signs: ["Installed packages globally", "Committed .venv", "Hard-coded secrets"],
      analogy:
        "A project without a virtual environment is like a shared kitchen where every cook changes the spice labels. A virtual environment gives each cook their own kitchen. The requirements file is the shopping list; the .env file is the private note with the safe code — never left on the fridge for visitors.",
      steps: [
        "Create a project folder and run `python -m venv .venv`, then activate it.",
        "Install one package with pip and record it with `pip freeze > requirements.txt`.",
        "Read a value from `os.environ.get` in a small Python script and give it a default.",
      ],
      explainAgain:
        "Virtual environments isolate packages per project. `pip install` adds packages; `pip freeze > requirements.txt` records them; `pip install -r requirements.txt` restores them. Structure projects with src, tests, README, and config files. Read configuration with `os.environ.get(\"NAME\", default)` and never commit secrets.",
      easier: {
        kind: "tests",
        prompt: "Write `get_port(env)` returning `int(env[\"PORT\"])` when `PORT` is present, otherwise `8000`.",
        requirements: ["Use `.get()` with a default of `\"8000\"`.", "Return an int."],
        starter: `def get_port(env):
    pass`,
        solution: `def get_port(env):
    return int(env.get("PORT", "8000"))`,
        hints: ["`return int(env.get(\"PORT\", \"8000\"))`."],
        tests: [
          { name: "Default port", code: "assert get_port({}) == 8000, 'default port is 8000'" },
          { name: "Custom port", code: "assert get_port({'PORT': '5000'}) == 5000, 'PORT should be read as int'" },
        ],
      },
    },
    recap: [
      "Each project gets its own `.venv`; commit `requirements.txt`, never `.venv`.",
      "`pip freeze > requirements.txt` records; `pip install -r requirements.txt` restores.",
      "A professional layout separates source, tests, docs, and configuration.",
      "Read configuration with `os.environ.get`; keep secrets out of code and Git.",
    ],
    nextUp:
      "Your project is organised and reproducible. Next you will make the code itself clean, consistent, and documented: PEP 8, linters, type hints, and docs.",
    jobContext:
      "README setup instructions, a clean requirements file, and environment-based configuration are what a reviewer checks first when they open your repository.",
  },

  // ------------------------------------------------------------------ l6-3
  {
    id: "l6-3",
    level: 6,
    order: 3,
    title: "Clean Code: PEP 8, Linting, Type Hints and Docs",
    tagline: "Make code readable, consistent, and understandable to other developers.",
    minutes: 22,
    xp: 60,
    concepts: ["PEP 8", "linting", "formatting", "type hints", "documentation"],
    prerequisites: ["l6-2"],
    objectives: [
      "Apply PEP 8 naming and layout conventions.",
      "Explain what formatters and linters do.",
      "Add type hints to function signatures.",
      "Write docstrings and a README that help others use your code.",
    ],
    connectsFrom:
      "Your code works. Now make it readable for teammates and future you. You already use snake_case, docstrings, and f-strings — this lesson makes those habits systematic and adds type hints that catch real bugs before running.",
    explain: [
      {
        heading: "PEP 8: the style everyone shares",
        body:
          "**PEP 8** is Python's official style guide. The key rules: `snake_case` for variables and functions, `CamelCase` for classes, `UPPER_CASE` for constants; four spaces per indent; two blank lines between top-level functions; imports at the top, one group per line; no unnecessary spaces inside brackets; keep lines under 79–88 characters.\n\nStyle is not vanity: consistent code is faster to read and review. Tools enforce it automatically. A **formatter** (Black, Ruff format) rewrites layout. A **linter** (Ruff, Flake8, Pylint) flags unused imports and variables, suspicious patterns, and style breaks. Run them in your editor and before every commit.",
        professional:
          "Teams automate formatting and linting in CI so code reviews discuss design, not spacing. Unused variables and imports flagged by linters often reveal real bugs.",
      },
      {
        heading: "Type hints that help humans and tools",
        body:
          "**Type hints** annotate the expected types of parameters and return values: `def average(numbers: list[float]) -> float:`. They do not change runtime behaviour, but editors and type checkers (mypy, Pyright) use them to catch mistakes like passing a string where a number is needed.\n\nUseful forms: `int`, `str`, `float`, `bool`, `list[int]`, `dict[str, int]`, `tuple[int, int]`, `int | None` (a value or None), and `Callable` from `typing` for functions. Annotate public functions and tricky data; keep hints accurate — a wrong hint is worse than none.",
        professional:
          "Type checks catch whole classes of bugs before tests run, and hints act as inline documentation in code review and editor autocompletion.",
      },
      {
        heading: "Documentation people actually read",
        body:
          "A **docstring** explains what a function does, its arguments, and what it returns. A **README** explains the project to a newcomer: what it does, a screenshot or demo, installation steps, usage examples, project structure, and how to contribute. Add a `LICENSE` if it is public.\n\nWrite documentation for the person who finds your repository at midnight with a broken setup. Clear setup steps and one working usage example beat long prose. For APIs, document every public function.",
        professional:
          "A repository with a clear README and documented public functions is trusted faster. Poor documentation is a common reason projects are abandoned.",
      },
    ],
    examples: [
      {
        title: "Typed, documented, PEP 8 code",
        goal: "See type hints and a docstring working together.",
        code: `def average(numbers: list[float]) -> float:
    """Return the average of a non-empty list of numbers."""
    if not numbers:
        raise ValueError("numbers must not be empty")
    return sum(numbers) / len(numbers)

scores: list[int] = [90, 80, 100]
print(average(scores))
print(average.__annotations__)`,
        walkthrough: [
          { lines: "1", note: "The parameter is hinted as `list[float]` and the return as `float`. PEP 8 naming: snake_case." },
          { lines: "2", note: "A one-line docstring states the contract: input must be non-empty, result is the average." },
          { lines: "3-4", note: "The precondition is checked and a clear ValueError protects the function." },
          { lines: "5", note: "The implementation reads almost like English: sum divided by count." },
          { lines: "7-9", note: "Callers get the result and also the annotations as data, which tools use for static checks." },
        ],
        output: `90.0
{'numbers': list[float], 'return': <class 'float'>}`,
        mistakes: [
          "Writing `def average(numbers: list) -> float` and calling it with an empty list: hints do not enforce anything at runtime, so validation is still needed.",
          "Type hints that lie, for example `-> int` when the function returns a float string. Keep hints accurate.",
          "Long lines, mixed naming styles, or unused imports that linters flag.",
        ],
        improve: "Accept any sequence of numbers with `list[float] | tuple[float, ...]`? Simpler: annotate with `list[float]` and pass a list. For real projects, run Ruff or Black on save.",
        tryIt: "Add a new typed function `def double_all(numbers: list[int]) -> list[int]:` that returns a new list with each number doubled.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write `format_price(amount, currency)` with full type hints: `amount: float`, `currency: str = \"USD\"`, returning `str`. It must return the amount with two decimals followed by a space and the currency, for example `format_price(19.5)` → `\"19.50 USD\"`. Use an f-string.",
      requirements: [
        "Add parameter and return type hints.",
        "Default currency is \"USD\".",
        "Format the amount with `.2f`.",
      ],
      starter: `def format_price(amount, currency="USD"):
    pass`,
      solution: `def format_price(amount: float, currency: str = "USD") -> str:
    return f"{amount:.2f} {currency}"`,
      hints: [
        "Signature: `def format_price(amount: float, currency: str = \"USD\") -> str:`.",
        "Return `f\"{amount:.2f} {currency}\"`.",
      ],
      tests: [
        { name: "Default currency", code: "assert format_price(19.5) == '19.50 USD', 'format_price(19.5) should be \"19.50 USD\"'" },
        { name: "Type hints present", code: "ann = format_price.__annotations__\nassert ann.get('amount') is float, 'amount must be hinted as float'\nassert ann.get('currency') is str, 'currency must be hinted as str'\nassert ann.get('return') is str, 'return type must be hinted as str'" },
        { name: "Hidden check: custom currency", hidden: true, code: "assert format_price(100, 'EUR') == '100.00 EUR', 'currency should be customisable'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `clamp(value, low, high)` with type hints (all `int`, return `int`) and a docstring. It returns `value` limited to the range [low, high]: below low → low, above high → high, otherwise value. If `low > high`, raise ValueError.",
      requirements: [
        "Annotate all three parameters as int and the return as int.",
        "Include a docstring.",
        "Raise ValueError when low > high.",
      ],
      starter: `def clamp(value: int, low: int, high: int) -> int:
    pass`,
      solution: `def clamp(value: int, low: int, high: int) -> int:
    """Return value limited to the inclusive range [low, high]."""
    if low > high:
        raise ValueError("low must not be greater than high")
    if value < low:
        return low
    if value > high:
        return high
    return value`,
      hints: [
        "Check `if low > high: raise ValueError(...)` first.",
        "Then `if value < low: return low`, `if value > high: return high`, else `return value`.",
        "Put a triple-quoted docstring directly under the def line.",
      ],
      tests: [
        { name: "Clamps low and high", code: "assert clamp(5, 0, 10) == 5, 'value inside range stays the same'\nassert clamp(-3, 0, 10) == 0, 'values below low become low'\nassert clamp(99, 0, 10) == 10, 'values above high become high'" },
        { name: "Hints and docstring", code: "ann = clamp.__annotations__\nassert ann.get('value') is int and ann.get('low') is int and ann.get('high') is int and ann.get('return') is int, 'all types must be hinted as int'\nassert clamp.__doc__ and len(clamp.__doc__.strip()) > 10, 'add a descriptive docstring'" },
        { name: "Hidden check: bad bounds and boundaries", hidden: true, code: "assert clamp(0, 0, 10) == 0 and clamp(10, 0, 10) == 10, 'boundaries are inclusive'\ntry:\n    clamp(5, 10, 0)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('low > high must raise ValueError')" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "Which function name follows PEP 8?",
        options: ["`calculateTotal`", "`calculate_total`", "`CALCULATE_TOTAL`", "`calculate-total`"],
        answer: 1,
        explain: "PEP 8 uses snake_case for functions and variables: lowercase words separated by underscores. CamelCase is for classes.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What does a linter do?",
        options: ["Runs your program with tests", "Flags style problems and suspicious code patterns without changing behaviour", "Formats the layout of your code automatically", "Installs missing packages"],
        answer: 1,
        explain: "A linter analyses code and reports problems such as unused imports and variables, while a formatter rewrites layout. Ruff can do both.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What is the effect of a type hint like `def add(a: int, b: int) -> int:` at runtime?",
        options: ["Python raises an error if a string is passed", "Python automatically converts arguments to int", "Nothing is enforced at runtime; tools use the hints to check code", "It makes the function run faster"],
        answer: 2,
        explain: "Type hints are metadata. Static tools like mypy and editors analyse them; Python itself does not enforce them.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "What is the official Python style guide called? (Acronym.)",
        accepted: ["pep 8", "pep8", "pep-8"],
        explain: "PEP 8 is Python's official style guide for naming, layout, and formatting.",
      },
    ],
    remediation: {
      signs: ["Ignored linter warnings", "Type hints added only as decoration", "README missing setup steps"],
      analogy:
        "Clean code is like a well-organised kitchen. PEP 8 is where each tool hangs so anyone can find it. Type hints are labels on the containers so you know what is inside before opening them. Docstrings are the recipe cards for each dish. A README is the sign on the door telling guests how to find the restaurant.",
      steps: [
        "Rename one function and its variables to clear snake_case names.",
        "Add type hints to its parameters and return value.",
        "Write a one-line docstring and a short README section with the install and run commands.",
      ],
      explainAgain:
        "PEP 8 sets naming and layout rules. Formatters apply them automatically; linters flag problems. Type hints describe expected types and help editors and type checkers catch bugs. Docstrings explain functions; READMEs explain how to install, run, and use the project.",
      easier: {
        kind: "tests",
        prompt: "Write `def square(n: int) -> int:` with a one-line docstring that returns the square of n.",
        requirements: ["Use type hints.", "Include a docstring."],
        starter: `def square(n: int) -> int:
    pass`,
        solution: `def square(n: int) -> int:\n    """Return n squared."""\n    return n * n`,
        hints: ["Add a docstring, then `return n * n`."],
        tests: [
          { name: "Squares a number", code: "assert square(5) == 25, 'square(5) should be 25'" },
          { name: "Documented and hinted", code: "assert square.__doc__ and len(square.__doc__.strip()) > 3, 'add a docstring'\nassert square.__annotations__.get('return') is int, 'hint the return type'" },
        ],
      },
    },
    recap: [
      "PEP 8: snake_case functions/variables, CamelCase classes, 4-space indentation, imports on top.",
      "Formatters fix layout; linters flag suspicious patterns and unused code.",
      "Type hints document intent and let tools catch type errors before running.",
      "Docstrings document functions; READMEs show how to install, run, and use the project.",
    ],
    nextUp:
      "Your code is clean, versioned, and documented. Data still disappears when a program ends. In Level 7 you will store it properly in a relational database and query it with SQL.",
    jobContext:
      "Code reviews check naming, readability, type hints, and docs. A polished README with setup steps and tests is what makes a portfolio project stand out.",
  },
];
