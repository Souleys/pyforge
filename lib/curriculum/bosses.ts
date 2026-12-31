import type { Boss, Exercise } from "./types";

type BossSeed = {
  level: number;
  title: string;
  description: string;
  flavour: string;
  timeLimitMinutes: number;
  xp: number;
  requires: string[];
  challenge: Exercise;
};

const seeds: BossSeed[] = [
  {
    level: 1,
    title: "The Checkout Clerk",
    description: "Combine input, conversion, arithmetic, and formatted output in one program.",
    flavour: "A busy shop needs a reliable till. One wrong total and the queue revolts.",
    timeLimitMinutes: 15,
    xp: 150,
    requires: ["l1-5"],
    challenge: {
      kind: "io",
      prompt:
        "Read a price (float), a quantity (integer), and the amount paid (float). Print the total with two decimals and the change with two decimals.\n\nExample run (inputs: 2.5, 3, 15):\nTotal: 7.50\nChange: 7.50",
      requirements: ["Convert each input to the right type.", "Print `Total:` and `Change:` with exactly two decimals.", "No extra text."],
      starter: `price = float(input())
quantity = int(input())
paid = float(input())
# Calculate and print Total and Change
`,
      solution: `price = float(input())
quantity = int(input())
paid = float(input())
total = price * quantity
change = paid - total
print(f"Total: {total:.2f}")
print(f"Change: {change:.2f}")`,
      hints: ["Total is `price * quantity`; change is `paid - total`.", "Print with `:.2f` to get two decimals: `f\"Total: {total:.2f}\"`."],
      tests: [
        { name: "Normal purchase", input: "2.5\n3\n15", expectedOutput: "Total: 7.50\nChange: 7.50" },
        { name: "Exact payment", input: "10\n2\n20", expectedOutput: "Total: 20.00\nChange: 0.00" },
        { name: "Hidden check: decimals", hidden: true, input: "3.99\n4\n20", expectedOutput: "Total: 15.96\nChange: 4.04" },
      ],
    },
  },
  {
    level: 2,
    title: "Loop Sentinel",
    description: "Use loops, conditions, and arithmetic together to analyse a number.",
    flavour: "The sentinel demands the sum of digits, the count of even digits, and the smallest digit.",
    timeLimitMinutes: 15,
    xp: 180,
    requires: ["l2-5"],
    challenge: {
      kind: "io",
      prompt:
        "Read a positive integer n. Print three lines:\nDigit sum: S (sum of its digits)\nEven digits: E (how many digits are even)\nSmallest digit: M\n\nExample run (input: 4823):\nDigit sum: 17\nEven digits: 3\nSmallest digit: 2",
      requirements: ["Handle any positive integer.", "0 counts as an even digit.", "Print exactly the three lines."],
      starter: `n = int(input())
# Loop over the digits of n
`,
      solution: `n = int(input())
total = 0
even = 0
smallest = 9
for digit_char in str(n):
    digit = int(digit_char)
    total += digit
    if digit % 2 == 0:
        even += 1
    if digit < smallest:
        smallest = digit
print(f"Digit sum: {total}")
print(f"Even digits: {even}")
print(f"Smallest digit: {smallest}")`,
      hints: ["`for ch in str(n):` visits each digit character; convert it with `int(ch)`.", "Update a running sum, an even counter (`digit % 2 == 0`), and a minimum starting at 9."],
      tests: [
        { name: "4823", input: "4823", expectedOutput: "Digit sum: 17\nEven digits: 3\nSmallest digit: 2" },
        { name: "Single digit", input: "6", expectedOutput: "Digit sum: 6\nEven digits: 1\nSmallest digit: 6" },
        { name: "Hidden check: zeros and nines", hidden: true, input: "9090", expectedOutput: "Digit sum: 18\nEven digits: 2\nSmallest digit: 0" },
      ],
    },
  },
  {
    level: 3,
    title: "Curator of Collections",
    description: "Process words with lists, dictionaries, and sets.",
    flavour: "An archive of scrolls must be catalogued: unique count, most common word, and long words.",
    timeLimitMinutes: 18,
    xp: 200,
    requires: ["l3-5"],
    challenge: {
      kind: "io",
      prompt:
        "Read one line of words separated by spaces (lowercase them). Print:\nUnique: U (number of unique words)\nTop: W (K) (most frequent word and its count; on a tie pick the alphabetically first)\nLong: a, b (words with more than 4 letters, sorted alphabetically, comma-separated; print `Long: ` with nothing after if none)\n\nExample run (input: code code python sql java):\nUnique: 4\nTop: code (2)\nLong: python",
      requirements: ["Use a dictionary for counts and a set for uniqueness.", "Tie-break Top alphabetically.", "Join long words with `, `."],
      starter: `words = input().lower().split()
# Count words, find the top word and the long words
`,
      solution: `words = input().lower().split()
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
unique = len(set(words))
top_word = sorted(counts.items(), key=lambda item: (-item[1], item[0]))[0]
long_words = sorted({word for word in words if len(word) > 4})
print(f"Unique: {unique}")
print(f"Top: {top_word[0]} ({top_word[1]})")
print("Long: " + ", ".join(long_words))`,
      hints: ["Count with `counts.get(word, 0) + 1`.", "Top: sort items by `(-count, word)` and take the first.", "Long words: `sorted({w for w in words if len(w) > 4})`, joined with `\", \"`."],
      tests: [
        { name: "Classic input", input: "code code python sql java", expectedOutput: "Unique: 4\nTop: code (2)\nLong: python" },
        { name: "Tie breaks alphabetically", input: "beta alpha beta alpha gamma", expectedOutput: "Unique: 3\nTop: alpha (2)\nLong: alpha, gamma" },
        { name: "Hidden check: no long words", hidden: true, input: "to be or not", expectedOutput: "Unique: 4\nTop: be (1)\nLong: " },
      ],
    },
  },
  {
    level: 4,
    title: "The Function Architect",
    description: "Design a tested function that summarises student records.",
    flavour: "The guild wants one function they can trust with every class report.",
    timeLimitMinutes: 20,
    xp: 220,
    requires: ["l4-4"],
    challenge: {
      kind: "tests",
      prompt:
        "Write `grade_report(students)` where `students` is a list of dictionaries `{\"name\": str, \"score\": number}`. Return a dictionary:\n- `\"average\"`: mean score rounded to 2 decimals (0 for an empty list)\n- `\"top\"`: name of the highest scorer (first in list order on a tie), or None for an empty list\n- `\"passing\"`: list of names with score >= 60, sorted alphabetically\nUse built-ins and comprehensions where they help. Do not change the input list.",
      requirements: ["Handle the empty list safely.", "Use `sum`/`len` or `max` with a lambda key.", "Return a new dictionary."],
      starter: `def grade_report(students):
    pass`,
      solution: `def grade_report(students):
    if not students:
        return {"average": 0, "top": None, "passing": []}
    average = round(sum(s["score"] for s in students) / len(students), 2)
    top_student = max(students, key=lambda s: s["score"])
    passing = sorted(s["name"] for s in students if s["score"] >= 60)
    return {"average": average, "top": top_student["name"], "passing": passing}`,
      hints: ["Handle `if not students:` first and return the empty shape.", "`max(students, key=lambda s: s[\"score\"])` returns the first highest on ties.", "Passing: `sorted(s[\"name\"] for s in students if s[\"score\"] >= 60)`."],
      tests: [
        { name: "Typical class", code: "students = [{'name': 'Ada', 'score': 92}, {'name': 'Grace', 'score': 85}, {'name': 'Linus', 'score': 55}, {'name': 'Margaret', 'score': 80}]\nassert grade_report(students) == {'average': 78.0, 'top': 'Ada', 'passing': ['Ada', 'Grace', 'Margaret']}, 'report values are wrong'" },
        { name: "Empty list and tie", code: "assert grade_report([]) == {'average': 0, 'top': None, 'passing': []}, 'empty list shape is wrong'\ntied = [{'name': 'Zoe', 'score': 70}, {'name': 'Amir', 'score': 70}]\nassert grade_report(tied)['top'] == 'Zoe', 'first student should win a tie'" },
        { name: "Hidden check: rounding and no mutation", hidden: true, code: "students = [{'name': 'A', 'score': 70}, {'name': 'B', 'score': 71}]\nassert grade_report(students)['average'] == 70.5, 'average should be rounded to 2 decimals'\nassert students == [{'name': 'A', 'score': 70}, {'name': 'B', 'score': 71}], 'input must not change'" },
      ],
    },
  },
  {
    level: 5,
    title: "Keeper of Objects",
    description: "Design a class with validation, methods, and safe state.",
    flavour: "The music guild wants a playlist object that never accepts nonsense.",
    timeLimitMinutes: 22,
    xp: 240,
    requires: ["l5-5"],
    challenge: {
      kind: "tests",
      prompt:
        "Write a class `Playlist`:\n- `__init__(self, name)` stores `name` and an empty list of songs.\n- `add(self, title, duration)` adds a dictionary `{\"title\": title, \"duration\": duration}`; raises ValueError if duration <= 0 or title is empty.\n- `total_duration()` returns the sum of durations.\n- `longest()` returns the title of the longest song, or None for an empty playlist.\n- `__len__` returns the number of songs so `len(playlist)` works.",
      requirements: ["Validate inside add.", "Use a list of dictionaries for songs.", "No prints inside the class."],
      starter: `class Playlist:
    def __init__(self, name):
        pass

    def add(self, title, duration):
        pass

    def total_duration(self):
        pass

    def longest(self):
        pass

    def __len__(self):
        pass`,
      solution: `class Playlist:
    def __init__(self, name):
        self.name = name
        self.songs = []

    def add(self, title, duration):
        if not title or duration <= 0:
            raise ValueError("title and positive duration required")
        self.songs.append({"title": title, "duration": duration})

    def total_duration(self):
        return sum(song["duration"] for song in self.songs)

    def longest(self):
        if not self.songs:
            return None
        best = max(self.songs, key=lambda song: song["duration"])
        return best["title"]

    def __len__(self):
        return len(self.songs)`,
      hints: ["`add` validates first, then appends a dictionary to `self.songs`.", "`total_duration`: `sum(s[\"duration\"] for s in self.songs)`.", "`longest`: return None when empty, otherwise `max(self.songs, key=lambda s: s[\"duration\"])[\"title\"]`. `__len__`: `return len(self.songs)`."],
      tests: [
        { name: "Adds songs and totals duration", code: "p = Playlist('Focus')\np.add('Intro', 120)\np.add('Deep Work', 300)\nassert p.total_duration() == 420, 'total duration should be 420'\nassert len(p) == 2, 'len should count songs'" },
        { name: "Longest song and empty playlist", code: "p = Playlist('Empty')\nassert p.longest() is None, 'empty playlist has no longest song'\np.add('Short', 60)\np.add('Long', 240)\nassert p.longest() == 'Long', 'longest should return the title'" },
        { name: "Hidden check: validation and separate instances", hidden: true, code: "p = Playlist('A')\nfor bad in [('', 100), ('Song', 0), ('Song', -5)]:\n    try:\n        p.add(*bad)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('invalid song should raise ValueError: ' + str(bad))\nassert len(p) == 0, 'invalid songs must not be added'\nq = Playlist('B')\nq.add('Other', 10)\nassert len(p) == 0 and len(q) == 1, 'playlists must not share state'" },
      ],
    },
  },
  {
    level: 6,
    title: "Gatekeeper of Repositories",
    description: "Apply Git hygiene rules to classify files as tracked or ignored.",
    flavour: "No secret shall enter the repository. The gatekeeper checks every file.",
    timeLimitMinutes: 18,
    xp: 240,
    requires: ["l6-3"],
    challenge: {
      kind: "tests",
      prompt:
        "Write `clean_repo_report(files)` where `files` is a list of repository paths. Return `{\"tracked\": [...], \"ignored\": [...]}` with both lists sorted alphabetically. A file is ignored when its file name is `.env` or `.env.local`, or it is inside a `.venv/` folder, or it is inside a `__pycache__/` folder, or it ends with `.pyc` or `.log`. `.env.example` must be tracked.",
      requirements: ["Check folder parts with path splitting on `/`.", "Case-sensitive file names.", "Return sorted lists."],
      starter: `def clean_repo_report(files):
    pass`,
      solution: `def clean_repo_report(files):
    tracked, ignored = [], []
    for path in files:
        parts = path.split("/")
        name = parts[-1]
        is_ignored = (
            name in (".env", ".env.local")
            or ".venv" in parts[:-1]
            or "__pycache__" in parts[:-1]
            or path.endswith(".pyc")
            or path.endswith(".log")
        )
        (ignored if is_ignored else tracked).append(path)
    return {"tracked": sorted(tracked), "ignored": sorted(ignored)}`,
      hints: ["Split each path: `parts = path.split(\"/\")`; the name is `parts[-1]`, folders are `parts[:-1]`.", "Check `.venv` and `__pycache__` only in folders, not in the file name.", "Append to tracked or ignored lists, then return both sorted."],
      tests: [
        { name: "Separates secrets and generated files", code: "files = ['main.py', '.env', '.env.example', '.venv/lib/site.py', 'src/__pycache__/app.pyc', 'logs/app.log', 'README.md']\nassert clean_repo_report(files) == {'tracked': ['.env.example', 'README.md', 'main.py'], 'ignored': ['.env', '.venv/lib/site.py', 'logs/app.log', 'src/__pycache__/app.pyc']}, 'tracked/ignored split is wrong'" },
        { name: "Empty list", code: "assert clean_repo_report([]) == {'tracked': [], 'ignored': []}, 'empty input should give empty lists'" },
        { name: "Hidden check: tricky names", hidden: true, code: "result = clean_repo_report(['.env.local', 'docs/.env', 'app/__pycache__/mod.pyc', 'data/report.log.txt', 'a.pyc.txt'])\nassert result['tracked'] == ['a.pyc.txt', 'data/report.log.txt'], 'docs/.env must be ignored and non-log suffixes tracked'\nassert result['ignored'] == ['.env.local', 'app/__pycache__/mod.pyc', 'docs/.env'], 'ignored list is wrong'" },
      ],
    },
  },
  {
    level: 7,
    title: "The Data Gatekeeper",
    description: "Write a JOIN + GROUP BY query from Python safely.",
    flavour: "The treasury wants the biggest spenders, and injection attempts bounce off the gate.",
    timeLimitMinutes: 22,
    xp: 260,
    requires: ["l7-3"],
    challenge: {
      kind: "tests",
      prompt:
        "Tables: `customers(id, name)` and `orders(id, customer_id, total)`. Write `top_customers(conn, limit)` that returns a list of `(name, total_spent)` tuples for customers who have at least one order, highest total first, ties sorted by name A–Z, limited to `limit` rows. Use JOIN, GROUP BY, ORDER BY, and a parameter for the limit.",
      requirements: ["Use `JOIN orders o ON o.customer_id = c.id`.", "`GROUP BY c.id, c.name` with `SUM(o.total)`.", "`ORDER BY total_spent DESC, c.name ASC LIMIT ?`."],
      starter: `def top_customers(conn, limit):
    rows = conn.execute(
        """
        SELECT c.name, SUM(o.total) AS total_spent
        FROM customers c
        JOIN orders o ON ...
        GROUP BY ...
        ORDER BY total_spent DESC, c.name ASC
        LIMIT ?
        """,
        (limit,),
    ).fetchall()
    return [(name, total) for name, total in rows]`,
      solution: `def top_customers(conn, limit):
    rows = conn.execute(
        """
        SELECT c.name, SUM(o.total) AS total_spent
        FROM customers c
        JOIN orders o ON o.customer_id = c.id
        GROUP BY c.id, c.name
        ORDER BY total_spent DESC, c.name ASC
        LIMIT ?
        """,
        (limit,),
    ).fetchall()
    return [(name, total) for name, total in rows]`,
      hints: ["Join condition: `ON o.customer_id = c.id`.", "Group by `c.id, c.name`. Customers without orders disappear because this is an inner JOIN."],
      tests: [
        { name: "Ranks customers by spending", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT)')\nconn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL)')\nconn.executemany('INSERT INTO customers (name) VALUES (?)', [('Ada',), ('Grace',), ('Linus',)])\nconn.executemany('INSERT INTO orders (customer_id, total) VALUES (?, ?)', [(1, 50.0), (1, 70.0), (2, 30.0), (3, 200.0)])\nassert top_customers(conn, 2) == [('Linus', 200.0), ('Ada', 120.0)], 'top two spenders are wrong'" },
        { name: "Ties sort by name", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT)')\nconn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL)')\nconn.executemany('INSERT INTO customers (name) VALUES (?)', [('Zoe',), ('Amir',)])\nconn.executemany('INSERT INTO orders (customer_id, total) VALUES (?, ?)', [(1, 40.0), (2, 40.0)])\nassert top_customers(conn, 5) == [('Amir', 40.0), ('Zoe', 40.0)], 'ties should be alphabetical'" },
        { name: "Hidden check: customers with no orders excluded", hidden: true, code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT)')\nconn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL)')\nconn.execute('INSERT INTO customers (name) VALUES (?)', ('Ada',))\nconn.execute('INSERT INTO customers (name) VALUES (?)', ('NoOrders',))\nconn.execute('INSERT INTO orders (customer_id, total) VALUES (?, ?)', (1, 10.0))\nassert top_customers(conn, 10) == [('Ada', 10.0)], 'inner join should exclude customers without orders'" },
      ],
    },
  },
  {
    level: 8,
    title: "Guardian of the API",
    description: "Validate a signup payload like a careful backend engineer.",
    flavour: "Every bad request must be rejected before it reaches the database.",
    timeLimitMinutes: 18,
    xp: 260,
    requires: ["l8-3"],
    challenge: {
      kind: "tests",
      prompt:
        "Write `validate_signup(payload)` that returns a list of error strings in this fixed order:\n- `\"email is required\"` if `email` is missing or not a string.\n- `\"email is invalid\"` if the email is a string but has no `@`, or nothing before it, or no `.` after the `@`.\n- `\"password is too short\"` if password is missing, not a string, or shorter than 8 characters.\n- `\"age is invalid\"` if `age` is missing, not an int, or outside 13–120 inclusive.\nReturn an empty list for a valid payload.",
      requirements: ["Check each field in the stated order.", "Booleans such as True are not valid ages (use `isinstance(age, int) and not isinstance(age, bool)`).", "Never raise for bad types — return error strings."],
      starter: `def validate_signup(payload):
    pass`,
      solution: `def validate_signup(payload):
    errors = []
    email = payload.get("email")
    if not isinstance(email, str) or not email.strip():
        errors.append("email is required")
    else:
        local, _, domain = email.partition("@")
        if not local or "." not in domain:
            errors.append("email is invalid")
    password = payload.get("password")
    if not isinstance(password, str) or len(password) < 8:
        errors.append("password is too short")
    age = payload.get("age")
    if not isinstance(age, int) or isinstance(age, bool) or age < 13 or age > 120:
        errors.append("age is invalid")
    return errors`,
      hints: ["Start with `errors = []` and check each field in order.", "Email: `local, _, domain = email.partition(\"@\")`; invalid if `not local or \".\" not in domain`.", "Age: require `isinstance(age, int) and not isinstance(age, bool)` and `13 <= age <= 120`."],
      tests: [
        { name: "Valid payload passes", code: "assert validate_signup({'email': 'ada@example.com', 'password': 'python123', 'age': 36}) == [], 'valid payload should have no errors'" },
        { name: "Reports every problem in order", code: "assert validate_signup({}) == ['email is required', 'password is too short', 'age is invalid'], 'missing fields should be reported in order'\nassert validate_signup({'email': 'ada.example.com', 'password': 'short', 'age': 12}) == ['email is invalid', 'password is too short', 'age is invalid'], 'invalid values should be reported'" },
        { name: "Hidden check: edge cases and types", hidden: true, code: "assert validate_signup({'email': '@example.com', 'password': '12345678', 'age': True}) == ['email is invalid', 'age is invalid'], 'empty local part and boolean age are invalid'\nassert validate_signup({'email': 'a@b', 'password': 12345678, 'age': 120}) == ['email is invalid', 'password is too short'], 'missing dot and non-string password are invalid'\nassert validate_signup({'email': 'a@b.co', 'password': 'abcdefgh', 'age': 13}) == [], 'boundary age 13 is valid'" },
      ],
    },
  },
  {
    level: 9,
    title: "The Quality Inspector",
    description: "Combine inventory logic and test it against hard edge cases.",
    flavour: "Two warehouses merged into one. No stock may be lost, and reorder flags must be right.",
    timeLimitMinutes: 22,
    xp: 280,
    requires: ["l9-2"],
    challenge: {
      kind: "tests",
      prompt:
        "Write two functions:\n1. `merge_inventory(a, b)` where `a` and `b` are dictionaries of item → quantity. Return a new dictionary with summed quantities, keeping only items whose total is greater than 0. Do not modify `a` or `b`.\n2. `reorder_list(stock, minimum)` returning the sorted list of item names whose quantity is strictly less than `minimum`.",
      requirements: ["Handle items that appear in only one dictionary.", "Return new objects, never mutate the inputs.", "Sort the reorder list alphabetically."],
      starter: `def merge_inventory(a, b):
    pass

def reorder_list(stock, minimum):
    pass`,
      solution: `def merge_inventory(a, b):
    merged = {}
    for item in set(a) | set(b):
        total = a.get(item, 0) + b.get(item, 0)
        if total > 0:
            merged[item] = total
    return merged

def reorder_list(stock, minimum):
    return sorted(item for item, quantity in stock.items() if quantity < minimum)`,
      hints: ["Iterate over `set(a) | set(b)` and sum with `a.get(item, 0) + b.get(item, 0)`.", "Only store totals greater than 0.", "`reorder_list`: `sorted(item for item, qty in stock.items() if qty < minimum)`."],
      tests: [
        { name: "Merges quantities from both warehouses", code: "a = {'apple': 5, 'pear': 2}\nb = {'apple': 3, 'kiwi': 4}\nassert merge_inventory(a, b) == {'apple': 8, 'pear': 2, 'kiwi': 4}, 'merged stock is wrong'" },
        { name: "Drops zero totals and keeps inputs intact", code: "a = {'apple': 5, 'pear': 1}\nb = {'pear': -1}\nresult = merge_inventory(a, b)\nassert result == {'apple': 5}, 'items totalling zero should be dropped'\nassert a == {'apple': 5, 'pear': 1} and b == {'pear': -1}, 'inputs must not be modified'" },
        { name: "Reorder list is strict and sorted", code: "stock = {'pear': 2, 'apple': 1, 'kiwi': 5}\nassert reorder_list(stock, 2) == ['apple'], 'only quantities strictly below minimum are listed'\nassert reorder_list(stock, 1) == [], 'nothing is below 1'" },
        { name: "Hidden check: negative stock and combined flow", hidden: true, code: "merged = merge_inventory({'a': 10, 'b': 2}, {'a': -4, 'c': 3})\nassert merged == {'a': 6, 'b': 2, 'c': 3}, 'negative deltas should reduce the total'\nassert reorder_list(merged, 4) == ['b', 'c'], 'reorder list should be alphabetical'" },
      ],
    },
  },
  {
    level: 10,
    title: "Architect of Patterns",
    description: "Extract, normalise, and summarise dates from messy text.",
    flavour: "A thousand logs, one question: which dates appear, and which is earliest?",
    timeLimitMinutes: 22,
    xp: 300,
    requires: ["l10-2"],
    challenge: {
      kind: "tests",
      prompt:
        "Write `date_summary(text)` using a regular expression to find all ISO dates shaped `YYYY-MM-DD`. Return a dictionary:\n- `\"count\"`: total number of date occurrences (including duplicates)\n- `\"unique\"`: sorted list of distinct dates\n- `\"earliest\"`: the smallest date string, or None when no date exists\nOnly match dates where month is 01–12 and day is 01–31 (the regex should enforce the digit ranges).",
      requirements: ["Use `re.findall` with a raw string pattern and groups or digit classes.", "Pattern: `\\b(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])\\b`.", "Return the dictionary with exactly those three keys."],
      starter: `import re

def date_summary(text):
    pass`,
      solution: `import re

def date_summary(text):
    matches = re.findall(r"\\b(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])\\b", text)
    dates = [f"{year}-{month}-{day}" for year, month, day in matches]
    return {
        "count": len(dates),
        "unique": sorted(set(dates)),
        "earliest": min(dates) if dates else None,
    }`,
      hints: ["`re.findall` with three groups returns tuples `(year, month, day)`; rebuild each date string.", "If the pattern has one group per part, use `\"-\".join(parts)` inside a comprehension.", "Earliest ISO date is the string minimum: `min(dates) if dates else None`."],
      tests: [
        { name: "Finds and summarises dates", code: "text = 'Deployed 2024-03-15. Bug on 2024-01-09. Retest 2024-03-15.'\nassert date_summary(text) == {'count': 3, 'unique': ['2024-01-09', '2024-03-15'], 'earliest': '2024-01-09'}, 'date summary is wrong'" },
        { name: "No dates", code: "assert date_summary('no dates here, just 2024 and 13') == {'count': 0, 'unique': [], 'earliest': None}, 'text without dates should give count 0 and earliest None'" },
        { name: "Hidden check: rejects impossible months and days", hidden: true, code: "text = 'bad 2024-13-01 and 2024-00-10 and 2024-05-32; good 2024-12-31'\nassert date_summary(text) == {'count': 1, 'unique': ['2024-12-31'], 'earliest': '2024-12-31'}, 'regex should reject invalid months and days'" },
      ],
    },
  },
];

export const BOSSES: Boss[] = seeds.map((seed) => ({
  id: `boss-${seed.level}`,
  level: seed.level,
  title: seed.title,
  description: seed.description,
  timeLimitMinutes: seed.timeLimitMinutes,
  flavour: seed.flavour,
  xp: seed.xp,
  quizCount: 5,
  passPercent: 70,
  challenge: seed.challenge,
  requires: seed.requires,
}));

export const BOSS_MAP: Record<string, Boss> = Object.fromEntries(BOSSES.map((b) => [b.id, b]));
