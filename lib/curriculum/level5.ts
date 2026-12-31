import type { Lesson } from "./types";

export const level5Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l5-1
  {
    id: "l5-1",
    level: 5,
    order: 1,
    title: "Exception Handling: Fail Gracefully",
    tagline: "Catch errors you expect, report them clearly, and keep running.",
    minutes: 22,
    xp: 60,
    concepts: ["exceptions", "try except", "finally", "raising errors"],
    prerequisites: ["l4-4"],
    objectives: [
      "Catch a specific exception with try/except.",
      "Use else and finally correctly.",
      "Raise ValueError with a clear message in your own functions.",
      "Avoid silently swallowing errors.",
    ],
    connectsFrom:
      "In Level 1 you saw ValueError when converting input, and in Level 2 you learned to read tracebacks. Crashes are fine for learning, but real programs must handle bad input and failed operations without dying. Exceptions are Python's tool for that.",
    explain: [
      {
        heading: "try / except: plan for failure",
        body:
          "Code that might fail goes inside a **try** block. If an exception occurs, Python jumps to the matching **except** block instead of crashing. After the handlers, the program continues normally.\n\nCatch **specific** exceptions: `except ValueError:` and `except ZeroDivisionError:`. A bare `except:` hides bugs, including typos in your own code. Use `except Exception as error:` only at the top level of an application where you log the problem and report it.\n\n`else:` runs when no exception happened. `finally:` always runs — with or without an error — and is used for cleanup such as closing files.",
        analogy:
          "Exceptions are fire alarms. `try` is the kitchen where you are cooking. The `except` blocks are different fire plans for different alarms: grease fire, electrical fire. `finally` is the step \"turn off the gas\", which happens whether the meal worked or not.",
        professional:
          "APIs, file tools, and data pipelines must survive bad input. Handling expected failures while letting bugs surface is a senior-level distinction.",
      },
      {
        heading: "Raising your own exceptions",
        body:
          "Use `raise ValueError(\"message\")` when a function receives a value it cannot accept. Raising early stops bad data at the boundary instead of letting it corrupt results later. The exception type should describe the category (`ValueError` for bad values, `TypeError` for wrong types, `KeyError` for missing keys).\n\nWhen you catch an exception, use `except ValueError as error:` to access the message. Re-raise with `raise` when you want the error to keep travelling after logging or cleanup.",
        professional:
          "Good error messages tell the caller what to fix: `\"age must be between 0 and 120\"` is useful; `\"invalid input\"` is not. Clear messages reduce support tickets.",
      },
    ],
    examples: [
      {
        title: "Handling bad input and raising errors",
        goal: "See try/except, raise, and finally in one program.",
        code: `def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise ValueError("insufficient funds")
    return balance - amount

try:
    print("New balance:", withdraw(100, 30))
    print("New balance:", withdraw(100, 200))
except ValueError as error:
    print("Error:", error)
finally:
    print("Transaction finished")`,
        walkthrough: [
          { lines: "1-6", note: "`withdraw` validates its input. When a rule fails it raises ValueError with a clear message; the function stops immediately." },
          { lines: "8-10", note: "Inside `try`, the first call succeeds and prints 70. The second call raises ValueError." },
          { lines: "11-12", note: "Python jumps to the matching `except ValueError`, which receives the error object as `error` and prints its message." },
          { lines: "13-14", note: "`finally` runs regardless. Then the program continues after the try statement." },
        ],
        output: `New balance: 70
Error: insufficient funds
Transaction finished`,
        mistakes: [
          "Catching the wrong type: `except ZeroDivisionError` will not catch ValueError.",
          "Using a bare `except:` that hides every bug, including your own typos.",
          "Putting the print of the success case inside try after a failing line that never runs.",
        ],
        improve: "Return a clear result and let the caller handle errors, or raise a specific exception. Both are fine; pick one convention per layer of code.",
        tryIt: "Call `withdraw(100, 0)` and see the first validation message. Then move the success print after the try/except block.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a function `safe_divide(a, b)` that returns `a / b` as a float. If `b` is zero, catch the ZeroDivisionError and return `None` instead of crashing.",
      requirements: ["Use try/except ZeroDivisionError.", "Return the division result when it works.", "Return None when dividing by zero."],
      starter: `def safe_divide(a, b):
    pass`,
      solution: `def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None`,
      hints: [
        "Put `return a / b` inside a `try:` block.",
        "Add `except ZeroDivisionError:` and `return None` inside it.",
      ],
      tests: [
        { name: "10 / 2 is 5.0", code: "assert safe_divide(10, 2) == 5.0, 'safe_divide(10, 2) should be 5.0'" },
        { name: "Division by zero returns None", code: "assert safe_divide(5, 0) is None, 'dividing by zero should return None'" },
        { name: "Hidden check: negative numbers", hidden: true, code: "assert safe_divide(-9, 3) == -3.0, 'safe_divide(-9, 3) should be -3.0'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write a function `parse_age(text)` that converts text to an integer age. If the text is not a number or the age is outside 0 to 120, raise `ValueError` with a helpful message. Otherwise return the age as an int.",
      requirements: [
        "`parse_age(\"25\")` returns 25.",
        "`parse_age(\"abc\")` raises ValueError.",
        "`parse_age(\"-1\")` and `parse_age(\"121\")` raise ValueError.",
        "Use try/except ValueError around `int(text)` and raise ValueError for the range check.",
      ],
      starter: `def parse_age(text):
    pass`,
      solution: `def parse_age(text):
    try:
        age = int(text)
    except ValueError:
        raise ValueError("age must be a whole number")
    if age < 0 or age > 120:
        raise ValueError("age must be between 0 and 120")
    return age`,
      hints: [
        "`int(text)` raises ValueError by itself when text is not a number. Let it propagate or catch it and raise a clearer message.",
        "After conversion, check `if age < 0 or age > 120: raise ValueError(...)`.",
        "Return the integer at the end.",
      ],
      tests: [
        { name: "Valid age", code: "assert parse_age('25') == 25, \"parse_age('25') should return 25\"" },
        { name: "Non-number raises ValueError", code: "try:\n    parse_age('abc')\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('abc should raise ValueError')" },
        { name: "Out of range raises ValueError", code: "for bad in ['-1', '121']:\n    try:\n        parse_age(bad)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError(bad + ' should raise ValueError')" },
        { name: "Hidden check: boundaries", hidden: true, code: "assert parse_age('0') == 0 and parse_age('120') == 120, '0 and 120 are valid ages'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `try:
    print("A")
    value = int("abc")
    print("B")
except ValueError:
    print("C")
finally:
    print("D")`,
        options: ["A B C D", "A C D", "A B D", "A D"],
        answer: 1,
        explain: "A prints. `int(\"abc\")` raises ValueError, so B is skipped and the except prints C. Finally always runs: D.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "When does a `finally:` block run?",
        options: ["Only when an error happens", "Only when no error happens", "Always, whether an error happened or not", "Only if inside a loop"],
        answer: 2,
        explain: "`finally` always runs. That is why it is used for cleanup, such as closing files or releasing resources.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "A function should reject negative prices. What is wrong with this code?",
        code: `def set_price(price):
    if price < 0:
        print("Price cannot be negative")
    return price`,
        options: [
          "It raises the wrong exception type",
          "It only prints a warning; it does not stop the bad value from being returned",
          "`price < 0` is not valid Python",
          "Nothing is wrong",
        ],
        answer: 1,
        explain: "Printing does not stop anything. Use `raise ValueError(\"price cannot be negative\")` so the caller cannot ignore the problem.",
      },
    ],
    remediation: {
      signs: ["Bare except everywhere", "Code after the failing line still expected to run", "Printing instead of raising"],
      analogy:
        "A try/except is a safety net under a trapeze artist. The performance (try) runs normally. If the artist falls (exception), the net (except) catches them and the show continues. `finally` is the stage crew who clear the ring afterwards, every time.",
      steps: [
        "Write the operation first and run it to see which exception type appears in the error message.",
        "Wrap only the risky line in `try:`.",
        "Add `except` with that exact exception type and print the message with `as error`.",
      ],
      explainAgain:
        "`try` holds code that may fail. `except SomeError` handles that specific failure. `else` runs when no error occurred; `finally` always runs. `raise ValueError(\"message\")` reports a bad value from your own code.",
      easier: {
        kind: "tests",
        prompt: "Write `def to_int(text):` that returns `int(text)`, or `0` if conversion fails (catch ValueError).",
        requirements: ["Use try/except ValueError.", "Return 0 for invalid text."],
        starter: `def to_int(text):
    pass`,
        solution: `def to_int(text):
    try:
        return int(text)
    except ValueError:
        return 0`,
        hints: ["Try `return int(text)`; in `except ValueError:` return 0."],
        tests: [
          { name: "Valid text", code: "assert to_int('42') == 42, \"to_int('42') should be 42\"" },
          { name: "Invalid text", code: "assert to_int('nope') == 0, \"to_int('nope') should be 0\"" },
        ],
      },
    },
    recap: [
      "Wrap risky code in `try:` and handle specific exceptions with `except SomeError:`.",
      "`else` runs when no error occurred; `finally` always runs.",
      "Use `raise ValueError(\"message\")` to reject bad values with a clear reason.",
      "Never hide bugs with a bare `except:`.",
    ],
    nextUp:
      "Programs lose everything when they close. Next you will save and load data with files, CSV, and JSON, using the same error-handling habits.",
    jobContext:
      "Robust services validate at the edges and handle network and file failures gracefully. Clear error messages and narrow exception handling are expected in every code review.",
  },

  // ------------------------------------------------------------------ l5-2
  {
    id: "l5-2",
    level: 5,
    order: 2,
    title: "Files, Paths, CSV and JSON",
    tagline: "Read and write real data that outlives your program.",
    minutes: 24,
    xp: 65,
    concepts: ["file handling", "with statement", "paths", "CSV", "JSON"],
    prerequisites: ["l5-1"],
    objectives: [
      "Open files safely with `with open(...)`.",
      "Read and write text files, CSV files, and JSON files.",
      "Build file paths with pathlib.",
      "Explain why files must be closed and how JSON maps to Python types.",
    ],
    connectsFrom:
      "So far data lives in variables and disappears when the program ends. Files keep data on disk. And you already know the structures JSON maps to: dictionaries, lists, strings, numbers, booleans.",
    explain: [
      {
        heading: "Opening files safely",
        body:
          "Use `with open(\"notes.txt\", \"r\", encoding=\"utf-8\") as file:` — the **with** statement closes the file automatically when the block ends, even if an error occurs. Modes: `\"r\"` read (default), `\"w\"` write (creates or **overwrites** the file), `\"a\"` append (adds at the end), `\"x\"` create only if missing.\n\n`file.read()` returns the whole text as one string. `file.readlines()` returns a list of lines (each keeps its `\\n`). `file.write(text)` writes a string; you add `\\n` yourself for new lines. Use `rstrip()` or `.strip()` to clean newline characters while reading.\n\nAlways pass `encoding=\"utf-8\"` so text works the same on Windows and Linux.",
        analogy:
          "`with open(...)` is borrowing a library book and returning it automatically at the exit. Mode `r` reads the book; `w` replaces its pages with blank ones first; `a` adds pages at the end.",
        professional:
          "Reading configuration, processing logs, and exporting reports are daily file tasks. Forgetting to close files or using the wrong mode is a classic bug.",
      },
      {
        heading: "Paths, CSV and JSON",
        body:
          "`pathlib.Path` builds paths safely across operating systems: `folder = Path(\"data\"); file = folder / \"notes.txt\"`; `file.exists()`, `file.suffix`, `file.parent`, `folder.mkdir(exist_ok=True)`. Avoid gluing paths together with strings.\n\n**CSV** stores tables as text. The `csv` module handles quoting and commas for you: `csv.reader` iterates rows as lists; `csv.DictReader` gives dictionaries with the header as keys; `csv.writer` and `csv.DictWriter` write rows.\n\n**JSON** is the standard exchange format for APIs. `json.dump(data, file)` writes a Python object to a file; `json.load(file)` reads it back. For strings use `json.dumps` and `json.loads`. Python dicts become JSON objects, lists become arrays, strings and numbers stay, `True` becomes `true`.",
        analogy:
          "A CSV file is a spreadsheet saved as text: rows and columns. A JSON file is a written form of Python dictionaries and lists, like the same data in a different language's grammar.",
        professional:
          "Config files are JSON or YAML, data exports are CSV, and API responses are JSON. These are the three formats you will handle most in any Python job.",
      },
    ],
    examples: [
      {
        title: "Write, read, and parse JSON",
        goal: "Store a dictionary on disk and load it back.",
        code: `import json
from pathlib import Path

path = Path("profile.json")
data = {"name": "Ada", "skills": ["python", "git"], "active": True}

with open(path, "w", encoding="utf-8") as file:
    json.dump(data, file, indent=2)

with open(path, "r", encoding="utf-8") as file:
    loaded = json.load(file)

print(loaded["name"])
print(loaded["skills"][1])
print(type(loaded["active"]).__name__)
print(path.exists(), path.suffix)`,
        walkthrough: [
          { lines: "1-2", note: "Import the json module and Path from pathlib." },
          { lines: "4", note: "`Path(\"profile.json\")` represents the file in the current folder." },
          { lines: "5", note: "A normal Python dictionary with a list and a bool." },
          { lines: "7-8", note: "Open in write mode (overwrites) and dump the data as indented JSON. `with` closes the file at the end of the block." },
          { lines: "10-11", note: "Open in read mode and `json.load` rebuilds the Python dictionary." },
          { lines: "13-16", note: "Use the loaded data exactly like the original dictionary. `path.suffix` gives `.json`." },
        ],
        output: `Ada
git
bool
True .json`,
        mistakes: [
          "Using `\"w\"` when you meant `\"a\"`: the existing content is deleted first.",
          "Calling `json.dump(data)` without a file object, or `json.dumps` and then writing it without a file. `dump` writes to a file; `dumps` returns a string.",
          "Forgetting `encoding=\"utf-8\"`: non-English characters can break on some systems.",
        ],
        improve: "For JSON files that people edit, pass `indent=2` and `ensure_ascii=False` so the file stays readable and keeps original characters.",
        tryIt: "Change `data[\"name\"]` to a name with an accent, write again, and confirm the loaded file keeps it.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a function `write_lines(path, lines)` that writes each string in the list `lines` to the file at `path`, one line per item. Use `open(path, \"w\", encoding=\"utf-8\")` and add `\\n` after every line. Also import what you need at the top.",
      requirements: ["Use a `with open(...)` block in write mode.", "Write every item followed by a newline.", "Works for an empty list (creates an empty file)."],
      starter: `def write_lines(path, lines):
    pass`,
      solution: `def write_lines(path, lines):
    with open(path, "w", encoding="utf-8") as file:
        for line in lines:
            file.write(line + "\\n")`,
      hints: [
        "Open the file with `with open(path, \"w\", encoding=\"utf-8\") as file:`.",
        "Loop over `lines` and call `file.write(line + \"\\n\")` for each.",
      ],
      tests: [
        { name: "Writes two lines", code: "import tempfile, os\npath = os.path.join(tempfile.mkdtemp(), 'lines.txt')\nwrite_lines(path, ['alpha', 'beta'])\nwith open(path, encoding='utf-8') as f:\n    content = f.read()\nassert content.splitlines() == ['alpha', 'beta'], 'file should contain alpha then beta on separate lines'" },
        { name: "Creates an empty file for empty list", code: "import tempfile, os\npath = os.path.join(tempfile.mkdtemp(), 'empty.txt')\nwrite_lines(path, [])\nwith open(path, encoding='utf-8') as f:\n    assert f.read() == '', 'empty list should create an empty file'" },
        { name: "Hidden check: special characters", hidden: true, code: "import tempfile, os\npath = os.path.join(tempfile.mkdtemp(), 'uni.txt')\nwrite_lines(path, ['café', 'naïve'])\nwith open(path, encoding='utf-8') as f:\n    assert f.read().splitlines() == ['café', 'naïve'], 'utf-8 characters should round-trip'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write two functions using the `json` module:[br]- `save_json(path, data)` writes `data` to the file as JSON (UTF-8).[br]- `load_json(path)` reads the JSON file and returns the Python object.",
      requirements: ["Import json at the top.", "Use `json.dump` / `json.load` with files opened via `with open(...)`.", "Keep non-ASCII characters readable using `ensure_ascii=False` in `save_json`."],
      starter: `import json

def save_json(path, data):
    pass

def load_json(path):
    pass`,
      solution: `import json

def save_json(path, data):
    with open(path, "w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False)

def load_json(path):
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)`,
      hints: [
        "In `save_json`: `with open(path, \"w\", encoding=\"utf-8\") as file: json.dump(data, file, ensure_ascii=False)`.",
        "In `load_json`: open in read mode and `return json.load(file)`.",
      ],
      tests: [
        { name: "Round-trips a dictionary", code: "import tempfile, os\npath = os.path.join(tempfile.mkdtemp(), 'data.json')\ndata = {'name': 'Ada', 'scores': [90, 85], 'active': True}\nsave_json(path, data)\nassert load_json(path) == data, 'loaded data should equal the saved data'" },
        { name: "Writes valid JSON text", code: "import tempfile, os, json\npath = os.path.join(tempfile.mkdtemp(), 'check.json')\nsave_json(path, {'a': [1, 2]})\nwith open(path, encoding='utf-8') as f:\n    assert json.loads(f.read()) == {'a': [1, 2]}, 'file should contain valid JSON'" },
        { name: "Hidden check: keeps unicode readable", hidden: true, code: "import tempfile, os\npath = os.path.join(tempfile.mkdtemp(), 'uni.json')\nsave_json(path, {'city': 'München'})\nwith open(path, encoding='utf-8') as f:\n    raw = f.read()\nassert 'München' in raw, 'ensure_ascii=False should keep unicode characters readable'\nassert load_json(path) == {'city': 'München'}, 'round-trip failed'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What does opening a file with mode `\"w\"` do when the file already exists?",
        options: ["Adds new text at the end", "Raises an error", "Erases the existing content first", "Opens it read-only"],
        answer: 2,
        explain: "`\"w\"` truncates the file. Use `\"a\"` to append, or `\"x\"` to fail instead of overwriting.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which pair correctly maps JSON to Python?",
        options: [
          "JSON object → Python list, JSON array → Python dict",
          "JSON object → Python dict, JSON array → Python list",
          "JSON string → Python dict, JSON object → Python string",
          "JSON and Python are identical",
        ],
        answer: 1,
        explain: "JSON objects become Python dictionaries and JSON arrays become Python lists. JSON `true` becomes `True`.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this print?",
        code: `import json
text = '{"name": "Ada", "scores": [90, 85]}'
data = json.loads(text)
print(data["scores"][0] + data["scores"][1])`,
        options: ["9085", "175", "170", "An error"],
        answer: 1,
        explain: "`json.loads` turns the text into a dictionary with a list of numbers. 90 + 85 = 175.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which module reads and writes CSV files in Python's standard library? (Name only.)",
        accepted: ["csv"],
        explain: "The `csv` module provides `reader`, `writer`, `DictReader`, and `DictWriter`.",
      },
    ],
    remediation: {
      signs: ["Used read() after readlines()", "Forgot newline in write()", "JSONDecodeError", "Path string concatenation"],
      analogy:
        "A file is a whiteboard in a locked room. `with open(...)` borrows the key and returns it automatically. Mode `w` wipes the whiteboard first; `a` writes at the end; `r` only lets you look. You must remember to add your own line breaks when writing.",
      steps: [
        "Write one line to `test.txt` with `with open(\"test.txt\", \"w\")` and a `write(\"hello\\n\")`.",
        "Read it back with mode `\"r\"` and `print(file.read())`.",
        "Then wrap the same text with `json.dump({\"msg\": \"hello\"}, file)` and load it.",
      ],
      explainAgain:
        "`with open(path, mode, encoding=\"utf-8\") as f:` opens a file and closes it automatically. `f.read()` gets all text; `f.write(s)` writes text (add `\\n` yourself); `f.readlines()` gives lines. `json.dump`/`json.load` work on file objects; `json.dumps`/`json.loads` work on strings.",
      easier: {
        kind: "tests",
        prompt: "Write `def read_text(path):` that opens the file in read mode (UTF-8) and returns its full text.",
        requirements: ["Use `with open(...)`."],
        starter: `def read_text(path):
    pass`,
        solution: `def read_text(path):
    with open(path, "r", encoding="utf-8") as file:
        return file.read()`,
        hints: ["Open with `with open(path, \"r\", encoding=\"utf-8\") as file:` and return `file.read()`."],
        tests: [
          { name: "Reads file text", code: "import tempfile, os\npath = os.path.join(tempfile.mkdtemp(), 't.txt')\nwith open(path, 'w', encoding='utf-8') as f:\n    f.write('hello')\nassert read_text(path) == 'hello', 'read_text should return the file content'" },
        ],
      },
    },
    recap: [
      "Use `with open(path, mode, encoding=\"utf-8\") as f:`; modes: `r` read, `w` overwrite, `a` append.",
      "`read()` returns all text; `write()` needs explicit `\\n` for new lines.",
      "`pathlib.Path` builds portable paths; `csv` reads and writes tables; `json` converts dicts and lists.",
    ],
    nextUp:
      "You can now persist data. As programs grow, related data and actions belong together. Next you will model real things with classes and objects.",
    jobContext:
      "Config loading, exporting reports, importing CSVs, and reading API payloads are core backend tasks. Safe file handling with `with` prevents corrupted data and leaked file handles.",
  },

  // ------------------------------------------------------------------ l5-3
  {
    id: "l5-3",
    level: 5,
    order: 3,
    title: "Classes and Objects",
    tagline: "Bundle data and behaviour into your own types.",
    minutes: 24,
    xp: 65,
    concepts: ["classes", "objects", "attributes", "methods", "constructors"],
    prerequisites: ["l5-2"],
    objectives: [
      "Define a class with `__init__` and attributes.",
      "Create objects (instances) and call their methods.",
      "Use `self` to access an object's data.",
      "Model a small problem with two classes.",
    ],
    connectsFrom:
      "Dictionaries hold related data, and functions hold related actions. A class combines both: an object holds its own data (attributes) and its own actions (methods). A bank account is a natural example: it has an owner and a balance, and it can deposit and withdraw.",
    explain: [
      {
        heading: "Class as a blueprint, object as a thing",
        body:
          "A **class** is a blueprint for objects. `class BankAccount:` defines a new type. Inside it, `__init__` is the **constructor**: it runs when you create an object and sets its initial attributes. The first parameter, `self`, refers to the object being created.\n\nCreating an object calls the class like a function: `account = BankAccount(\"Ada\", 100)`. Each object has its own attributes: `account.owner` and `account.balance`. Another `BankAccount` object has separate values.\n\nMethods are functions defined inside the class. They receive `self` automatically, so `account.deposit(50)` passes the object as `self` and 50 as `amount`.",
        analogy:
          "A class is a cookie cutter; objects are the cookies. Each cookie has its own icing (attribute values). The cutter itself is not a cookie, and decorating one cookie does not change the others.",
        professional:
          "Objects model users, orders, connections, and documents. A class keeps the rules about its data in one place, so every part of the application follows the same rules.",
      },
      {
        heading: "Designing good classes",
        body:
          "A good class has one clear responsibility and protects its own data. Instead of changing `balance` from outside, call `deposit` or `withdraw` so the rules (positive amounts, no overdraft) always apply. Use `self.attribute` inside methods to read or update the object's data.\n\nPrint an object directly and you get something like `<__main__.BankAccount object at 0x...>`. Define `__str__` to control how the object prints: `def __str__(self): return f\"{self.owner}: {self.balance}\"`. Many methods that start and end with double underscores (\"dunder\") let objects work with Python syntax — `__str__` for printing, `__repr__` for debugging, `__len__` for `len()`.",
        professional:
          "Good classes reduce bugs because the rules about data are enforced in one place. In interviews, modelling a parking lot, bank account, or shopping cart with 2–3 small classes shows real design ability.",
      },
    ],
    examples: [
      {
        title: "A BankAccount class",
        goal: "Create objects with attributes and call methods that change them.",
        code: `class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        return self.balance

    def __str__(self):
        return f"{self.owner}: {self.balance}"

account = BankAccount("Ada", 100)
other = BankAccount("Grace")
print(account.deposit(50))
print(account.withdraw(30))
print(account)
print(other)`,
        walkthrough: [
          { lines: "1", note: "`class BankAccount:` defines a new type. The name uses CamelCase by convention." },
          { lines: "2-4", note: "`__init__` stores `owner` and `balance` on `self` — the new object. `balance=0` is a default." },
          { lines: "6-10", note: "`deposit` validates the amount, updates `self.balance`, and returns the new balance." },
          { lines: "12-16", note: "`withdraw` prevents overdrafts by raising ValueError." },
          { lines: "18-19", note: "`__str__` decides what `print(account)` shows." },
          { lines: "21-22", note: "Two separate objects, each with its own attributes. `other` uses the default balance 0." },
          { lines: "23-26", note: "Method calls read like actions on the object. `account` shows the updated balance; `other` is unchanged." },
        ],
        output: `150
120
Ada: 120
Grace: 0`,
        mistakes: [
          "Forgetting `self` as the first parameter of a method: Python passes the object automatically, so the call fails with a TypeError.",
          "Writing `balance = 0` instead of `self.balance = balance` in `__init__`: the value is lost when the constructor ends.",
          "Accessing a class attribute without creating an object: `BankAccount.owner` does not exist — attributes live on objects.",
        ],
        improve: "Keep validation inside methods so every caller follows the rules. This class also could define `__repr__` for debugging output.",
        tryIt: "Create a third account with your name, deposit 25, and withdraw 10. Then try withdrawing more than the balance and catch the ValueError.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a class `Rectangle` with a constructor `__init__(self, width, height)` and two methods: `area()` returning width × height, and `perimeter()` returning 2 × (width + height).",
      requirements: ["Store `width` and `height` as attributes.", "`area()` and `perimeter()` return numbers.", "Do not use print."],
      starter: `class Rectangle:
    def __init__(self, width, height):
        pass

    def area(self):
        pass

    def perimeter(self):
        pass`,
      solution: `class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)`,
      hints: [
        "In `__init__`: `self.width = width` and `self.height = height`.",
        "`area` returns `self.width * self.height`.",
        "`perimeter` returns `2 * (self.width + self.height)`.",
      ],
      tests: [
        { name: "3 by 4 rectangle", code: "r = Rectangle(3, 4)\nassert r.area() == 12, 'area should be 12'\nassert r.perimeter() == 14, 'perimeter should be 14'" },
        { name: "Attributes stored", code: "r = Rectangle(5, 2)\nassert r.width == 5 and r.height == 2, 'store width and height as attributes'" },
        { name: "Hidden check: objects are separate", hidden: true, code: "a = Rectangle(1, 2)\nb = Rectangle(10, 10)\nassert a.area() == 2 and b.area() == 100, 'each object should have its own attributes'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write a class `TodoItem` with a constructor `__init__(self, title)` that sets `title` and `done = False`. Add two methods:[br]- `complete()` sets `done` to True and returns nothing.[br]- `label()` returns `\"[x] title\"` when done, and `\"[ ] title\"` when not done.",
      requirements: ["Store `title` and `done` as attributes.", "`complete()` changes `done` to True.", "`label()` uses an if/else to pick the box."],
      starter: `class TodoItem:
    def __init__(self, title):
        pass

    def complete(self):
        pass

    def label(self):
        pass`,
      solution: `class TodoItem:
    def __init__(self, title):
        self.title = title
        self.done = False

    def complete(self):
        self.done = True

    def label(self):
        if self.done:
            return f"[x] {self.title}"
        return f"[ ] {self.title}"`,
      hints: [
        "`self.title = title` and `self.done = False` in the constructor.",
        "`complete` is just `self.done = True`.",
        "In `label`, return `f\"[x] {self.title}\"` if `self.done` else `f\"[ ] {self.title}\"`.",
      ],
      tests: [
        { name: "New item is not done", code: "item = TodoItem('Learn classes')\nassert item.done is False, 'a new item starts with done = False'\nassert item.label() == '[ ] Learn classes', 'new items show an empty box'" },
        { name: "Completing an item", code: "item = TodoItem('Write tests')\nitem.complete()\nassert item.done is True, 'complete() should set done to True'\nassert item.label() == '[x] Write tests', 'completed items show an x'" },
        { name: "Hidden check: separate items", hidden: true, code: "a = TodoItem('A')\nb = TodoItem('B')\na.complete()\nassert b.label() == '[ ] B', 'completing one item must not affect another'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this print?",
        code: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Point(2, 5)
print(p.x + p.y)`,
        options: ["2 5", "7", "25", "An error"],
        answer: 1,
        explain: "`p.x` is 2 and `p.y` is 5. Their sum is 7.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What is `self` in a method?",
        options: [
          "A keyword that must be replaced by the class name",
          "The object the method is called on",
          "A copy of the class blueprint",
          "The first argument the user passes manually",
        ],
        answer: 1,
        explain: "`self` is the instance. Python passes it automatically when you call `object.method(...)`.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this print?",
        code: `class Counter:
    def __init__(self):
        self.count = 0
    def add(self):
        self.count += 1

a = Counter()
b = Counter()
a.add()
a.add()
b.add()
print(a.count, b.count)`,
        options: ["3 3", "2 1", "2 2", "1 2"],
        answer: 1,
        explain: "Each object has its own attributes. `a` was incremented twice (2), `b` once (1).",
      },
    ],
    remediation: {
      signs: ["Forgot self", "Assigned local variables in __init__", "Shared attribute between objects"],
      analogy:
        "A class is a form to fill in; each object is one filled form. `self` means \"this particular form\". `__init__` is the first step: fill in the name and starting values. Methods are instructions written on the form that read and update this form only.",
      steps: [
        "Write a class with only `__init__`, store one value with `self.value = value`.",
        "Create two objects and print their attributes to prove they are separate.",
        "Add one method that changes the attribute and call it on one object.",
      ],
      explainAgain:
        "`class Name:` defines a blueprint. `__init__(self, ...)` sets attributes on a new object. Methods take `self` first and read or update `self.attribute`. Objects are independent instances with their own data.",
      easier: {
        kind: "tests",
        prompt: "Write a class `Dog` with `__init__(self, name)` storing `name`, and a method `speak()` returning `f\"{self.name} says woof\"`.",
        requirements: ["Store name on self.", "Return the string from speak()."],
        starter: `class Dog:
    def __init__(self, name):
        pass

    def speak(self):
        pass`,
        solution: `class Dog:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} says woof"`,
        hints: ["`self.name = name`; in speak return `f\"{self.name} says woof\"`."],
        tests: [
          { name: "Dog speaks", code: "d = Dog('Rex')\nassert d.speak() == 'Rex says woof', 'speak() should return the sentence'" },
          { name: "Hidden check: different dog", hidden: true, code: "assert Dog('Bo').speak() == 'Bo says woof', 'each dog should use its own name'" },
        ],
      },
    },
    recap: [
      "A class is a blueprint; an object is an instance with its own attributes.",
      "`__init__` runs on creation and sets attributes on `self`.",
      "Methods are functions in the class that take `self` and can change the object's state.",
      "`__str__` controls how an object prints.",
    ],
    nextUp:
      "You can model one kind of object. Next you will reuse and extend classes with inheritance, hide internal data (encapsulation), and treat different objects through one interface (polymorphism).",
    jobContext:
      "Classes model domains in every larger codebase: User, Order, Invoice, Connection. Interviewers often ask you to design two or three classes and their methods on a whiteboard.",
  },

  // ------------------------------------------------------------------ l5-4
  {
    id: "l5-4",
    level: 5,
    order: 4,
    title: "Inheritance, Encapsulation and Polymorphism",
    tagline: "Reuse classes, protect internal data, and program to a common interface.",
    minutes: 24,
    xp: 65,
    concepts: ["inheritance", "super()", "encapsulation", "properties", "polymorphism"],
    prerequisites: ["l5-3"],
    objectives: [
      "Extend a class with inheritance and call super().__init__().",
      "Override a method to change behaviour for a subclass.",
      "Protect internal data with a leading underscore and a property.",
      "Use one interface for different object types (polymorphism).",
    ],
    connectsFrom:
      "Your BankAccount class already bundles data and methods. Now imagine a savings account that works like a bank account but also earns interest. Instead of copying the whole class, you extend it with inheritance.",
    explain: [
      {
        heading: "Inheritance: build on an existing class",
        body:
          "**Inheritance** creates a new class from an existing one: `class SavingsAccount(BankAccount):`. The child class gets all attributes and methods of the parent. It can add new methods and **override** existing ones by defining a method with the same name.\n\nCall `super().__init__(...)` in the child constructor to run the parent's setup, then add the child's own attributes. Inheritance expresses an **is-a** relationship: a savings account *is a* bank account. If the relationship is not is-a (a car has an engine), use composition: store the other object as an attribute.",
        analogy:
          "Inheritance is a recipe that says \"start from the pancake recipe, then add blueberries\". You reuse every step and change only what is different. Calling super().__init__ is reading the original recipe before your changes.",
        professional:
          "Frameworks are built on inheritance: a FastAPI route class or a custom exception extends a base class. It is also a favourite interview topic — be ready to explain why you chose inheritance or composition.",
      },
      {
        heading: "Encapsulation and polymorphism",
        body:
          "**Encapsulation** means hiding internal details and exposing a controlled interface. In Python, a leading underscore (`self._balance`) marks an attribute as internal: \"do not touch from outside\". To expose it safely, use a **property**: `@property def balance(self): return self._balance`. Reading `account.balance` works; assigning to it raises AttributeError unless you add a setter, so the rules stay enforced.\n\n**Polymorphism** means different classes respond to the same method call in their own way. If `Account`, `SavingsAccount`, and `CheckingAccount` all have `describe()`, a loop can call `account.describe()` on any of them without checking the type. You program against the common interface, not the specific class.",
        professional:
          "Properties keep invariants intact while giving callers a clean `account.balance` syntax. Polymorphism keeps code open for new types without a chain of `if isinstance(...)` checks.",
      },
    ],
    examples: [
      {
        title: "A subclass, a property, and polymorphism",
        goal: "Extend Account, protect the balance, and treat both objects the same way.",
        code: `class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        self._balance += amount

    def describe(self):
        return f"{type(self).__name__} for {self.owner}"

class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.02):
        super().__init__(owner, balance)
        self.rate = rate

    def add_interest(self):
        self._balance += self._balance * self.rate

    def describe(self):
        return super().describe() + f" at {self.rate:.0%}"

accounts = [Account("Ada", 100), SavingsAccount("Grace", 200, 0.05)]
for account in accounts:
    account.deposit(10)
    print(account.describe(), account.balance)

savings = SavingsAccount("Linus", 100, 0.1)
savings.add_interest()
print(savings.balance)`,
        walkthrough: [
          { lines: "1-13", note: "`Account` stores the balance in `_balance` and exposes it read-only through the `balance` property. `deposit` updates the internal value." },
          { lines: "15-17", note: "`SavingsAccount` inherits from `Account`. `super().__init__` sets `owner` and `_balance` using the parent code, then adds `rate`." },
          { lines: "19-20", note: "`add_interest` is new behaviour available only on savings accounts." },
          { lines: "22-23", note: "`describe` is **overridden**: it reuses the parent text through `super().describe()` and appends the rate." },
          { lines: "25-28", note: "Both objects are stored in one list. The loop calls `deposit` and `describe` on each without checking its type — that is polymorphism." },
          { lines: "30-32", note: "The savings account earns 10% interest on 100, giving 110.0." },
        ],
        output: `Account for Ada 110
SavingsAccount for Grace at 5% 210
110.0`,
        mistakes: [
          "Forgetting `super().__init__(...)`: the parent attributes (owner, _balance) are never created.",
          "Using `self.balance = ...` inside methods when balance is a read-only property: that raises AttributeError. Update `self._balance` internally.",
          "Inheriting only to reuse one function when there is no is-a relationship. Prefer composition.",
        ],
        improve: "The property could also validate writes with a setter. Keep validation in one place instead of spreading it across methods.",
        tryIt: "Add `account.balance = 5000` after creating `savings`. Read the AttributeError — that is encapsulation working.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a class `Employee(name, salary)` with a method `pay()` that returns the salary. Then write a subclass `Manager(name, salary, bonus)` that overrides `pay()` to return salary + bonus. Use `super().__init__` in the Manager constructor.",
      requirements: ["Store `name` and `salary` as attributes.", "`Employee.pay()` returns salary.", "`Manager.pay()` returns salary + bonus.", "Manager inherits from Employee."],
      starter: `class Employee:
    def __init__(self, name, salary):
        pass

    def pay(self):
        pass

class Manager(Employee):
    def __init__(self, name, salary, bonus):
        pass

    def pay(self):
        pass`,
      solution: `class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def pay(self):
        return self.salary

class Manager(Employee):
    def __init__(self, name, salary, bonus):
        super().__init__(name, salary)
        self.bonus = bonus

    def pay(self):
        return self.salary + self.bonus`,
      hints: [
        "Employee.__init__ stores name and salary; pay returns self.salary.",
        "Manager.__init__ calls `super().__init__(name, salary)` then sets `self.bonus = bonus`.",
        "Manager.pay returns `self.salary + self.bonus`.",
      ],
      tests: [
        { name: "Employee pay", code: "e = Employee('Ada', 3000)\nassert e.pay() == 3000, 'Employee.pay() should return the salary'" },
        { name: "Manager pay includes bonus", code: "m = Manager('Grace', 4000, 1000)\nassert m.pay() == 5000, 'Manager.pay() should return salary + bonus'" },
        { name: "Hidden check: inheritance and polymorphism", hidden: true, code: "staff = [Employee('A', 100), Manager('B', 100, 50)]\nassert sum(p.pay() for p in staff) == 250, 'both types should respond to pay()'\nassert isinstance(staff[1], Employee), 'a Manager is an Employee'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Build an encapsulated account:[br]1. Class `Account` with `__init__(self, owner, balance=0)` storing `_balance`, a read-only property `balance`, `deposit(amount)`, and `withdraw(amount)` that refuses (returns False) if amount > _balance or amount <= 0, otherwise subtracts and returns True.[br]2. Class `SavingsAccount(Account)` with `__init__(self, owner, balance=0, rate=0.1)` and `add_interest()` that increases `_balance` by `rate` (use super().__init__).[br]Direct assignment `account.balance = 1000` must fail with AttributeError.",
      requirements: ["`_balance` is internal; `balance` property only reads it.", "withdraw returns True on success and False on failure without changing the balance.", "SavingsAccount adds interest using its rate."],
      starter: `class Account:
    def __init__(self, owner, balance=0):
        pass

    @property
    def balance(self):
        pass

    def deposit(self, amount):
        pass

    def withdraw(self, amount):
        pass

class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.1):
        pass

    def add_interest(self):
        pass`,
      solution: `class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        self._balance += amount

    def withdraw(self, amount):
        if amount <= 0 or amount > self._balance:
            return False
        self._balance -= amount
        return True

class SavingsAccount(Account):
    def __init__(self, owner, balance=0, rate=0.1):
        super().__init__(owner, balance)
        self.rate = rate

    def add_interest(self):
        self._balance += self._balance * self.rate`,
      hints: [
        "Store `self._balance = balance` in Account.__init__; the property returns `self._balance`.",
        "withdraw: `if amount <= 0 or amount > self._balance: return False`, otherwise subtract and `return True`.",
        "SavingsAccount.__init__: call `super().__init__(owner, balance)` then `self.rate = rate`. add_interest: `self._balance += self._balance * self.rate`.",
      ],
      tests: [
        { name: "Balance starts correctly", code: "a = Account('Ada', 100)\nassert a.balance == 100, 'balance property should return 100'" },
        { name: "Deposit and withdraw rules", code: "a = Account('Ada', 100)\na.deposit(50)\nassert a.balance == 150, 'deposit should add to balance'\nassert a.withdraw(200) is False and a.balance == 150, 'overdraft must be refused'\nassert a.withdraw(50) is True and a.balance == 100, 'valid withdrawal should succeed'" },
        { name: "Balance is read-only", code: "a = Account('Ada', 100)\ntry:\n    a.balance = 5000\nexcept AttributeError:\n    pass\nelse:\n    raise AssertionError('assigning to balance should raise AttributeError')" },
        { name: "Hidden check: savings interest", hidden: true, code: "s = SavingsAccount('Linus', 200, 0.1)\ns.add_interest()\nassert abs(s.balance - 220.0) < 1e-9, 'interest should be added to the balance'\nassert isinstance(s, Account), 'SavingsAccount should inherit from Account'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this print?",
        code: `class Animal:\n    def speak(self):\n        return "..."\n\nclass Dog(Animal):\n    def speak(self):\n        return "woof"\n\nprint(Dog().speak())`,
        options: ["...", "woof", "Error", "Dog"],
        answer: 1,
        explain: "Dog overrides `speak`, so the dog's version runs and returns woof.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What does `super().__init__(name)` do inside a subclass constructor?",
        options: ["Creates a new parent class", "Runs the parent's constructor to set up inherited attributes", "Deletes the parent attributes", "Makes the child class abstract"],
        answer: 1,
        explain: "`super()` gives access to the parent class. Calling its `__init__` initialises inherited attributes for the current object.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Which line describes polymorphism?",
        options: [
          "Every class stores its data in a private dict",
          "A loop calls `item.describe()` on different object types, each running its own version",
          "A child class copies the parent's source code",
          "A function takes only one type of argument",
        ],
        answer: 1,
        explain: "Polymorphism is one call, many forms: different classes respond to the same method name in their own way.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "Why does Python code use a leading underscore such as `_balance`?",
        options: ["It makes the variable constant", "It marks the attribute as internal and not part of the public interface", "It hides the attribute from the class itself", "It makes the attribute faster"],
        answer: 1,
        explain: "A leading underscore is a convention signalling 'internal use only'. The class exposes safe access through methods or properties.",
      },
    ],
    remediation: {
      signs: ["Forgot super().__init__", "Tried to assign property without setter", "Copied methods between classes"],
      analogy:
        "Inheritance is a family business: the child takes over the parent's existing systems (methods) and can modernise some of them (override). Encapsulation is the cash register: customers use the buttons (public method), not the cash drawer (underscore attribute). Polymorphism is every staff member knowing the same instruction \"serve the customer\", each in their own role.",
      steps: [
        "Create a parent class with one attribute and one method; test it on its own.",
        "Add a child class that only inherits (pass) and confirm it works.",
        "Override one method in the child and call it on both objects.",
      ],
      explainAgain:
        "`class Child(Parent):` inherits every method and attribute. Call `super().__init__(...)` to reuse the parent constructor. Overriding replaces a method for the child. `_name` marks data as internal; `@property` exposes read access safely. The same method call working on different classes is polymorphism.",
      easier: {
        kind: "tests",
        prompt: "Write `class Animal` with `speak()` returning `\"...\"` and `class Cat(Animal)` overriding `speak()` to return `\"meow\"`.",
        requirements: ["Cat inherits from Animal.", "Cat.speak returns meow."],
        starter: `class Animal:\n    def speak(self):\n        return "..."\n\nclass Cat(Animal):\n    pass`,
        solution: `class Animal:\n    def speak(self):\n        return "..."\n\nclass Cat(Animal):\n    def speak(self):\n        return "meow"`,
        hints: ["Define `speak` inside Cat returning `\"meow\"`."],
        tests: [
          { name: "Cat overrides speak", code: "assert Cat().speak() == 'meow', 'Cat should say meow'" },
          { name: "Animal still works", code: "assert Animal().speak() == '...', 'Animal should keep its own speak'" },
        ],
      },
    },
    recap: [
      "Inheritance reuses a parent class; `super().__init__` runs the parent constructor.",
      "Overriding redefines a method in the child; polymorphism calls the same method on different types.",
      "Encapsulation protects internal data with `_name` and exposes a controlled interface, often with `@property`.",
    ],
    nextUp:
      "Classes are one way to build your own types. Next you will go deeper into Python's iteration protocol and write generators, decorators, and context managers — features that make professional code concise and safe.",
    jobContext:
      "Frameworks and libraries extend base classes everywhere: custom exceptions, API views, test cases. Properties and polymorphism appear in code reviews constantly.",
  },

  // ------------------------------------------------------------------ l5-5
  {
    id: "l5-5",
    level: 5,
    order: 5,
    title: "Iterators, Generators, Decorators and Context Managers",
    tagline: "Use Python's advanced protocols to write concise, safe, memory-friendly code.",
    minutes: 26,
    xp: 70,
    concepts: ["iterators", "generators", "yield", "decorators", "context managers"],
    prerequisites: ["l5-4"],
    objectives: [
      "Explain what a generator does and when it saves memory.",
      "Write a generator function with `yield`.",
      "Write and apply a decorator.",
      "Explain the context manager protocol and use `with` with your own manager.",
    ],
    connectsFrom:
      "You already use iteration every time you write a for loop, and you use a context manager every time you write `with open(...)`. This lesson opens the lid on both mechanisms and adds decorators, which wrap functions in reusable behaviour.",
    explain: [
      {
        heading: "Generators: produce values lazily",
        body:
          "Any object you can loop over is **iterable**. A for loop calls `iter()` to get an **iterator** and then `next()` repeatedly until it receives `StopIteration`.\n\nA **generator** is a function that uses `yield` instead of `return`. Each time `yield` runs, the function pauses and hands out one value; the next `next()` resumes where it stopped. Generators produce values **on demand**, so they can stream millions of items while using a constant amount of memory. Generator expressions look like list comprehensions with round brackets: `sum(n * n for n in range(1000000))`.",
        analogy:
          "A list is a truck delivering a whole warehouse at once. A generator is a conveyor belt delivering one item each time you press the button — you never need space for the whole warehouse.",
        professional:
          "Reading a 10 GB log file line by line, paginating API results, and building data pipelines all rely on generators to keep memory usage low.",
      },
      {
        heading: "Decorators: wrap a function without editing it",
        body:
          "A **decorator** is a function that takes another function, returns a new function (the wrapper) that adds behaviour, and optionally calls the original. Apply it with `@decorator_name` above the function definition.\n\nThe wrapper uses `*args, **kwargs` so it works with any signature. A typical decorator logs calls, times execution, checks permissions, or retries failures. Use `functools.wraps(original)` inside the wrapper to keep the original function's name and docstring. Decorators are the reason many frameworks can add behaviour to your functions with one line.",
        professional:
          "Flask and FastAPI routes (`@app.get(...)`), pytest fixtures, login requirements, and caching (`@lru_cache`) are decorators. Understanding them lets you read modern Python frameworks.",
      },
      {
        heading: "Context managers: guaranteed setup and cleanup",
        body:
          "A **context manager** is an object that sets something up in `__enter__` and cleans up in `__exit__`, and works with the `with` statement. `open()` is a context manager that closes the file. You can write your own with a class defining `__enter__` and `__exit__`, or simply with `contextlib.contextmanager`: decorate a generator that `yield`s once before the cleanup code.\n\nUse context managers for files, database connections, locks, timers, and temporary configuration. `__exit__` runs even when an error occurs inside the with block.",
        professional:
          "Database transactions and connections must be released even when a request fails. Context managers guarantee that cleanup happens.",
      },
    ],
    examples: [
      {
        title: "A generator, a decorator, and a context manager",
        goal: "See each protocol in a small, runnable program.",
        code: `from contextlib import contextmanager
from functools import wraps

def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))

def shout(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

@shout
def greet(name):
    """Return a friendly greeting."""
    return f"hello, {name}"

print(greet("Ada"))
print(greet.__name__)

@contextmanager
def section(title):
    print(f"--- {title} ---")
    yield
    print("--- end ---")

with section("Report"):
    print("Data")`,
        walkthrough: [
          { lines: "4-7", note: "`countdown` contains `yield`, so it is a generator. Calling it returns a generator object; values appear only when iterated." },
          { lines: "9", note: "`list(...)` consumes the generator: 3, 2, 1." },
          { lines: "11-16", note: "`shout` is a decorator. It defines `wrapper`, which calls the original and uppercases the result. `wraps` copies the name and docstring." },
          { lines: "18-21", note: "`@shout` replaces `greet` with `wrapper`. Calling `greet('Ada')` runs the wrapper, then the original, then upper() → HELLO, ADA." },
          { lines: "23-24", note: "`greet.__name__` is still `greet` because of `wraps`." },
          { lines: "26-31", note: "`@contextmanager` turns a generator into a context manager. Code before `yield` runs on entry; code after it runs on exit." },
          { lines: "33-34", note: "The `with` block prints Data between the header and footer, even if an error occurred inside." },
        ],
        output: `[3, 2, 1]
HELLO, ADA
greet
--- Report ---
Data
--- end ---`,
        mistakes: [
          "Using `return` in a generator instead of `yield`: the caller gets a plain function result, not an iterator.",
          "Forgetting to call the original function inside a decorator wrapper.",
          "Omitting `*args, **kwargs` in a wrapper, which breaks decorated functions that take arguments.",
        ],
        improve: "For real timing or logging decorators, use `time.perf_counter()` and the `logging` module (Level 9) instead of print statements.",
        tryIt: "Change `with section(\"Report\")` to include `raise ValueError(\"boom\")` and watch the footer still print before the error appears.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a generator function `evens_up_to(n)` that yields the even numbers from 0 up to and including n. Do not build a list inside it — use `yield`.",
      requirements: ["Use a loop with `range(0, n + 1, 2)` and `yield`.", "`list(evens_up_to(6))` is `[0, 2, 4, 6]`.", "Must work for odd n too, e.g. 5 → [0, 2, 4]."],
      starter: `def evens_up_to(n):
    pass`,
      solution: `def evens_up_to(n):
    for number in range(0, n + 1, 2):
        yield number`,
      hints: [
        "Loop with `for number in range(0, n + 1, 2):`.",
        "Inside the loop, write `yield number` instead of returning it.",
      ],
      tests: [
        { name: "Even numbers up to 6", code: "assert list(evens_up_to(6)) == [0, 2, 4, 6], 'expected [0, 2, 4, 6]'" },
        { name: "Is a real generator", code: "gen = evens_up_to(4)\nassert hasattr(gen, '__next__'), 'the function should return a generator'\nassert next(gen) == 0 and next(gen) == 2, 'generator should yield lazily'" },
        { name: "Hidden check: odd limit", hidden: true, code: "assert list(evens_up_to(5)) == [0, 2, 4], 'odd limits should stop at the last even number'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write a decorator `double_result` that multiplies the return value of the function it decorates by 2. It must work for functions with any arguments. Use `functools.wraps`.",
      requirements: ["Define `double_result(func)` returning a wrapper.", "The wrapper calls `func(*args, **kwargs)` and returns the result multiplied by 2.", "Preserve the original function's metadata with `wraps`."],
      starter: `from functools import wraps

def double_result(func):
    pass`,
      solution: `from functools import wraps

def double_result(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs) * 2
    return wrapper`,
      hints: [
        "Inside `double_result`, define `def wrapper(*args, **kwargs):` and return it at the end.",
        "In the wrapper, return `func(*args, **kwargs) * 2`.",
        "Decorate the wrapper with `@wraps(func)` so the name is kept.",
      ],
      tests: [
        { name: "Doubles results with two arguments", code: "@double_result\ndef add(a, b):\n    return a + b\nassert add(2, 3) == 10, 'double_result should double 5 to 10'" },
        { name: "Works with keywords and one argument", code: "@double_result\ndef negate(n):\n    return -n\nassert negate(n=4) == -8, 'wrapper must pass keyword arguments through'" },
        { name: "Hidden check: metadata preserved", hidden: true, code: "@double_result\ndef hello():\n    'doc'\n    return 'hi'\nassert hello.__name__ == 'hello', 'functools.wraps should keep the function name'\nassert hello() == 'hihi', 'the result should be doubled'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this print?",
        code: `def nums():
    yield 1
    yield 2

for n in nums():
    print(n)`, 
        options: ["1 then 2 on separate lines", "[1, 2]", "1 2 on one line", "An error: yield only works in classes"],
        answer: 0,
        explain: "The generator yields 1, pauses, then yields 2. The for loop prints each value on its own line.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What is the main advantage of a generator over a list?",
        options: ["Generators are always faster", "Generators can be indexed", "Generators produce values on demand and use less memory", "Generators store all values in memory"],
        answer: 2,
        explain: "Generators compute one value at a time, so they can stream huge datasets without keeping everything in memory. They cannot be indexed.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What does a decorator do?",
        options: ["Changes the source code formatting", "Wraps a function with extra behaviour and returns the wrapper", "Deletes a function after one call", "Converts a function into a class"],
        answer: 1,
        explain: "A decorator takes a function, returns a new function that adds behaviour, and the `@name` syntax applies it at definition time.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which statement guarantees a file is closed after use? (One word.)",
        accepted: ["with"],
        explain: "The `with` statement uses a context manager, which releases resources even if an error occurs.",
      },
    ],
    remediation: {
      signs: ["Returned instead of yielding", "Wrapper forgot args", "Confused @decorator with calling it"],
      analogy:
        "A generator is a vending machine that makes each snack on demand. A decorator is a gift wrapper: the present inside stays the same, but you add a bow, a card, or tracking — without changing the gift factory. A context manager is an automatic door: it opens for you and closes behind you every time.",
      steps: [
        "Write a generator with one yield and consume it with `list()`.",
        "Write a decorator that only prints before and after calling the function, then add `*args, **kwargs`.",
        "Write a `with` block using a contextmanager generator and place one print before and one after `yield`.",
      ],
      explainAgain:
        "`yield` makes a generator function that produces values lazily and saves memory. A decorator is a function that wraps another function to add behaviour, applied with `@name`. A context manager works with `with` and defines setup (`__enter__` or code before `yield`) and guaranteed cleanup (`__exit__` or code after `yield`).",
      easier: {
        kind: "tests",
        prompt: "Write a generator `triple_yield()` that yields 1, 3, 9 in that order.",
        requirements: ["Use three `yield` statements."],
        starter: `def triple_yield():
    pass`,
        solution: `def triple_yield():
    yield 1
    yield 3
    yield 9`,
        hints: ["Write `yield 1`, `yield 3`, `yield 9` on separate lines."],
        tests: [{ name: "Yields 1, 3, 9", code: "assert list(triple_yield()) == [1, 3, 9], 'expected [1, 3, 9]'" }],
      },
    },
    recap: [
      "Generators use `yield` to produce values on demand and use constant memory.",
      "Decorators wrap functions to add behaviour; use `@wraps` and `*args, **kwargs`.",
      "Context managers run setup and guaranteed cleanup around a `with` block.",
    ],
    nextUp:
      "You now know the core language deeply. To work on a real team, you also need the professional toolchain: Git, GitHub, virtual environments, linting, and documentation. That is Level 6.",
    jobContext:
      "Streaming large files, decorating routes and permissions, and managing database connections with context managers are everyday professional Python patterns.",
  },
];
