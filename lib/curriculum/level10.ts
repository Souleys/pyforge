import type { Lesson } from "./types";

export const level10Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l10-1
  {
    id: "l10-1",
    level: 10,
    order: 1,
    title: "Concurrency: Threads, Processes and asyncio",
    tagline: "Run work in parallel or concurrently — and know which tool to choose.",
    minutes: 24,
    xp: 75,
    concepts: ["concurrency", "threading", "multiprocessing", "asyncio", "gil"],
    prerequisites: ["l9-2"],
    objectives: [
      "Distinguish I/O-bound from CPU-bound work.",
      "Choose between threads, processes, and asyncio.",
      "Write basic asyncio code with async, await, and gather.",
      "Explain the GIL at a high level.",
    ],
    connectsFrom:
      "Your programs run one step at a time. When a program waits on the network, downloads files, or crunches a large dataset, concurrency can overlap the work. The right tool depends on whether the bottleneck is waiting (I/O) or computing (CPU).",
    explain: [
      {
        heading: "I/O-bound vs CPU-bound, and the GIL",
        body:
          "**I/O-bound** work spends most time waiting: HTTP requests, database queries, reading files. **CPU-bound** work spends time calculating: image processing, big loops, compression.\\n\\nCPython has the **GIL** (Global Interpreter Lock): only one thread runs Python bytecode at a time. So **threads** are ideal for I/O-bound work (while one thread waits, another runs) but do not speed up pure Python calculations. For CPU-bound work use **multiprocessing** / `ProcessPoolExecutor`: separate processes, each with its own interpreter, bypassing the GIL. Process startup is heavier and data is copied between processes.\\n\\n**asyncio** handles many concurrent I/O operations in a single thread with cooperative multitasking: tasks voluntarily pause at `await`. It shines with hundreds or thousands of network connections.",
        analogy:
          "Threads are assistant cooks in one kitchen sharing one stove (the GIL): while one waits for water to boil, another chops vegetables. Processes are separate kitchens with separate stoves: real parallel cooking, but ingredients must be carried between them. Asyncio is one cook switching pans constantly: put water on, while it heats chop onions, while they cook check the timer.",
        professional:
          "Backend services use asyncio (FastAPI is async), data pipelines use multiprocessing for CPU work, and scripts use thread pools for downloads. Interviewers often ask you to classify a task and justify the choice.",
      },
      {
        heading: "asyncio in practice",
        body:
          "Key syntax:[br]`import asyncio`[br]`async def fetch(name, delay):`[br]`    await asyncio.sleep(delay)   # waits without blocking other tasks`[br]`    return f\"{name} done\"`[br]`async def main():`[br]`    results = await asyncio.gather(fetch(\"a\", 1), fetch(\"b\", 1))`[br]`    print(results)`[br]`asyncio.run(main())`\\n\\n`await` pauses the current task and lets the event loop run others. `asyncio.gather` runs several awaitables concurrently and returns their results in order. Never call blocking functions (like `time.sleep` or synchronous `requests`) inside async code — they freeze the whole event loop. Use async libraries such as `httpx.AsyncClient` or `aiohttp` for network calls.\\n\\nThreads: `with ThreadPoolExecutor(max_workers=8) as pool: results = list(pool.map(download, urls))`. Processes: `ProcessPoolExecutor` with the same shape, and guard the entry point with `if __name__ == \"__main__\":`.",
        professional:
          "FastAPI route handlers can be `async def` and await database or HTTP clients; blocking calls should run in a thread pool. Knowing what blocks the event loop prevents mysterious slowdowns under load.",
      },
    ],
    examples: [
      {
        title: "Concurrent tasks with asyncio.gather",
        goal: "See how three waits overlap instead of adding up.",
        language: "code",
        code: `import asyncio
import time

async def fetch(name, delay):
    await asyncio.sleep(delay)   # pretend network wait
    return f"{name} ready"

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(
        fetch("users", 1),
        fetch("orders", 1),
        fetch("products", 1),
    )
    elapsed = time.perf_counter() - start
    print(results)
    print(f"Elapsed: {elapsed:.1f}s (about 1s, not 3s)")

asyncio.run(main())`,
        walkthrough: [
          { lines: "4-6", note: "`async def` defines a coroutine. `await asyncio.sleep` pauses this task without blocking the others." },
          { lines: "8-14", note: "`asyncio.gather` starts all three coroutines concurrently and waits for all of them. Results come back in the same order as the arguments." },
          { lines: "15-16", note: "Total time is about one second because the waits overlap. Sequentially it would be three seconds." },
          { lines: "18", note: "`asyncio.run` starts the event loop and runs the main coroutine until it finishes." },
        ],
        output: `['users ready', 'orders ready', 'products ready']
Elapsed: 1.0s (about 1s, not 3s)`,
        mistakes: [
          "Calling `time.sleep()` inside an async function: it blocks the whole event loop, so nothing else runs.",
          "Forgetting `await` before a coroutine: you get a coroutine object instead of the result, and Python warns that it was never awaited.",
          "Using threads to speed up CPU-heavy Python code: the GIL prevents real parallelism. Use processes.",
        ],
        improve: "Use `asyncio.gather(..., return_exceptions=True)` when one task failing should not cancel the others, then check each result for exceptions.",
        tryIt: "In the Code Lab's Python runtime, try `asyncio.run(...)` with short sleeps and measure whether the waits overlap.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Batch processing sends items in groups. Write `split_batches(items, size)` that returns a list of batches (lists), each with at most `size` items, in order. The last batch may be shorter. Raise `ValueError` if `size` is less than 1. An empty input returns an empty list.",
      requirements: ["Use slicing in a loop.", "Do not modify the input list.", "Raise ValueError for invalid size."],
      starter: `def split_batches(items, size):
    pass`,
      solution: `def split_batches(items, size):
    if size < 1:
        raise ValueError("size must be at least 1")
    return [items[i:i + size] for i in range(0, len(items), size)]`,
      hints: [
        "Guard first: `if size < 1: raise ValueError(\"size must be at least 1\")`.",
        "Loop with `for i in range(0, len(items), size)` and slice `items[i:i + size]`.",
        "Collect the slices in a list comprehension and return it.",
      ],
      tests: [
        { name: "Splits into equal batches", code: "assert split_batches([1, 2, 3, 4], 2) == [[1, 2], [3, 4]], 'expected two batches of two'" },
        { name: "Last batch is shorter", code: "assert split_batches([1, 2, 3, 4, 5], 2) == [[1, 2], [3, 4], [5]], 'expected a final batch of one item'" },
        { name: "Empty input", code: "assert split_batches([], 3) == [], 'empty input should give an empty list'" },
        { name: "Hidden check: invalid size and big batches", hidden: true, code: "for size in [0, -2]:\n    try:\n        split_batches([1, 2], size)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('size < 1 must raise ValueError')\nassert split_batches([1, 2, 3], 10) == [[1, 2, 3]], 'size larger than input gives one batch'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `choose_strategy(task)` where `task` is a dictionary with `\"kind\"` (`\"io\"`, `\"cpu\"`, or `\"mixed\"`) and `\"tasks\"` (a number). Return the recommended approach with these rules, checked in order:[br]1. `tasks <= 1` → `\"sequential\"`[br]2. `kind == \"cpu\"` → `\"processes\"`[br]3. `kind == \"io\"` and `tasks >= 50` → `\"asyncio\"`[br]4. `kind == \"io\"` → `\"threads\"`[br]5. `kind == \"mixed\"` → `\"processes\"`[br]Any other kind → `\"sequential\"`.",
      requirements: ["Use if/elif in the given order.", "Return one of the strings: sequential, processes, asyncio, threads.", "Do not mutate the task dictionary."],
      starter: `def choose_strategy(task):
    pass`,
      solution: `def choose_strategy(task):
    kind = task.get("kind")
    tasks = task.get("tasks", 1)
    if tasks <= 1:
        return "sequential"
    if kind == "cpu":
        return "processes"
    if kind == "io" and tasks >= 50:
        return "asyncio"
    if kind == "io":
        return "threads"
    if kind == "mixed":
        return "processes"
    return "sequential"`,
      hints: [
        "Read `kind = task.get(\"kind\")` and `tasks = task.get(\"tasks\", 1)`.",
        "Write the branches in exactly the listed order, starting with `if tasks <= 1`.",
        "Return the matching string in each branch; finish with `return \"sequential\"`.",
      ],
      tests: [
        { name: "Single task is sequential", code: "assert choose_strategy({'kind': 'cpu', 'tasks': 1}) == 'sequential', 'one task never needs concurrency'" },
        { name: "CPU-bound work uses processes", code: "assert choose_strategy({'kind': 'cpu', 'tasks': 8}) == 'processes', 'CPU-bound work should use processes'" },
        { name: "I/O: threads vs asyncio", code: "assert choose_strategy({'kind': 'io', 'tasks': 10}) == 'threads', 'a few I/O tasks suit a thread pool'\nassert choose_strategy({'kind': 'io', 'tasks': 100}) == 'asyncio', 'many I/O tasks suit asyncio'" },
        { name: "Hidden check: mixed and unknown kinds", hidden: true, code: "assert choose_strategy({'kind': 'mixed', 'tasks': 4}) == 'processes', 'mixed work defaults to processes'\nassert choose_strategy({'kind': 'unknown', 'tasks': 4}) == 'sequential', 'unknown kinds stay sequential'\nassert choose_strategy({'kind': 'io'}) == 'sequential', 'missing tasks defaults to 1'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What does the GIL do in CPython?",
        options: ["Blocks network access from threads", "Allows only one thread at a time to execute Python bytecode", "Locks the database during transactions", "Prevents processes from sharing memory"],
        answer: 1,
        explain: "The Global Interpreter Lock lets one thread run Python bytecode at a time. Threads still help for I/O waits; CPU-bound work needs processes.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "You need to download 500 web pages and parse the text. Which approach fits best?",
        options: ["Multiprocessing with 500 processes", "asyncio with an async HTTP client (or a thread pool)", "Sequential requests with one thread", "Rewrite the downloads in SQL"],
        answer: 1,
        explain: "Downloading is I/O-bound. Asyncio (or a reasonable thread pool) overlaps the waits efficiently without hundreds of processes.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this print?",
        code: `async def work():
    return 5

result = work()
print(type(result).__name__)`,
        options: ["int", "coroutine", "None", "An error"],
        answer: 1,
        explain: "Calling an async function returns a coroutine object; you must `await` it (inside async code) or run it to get 5.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "Why is `time.sleep(5)` dangerous inside an async function?",
        options: ["It raises an exception", "It blocks the event loop so no other task can run during those 5 seconds", "It only works in threads", "It is faster than asyncio.sleep"],
        answer: 1,
        explain: "`time.sleep` blocks the whole thread, including the event loop. Use `await asyncio.sleep(5)` so other tasks keep running.",
      },
    ],
    remediation: {
      signs: ["Threads for CPU work", "Blocking calls in async code", "Forgot await"],
      analogy:
        "A single cook with many pans is asyncio: the cook moves between pans while each heats. A team of cooks sharing one stove is threads: helpful when pans mostly wait, not when they all need the stove at once. Separate kitchens are processes: true parallel work with higher setup cost.",
      steps: [
        "Classify the task: is it waiting on something external (I/O) or calculating (CPU)?",
        "Pick the tool: threads or asyncio for I/O, processes for CPU, sequential for a single small task.",
        "In async code, use only async libraries and `await`; never block with time.sleep or synchronous requests.",
      ],
      explainAgain:
        "I/O-bound work waits; CPU-bound work calculates. The GIL allows one thread of Python at a time, so threads help I/O while processes help CPU work. Asyncio runs many I/O tasks in one thread: `async def`, `await`, `asyncio.gather`, `asyncio.run`.",
      easier: {
        kind: "tests",
        prompt: "Write `is_io_bound(description)` returning True when the text contains any of: \"download\", \"request\", \"read file\", \"query\" (case-insensitive).",
        requirements: ["Lowercase the description and check with `in`."],
        starter: `def is_io_bound(description):\n    pass`,
        solution: `def is_io_bound(description):\n    text = description.lower()\n    return any(word in text for word in ("download", "request", "read file", "query"))`,
        hints: ["Lowercase the text, then use `any(word in text for word in (...))`."],
        tests: [
          { name: "Download is I/O", code: "assert is_io_bound('Download 100 images') is True, 'download is I/O-bound'" },
          { name: "Compression is not I/O", code: "assert is_io_bound('Compress 100 images') is False, 'compression is CPU-bound'" },
        ],
      },
    },
    recap: [
      "I/O-bound work waits (network, disk); CPU-bound work calculates.",
      "The GIL limits Python threads to one bytecode executor — use processes for CPU work.",
      "asyncio: `async def`, `await`, `asyncio.gather`, `asyncio.run`; never block the event loop.",
    ],
    nextUp:
      "Concurrency handles scale. Next you will round out your toolbox: advanced type hints, regex, pandas and NumPy, scraping, automation, architecture patterns, and choosing a specialization.",
    jobContext:
      "Backend interviews often ask how to handle concurrent requests or slow external calls. Choosing asyncio vs threads vs processes with reasons is a standard senior-topic question.",
  },

  // ------------------------------------------------------------------ l10-2
  {
    id: "l10-2",
    level: 10,
    order: 2,
    title: "Regex, Data Tools, Automation, Architecture and Specializations",
    tagline: "Extract patterns from text, analyse data, automate work, and structure larger systems.",
    minutes: 26,
    xp: 80,
    concepts: ["regular expressions", "numpy", "pandas", "data visualisation", "web scraping", "automation", "design patterns", "specializations"],
    prerequisites: ["l10-1"],
    objectives: [
      "Use the re module to find and extract patterns from text.",
      "Describe what NumPy, Pandas, and visualisation libraries are for.",
      "Explain scraping ethics and automation tools.",
      "Recognise common architecture patterns and choose a specialization path.",
    ],
    connectsFrom:
      "You can test and secure code. This lesson maps the wider Python ecosystem: patterns in text (regex), data analysis (NumPy/Pandas), automation, and how larger applications are organised. It ends with specializations you can choose from after the core lessons.",
    explain: [
      {
        heading: "Regular expressions",
        body:
          "A **regular expression** (regex) is a pattern for matching text. The `re` module provides `re.findall(pattern, text)`, `re.search` (first match), `re.match` (at start), `re.sub` (replace), and `re.fullmatch`. Use raw strings: `r\"\\d+\"`.\\n\\nCommon patterns: `\\d` digit, `\\w` letter/digit/underscore, `\\s` whitespace, `.` any character, `+` one or more, `*` zero or more, `?` zero or one, `{2,4}` count range, `[a-z]` set, `^` start, `$` end, `( )` capture group, `(?P<name>...)` named group. Flags: `re.IGNORECASE`, `re.MULTILINE`.\\n\\nExample: `re.findall(r\"[\\w.+-]+@[\\w-]+\\.[\\w.]+\", text)` finds email-like strings. Regex is powerful but hard to read: comment complex patterns and test them on real examples.",
        analogy:
          "Regex is a very precise search template. `\\d\\d\\d\\d` means \"any four digits\", like a stencil laid over text. Anything matching the stencil's holes is found; everything else is ignored.",
        professional:
          "Log parsing, form validation, extracting IDs from filenames, and cleaning messy text use regex. Data cleaning is a big part of analyst and backend work.",
      },
      {
        heading: "The data stack and automation",
        body:
          "**NumPy** provides fast multidimensional arrays and vectorised maths: `prices * 1.1` on a whole array at once. **Pandas** builds on NumPy with DataFrames — tables with named columns: `df = pd.read_csv(\"sales.csv\")`, `df.head()`, filter with `df[df[\"amount\"] > 100]`, summarize with `df.groupby(\"region\")[\"amount\"].sum()`, export with `df.to_csv(...)`. **Matplotlib** (and Seaborn) draw charts: `plt.plot(x, y); plt.savefig(\"chart.png\")`. Install these with pip; they are not in the standard library.\\n\\n**Web scraping** extracts data from web pages with `requests` and BeautifulSoup (`soup.select(\"h2.title\")`). Always respect robots.txt and terms of service, rate-limit requests, identify your bot, and prefer official APIs. Never scrape personal data without permission.\\n\\n**Automation** tools: `pathlib` for paths, `shutil` for copying/moving files, `subprocess` for running commands, `schedule` or cron/Task Scheduler for recurring jobs. Generators and chunked reads handle large datasets without loading everything into memory.",
        professional:
          "Data analysts spend most of their time in Pandas; automation engineers use pathlib, shutil, and subprocess; backend engineers use these tools for reports, admin scripts, and data pipelines.",
      },
      {
        heading: "Architecture, design patterns, and specialization paths",
        body:
          "As applications grow, organise code in layers: routes handle HTTP, services hold business rules, repositories talk to the database. Keep configuration and I/O at the edges so logic is easy to test. **Design patterns** are reusable solutions with names: **factory** creates objects without exposing details, **strategy** swaps algorithms behind one interface, **repository** hides data access, **dependency injection** passes collaborators in as arguments (FastAPI's `Depends`). Apply them when they simplify; avoid forcing patterns into small scripts.\\n\\n**Specializations** (optional, after the core): Backend Developer (APIs, databases, auth, caching), Automation Developer (scripts, file processing, APIs, scheduling), Data Analyst (Pandas, SQL, visualisation, statistics), Data Engineer (SQL, pipelines, large data, cloud storage), ML Foundations (NumPy, statistics, scikit-learn, model evaluation), QA Automation Engineer (pytest, API tests, UI automation). Choose based on the work you enjoy; your portfolio projects should show that direction.",
        professional:
          "Interviewers value layering, testability, and justified design choices more than knowing pattern names. A focused specialization with two strong portfolio projects often beats a scattered list.",
      },
    ],
    examples: [
      {
        title: "Extracting patterns with regex",
        goal: "Find emails and named groups in messy text.",
        code: `import re

text = "Contact ada@example.com or grace@python.org for details."
emails = re.findall(r"[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+", text)
print(emails)

log = "2024-05-01 10:23:45 ERROR Database timeout after 30s"
match = re.search(r"(?P<date>\\d{4}-\\d{2}-\\d{2}) (?P<time>\\d{2}:\\d{2}:\\d{2}) (?P<level>[A-Z]+) (?P<message>.+)", log)
if match:
    print(match.group("level"))
    print(match.group("message"))
print(re.sub(r"\\d+", "#", "Order 42 has 3 items"))`,
        walkthrough: [
          { lines: "4-5", note: "The raw string `r\"[\\w.+-]+@[\\w-]+\\.[\\w.]+\"` describes: word characters then @, then a domain with a dot. `findall` returns all non-overlapping matches." },
          { lines: "7-9", note: "Named groups `(?P<name>...)` label each part of the pattern. `re.search` finds the first match anywhere in the string." },
          { lines: "10-12", note: "`match.group(\"level\")` reads a captured part. `\\d{4}` means exactly four digits." },
          { lines: "13", note: "`re.sub` replaces every run of digits with `#`: `Order # has # items`." },
        ],
        output: `['ada@example.com', 'grace@python.org']
ERROR
Database timeout after 30s
Order # has # items`,
        mistakes: [
          "Forgetting the `r` prefix: `\"\\d\"` in a normal string is a backslash and `d` — raw strings keep regex readable.",
          "A regex that matches too much (greedy `.+`). Use `.+?` for non-greedy or a precise character class.",
          "Writing one giant regex for everything. Split the task into simpler patterns and test each with real examples.",
        ],
        improve: "For log parsing, named groups turn a regex into readable fields. For HTML, use a parser such as BeautifulSoup instead of regex.",
        tryIt: "Change the date pattern to also match `2024/05/01` using `[-/]` inside the separator.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write `extract_emails(text)` that finds email-like strings in any text using a regular expression, lowercases them, removes duplicates, and returns them sorted alphabetically. Pattern: one or more word characters or `.` `+` `-` before `@`, then a domain made of word characters or `-` separated by dots (at least one dot).",
      requirements: ["Use `re.findall` with a raw string pattern.", "Lowercase each match with `.lower()`.", "Return `sorted(set(matches))`."],
      starter: `import re

def extract_emails(text):
    pass`,
      solution: `import re

def extract_emails(text):
    matches = re.findall(r"[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+", text)
    return sorted(set(email.lower() for email in matches))`,
      hints: [
        "The pattern is `r\"[\\w.+-]+@[\\w-]+\\.[\\w.]+\"`.",
        "`matches = re.findall(pattern, text)` gives a list of matches.",
        "Return `sorted(set(m.lower() for m in matches))`.",
      ],
      tests: [
        { name: "Finds and sorts emails", code: "assert extract_emails('Write to zoe@example.com or ada@python.org.') == ['ada@python.org', 'zoe@example.com'], 'emails should be found and sorted'" },
        { name: "Deduplicates case-insensitively", code: "assert extract_emails('Ada@Example.com and ada@example.com') == ['ada@example.com'], 'duplicates should collapse after lowercasing'" },
        { name: "No emails", code: "assert extract_emails('no contacts here') == [], 'text without emails returns an empty list'" },
        { name: "Hidden check: plus tags and subdomains", hidden: true, code: "assert extract_emails('Contact ada+python@mail.example.co.uk for help') == ['ada+python@mail.example.co.uk'], 'plus signs and subdomains should be part of the match'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `parse_log_line(line)` that parses log lines shaped like `2024-05-01 10:23:45 ERROR Database timeout after 30s`. Return a dictionary with keys `date`, `time`, `level`, and `message` (message is everything after the level, without the trailing newline). If the line does not match this shape, return `None`. Use regex or string methods — your choice.",
      requirements: ["Date is YYYY-MM-DD, time is HH:MM:SS, level is uppercase letters.", "Message keeps spaces and punctuation.", "Return None for malformed lines, including empty strings and missing message."],
      starter: `import re

def parse_log_line(line):
    pass`,
      solution: `import re

def parse_log_line(line):
    match = re.search(
        r"(?P<date>\\d{4}-\\d{2}-\\d{2}) (?P<time>\\d{2}:\\d{2}:\\d{2}) (?P<level>[A-Z]+) (?P<message>.+)",
        line.strip(),
    )
    if not match:
        return None
    return match.groupdict()`,
      hints: [
        "Strip the line first: `line.strip()`.",
        "Use `re.search` with named groups for date, time, level, and message (`.+`).",
        "If no match, return None; otherwise `match.groupdict()` gives the dictionary.",
      ],
      tests: [
        { name: "Parses a valid line", code: "assert parse_log_line('2024-05-01 10:23:45 ERROR Database timeout after 30s') == {'date': '2024-05-01', 'time': '10:23:45', 'level': 'ERROR', 'message': 'Database timeout after 30s'}, 'valid log line parsed incorrectly'" },
        { name: "Handles lowercase words in message and newline", code: "assert parse_log_line('2024-01-09 08:00:00 INFO server started\\n') == {'date': '2024-01-09', 'time': '08:00:00', 'level': 'INFO', 'message': 'server started'}, 'newline and lowercase message should work'" },
        { name: "Rejects malformed lines", code: "assert parse_log_line('') is None, 'empty line should be None'\nassert parse_log_line('not a log line') is None, 'random text should be None'\nassert parse_log_line('2024-05-01 10:23:45 ERROR') is None, 'missing message should be None'" },
        { name: "Hidden check: invalid level and date shapes", hidden: true, code: "assert parse_log_line('2024-05-01 10:23:45 warning something') is None, 'level must be uppercase'\nassert parse_log_line('24-05-01 10:23:45 ERROR boom') is None, 'date must have four-digit year'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "Which regex matches one or more digits?",
        options: ["`r\"\\d+\"`", "`r\"\\d*\"`", "`r\"[a-z]+\"`", "`r\"\\s+\"`"],
        answer: 0,
        explain: "`\\d` is a digit and `+` means one or more. `*` would allow zero digits; `\\s` matches whitespace.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which Pandas call filters a DataFrame `df` to rows where the `amount` column is over 100?",
        options: ["`df.filter(\"amount > 100\")`", "`df[df[\"amount\"] > 100]`", "`df.where(100)`", "`df.select(\"amount\") > 100`"],
        answer: 1,
        explain: "`df[\"amount\"] > 100` produces a boolean Series, and `df[boolean_series]` keeps the matching rows.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What should you check before scraping a website?",
        options: [
          "Nothing — anything on the internet is free to copy",
          "robots.txt, the terms of service, rate limits, and whether an official API exists",
          "Only whether the site uses JavaScript",
          "Whether your script runs faster than the site",
        ],
        answer: 1,
        explain: "Respect robots.txt and terms, avoid overloading servers, protect personal data, and prefer official APIs when available.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "What is dependency injection in a FastAPI or layered application?",
        options: [
          "Installing packages inside functions",
          "Passing collaborators (database connection, service) into a function instead of creating them inside",
          "Injecting JavaScript into HTML pages",
          "Storing dependencies in global variables",
        ],
        answer: 1,
        explain: "Receiving dependencies as parameters (for example FastAPI's `Depends`) makes code easier to test and swap, and avoids hidden global state.",
      },
    ],
    remediation: {
      signs: ["Regex from memory without testing", "Loading huge CSV files fully", "Scraping without limits"],
      analogy:
        "Regex is a stencil for text. Pandas is a spreadsheet you control with code. Architecture patterns are recipes for organising a kitchen: the waiter (routes), the chef (services), and the pantry (repository) each have one job. Specialisation is choosing which restaurant kitchen you want to work in.",
      steps: [
        "Write the simplest regex that matches one real example, then widen it one group at a time.",
        "Load a small CSV in Pandas, inspect `head()`, then filter and group.",
        "For a larger project, separate routes, business logic, and data access into three modules.",
      ],
      explainAgain:
        "Regex finds and extracts text patterns with the `re` module. NumPy handles arrays; Pandas handles tables (DataFrames); Matplotlib draws charts. Scraping respects robots.txt and rate limits. Automation uses pathlib, shutil, subprocess, and schedulers. Architecture uses layers and patterns such as factory, strategy, repository, and dependency injection. Specializations focus your portfolio after the core.",
      easier: {
        kind: "tests",
        prompt: "Write `only_digits(text)` that uses `re.findall(r\"\\d+\", text)` to return a list of the number strings in the text.",
        requirements: ["Use `re.findall`.", "Return a list of strings."],
        starter: `import re

def only_digits(text):
    pass`,
        solution: `import re

def only_digits(text):
    return re.findall(r"\\d+", text)`,
        hints: ["`return re.findall(r\"\\d+\", text)`."],
        tests: [
          { name: "Finds numbers", code: "assert only_digits('Order 42 has 3 items') == ['42', '3'], 'should extract 42 and 3'" },
          { name: "No numbers", code: "assert only_digits('no digits') == [], 'should return an empty list'" },
        ],
      },
    },
    recap: [
      "`re` finds patterns: `findall`, `search`, `sub`, and named groups `(?P<name>...)`.",
      "NumPy: arrays; Pandas: DataFrames (read_csv, filter, groupby); Matplotlib: charts.",
      "Scraping respects robots.txt and rate limits; automation uses pathlib, shutil, subprocess, schedulers.",
      "Organise larger apps in layers and use patterns when they simplify; choose a specialization for your portfolio.",
    ],
    nextUp:
      "You have completed the advanced core. Level 11 is where everything comes together: substantial portfolio projects with requirements, architecture, milestones, tests, documentation, and evaluation.",
    jobContext:
      "Backend roles use regex, automation, and layered architecture; data roles use Pandas and visualisation; QA roles combine pytest with API tests. Pick a specialization and build projects that prove it.",
  },
];
