import type { SideQuest } from "./types";

export const SIDE_QUESTS: SideQuest[] = [
  {
    id: "sq-debug-types",
    title: "Bug: The Wrong Total",
    tagline: "A checkout script prints nonsense. Find the two type bugs.",
    kind: "debug",
    difficulty: 1,
    xp: 25,
    relatedLesson: "l1-4",
    needsReview: "Type conversion: input() returns text, and numbers must be converted.",
    challenge: {
      kind: "io",
      prompt:
        "This script should read a quantity (integer) and multiply it by a price of 4.50, printing `Total: 13.50` for input 3. It crashes instead. Fix it.",
      requirements: ["Convert quantity to int and price to float.", "Print Total with two decimals."],
      starter: `quantity = input()
price = "4.50"
total = price * quantity
print(f"Total: {total:.2f}")`,
      solution: `quantity = int(input())
price = 4.50
total = price * quantity
print(f"Total: {total:.2f}")`,
      hints: ["`input()` returns a string. Multiply needs numbers.", "Make price a float without quotes: `price = 4.50`."],
      tests: [
        { name: "Quantity 3 → 13.50", input: "3", expectedOutput: "Total: 13.50" },
        { name: "Hidden check: quantity 10", hidden: true, input: "10", expectedOutput: "Total: 45.00" },
      ],
    },
  },
  {
    id: "sq-debug-range",
    title: "Bug: The Short Sum",
    tagline: "The loop stops one step early.",
    kind: "debug",
    difficulty: 1,
    xp: 25,
    relatedLesson: "l2-4",
    needsReview: "range(start, stop) excludes the stop value.",
    challenge: {
      kind: "io",
      prompt: "This program should print `Sum: 55` (the sum of 1 to 10) but prints `Sum: 45`. Find and fix the off-by-one bug.",
      requirements: ["Keep the loop.", "Output must be `Sum: 55`."],
      starter: `total = 0
for number in range(1, 10):
    total += number
print("Sum:", total)`,
      solution: `total = 0
for number in range(1, 11):
    total += number
print("Sum:", total)`,
      hints: ["Print the values of `number` inside the loop to see which ones run.", "10 never arrives because the stop value is excluded. Use `range(1, 11)`."],
      tests: [
        { name: "Prints Sum: 55", input: "", expectedOutput: "Sum: 55" },
      ],
    },
  },
  {
    id: "sq-debug-dict",
    title: "Bug: The Letter Counter",
    tagline: "A frequency counter crashes on the first letter.",
    kind: "debug",
    difficulty: 2,
    xp: 30,
    relatedLesson: "l3-3",
    needsReview: "Dictionary keys that do not exist yet: use get(key, 0) for counting.",
    challenge: {
      kind: "io",
      prompt:
        "This program counts letters in `\"banana\"` and should print:\na: 3\nb: 1\nn: 2\nIt currently raises KeyError. Fix it so it prints the letters in alphabetical order with their counts.",
      requirements: ["Use `counts.get(letter, 0) + 1` (or setdefault).", "Print `letter: count` sorted by letter."],
      starter: `word = "banana"
counts = {}
for letter in word:
    counts[letter] += 1
for letter in sorted(counts):
    print(f"{letter}: {counts[letter]}")`,
      solution: `word = "banana"
counts = {}
for letter in word:
    counts[letter] = counts.get(letter, 0) + 1
for letter in sorted(counts):
    print(f"{letter}: {counts[letter]}")`,
      hints: ["`counts[letter] += 1` needs the key to exist already.", "`counts[letter] = counts.get(letter, 0) + 1` starts new keys at 0."],
      tests: [
        { name: "Prints sorted counts", input: "", expectedOutput: "a: 3\nb: 1\nn: 2" },
      ],
    },
  },
  {
    id: "sq-debug-return",
    title: "Bug: Missing Return",
    tagline: "A discount function prints but gives nothing back.",
    kind: "debug",
    difficulty: 2,
    xp: 30,
    relatedLesson: "l4-1",
    needsReview: "return sends a value back; print only displays it.",
    challenge: {
      kind: "tests",
      prompt: "`discounted(price, percent)` should return the price after the discount, but callers receive None. Fix it so the tests pass.",
      requirements: ["Return a number rounded to 2 decimals.", "Do not print inside the function."],
      starter: `def discounted(price, percent):
    print(round(price * (1 - percent / 100), 2))`,
      solution: `def discounted(price, percent):
    return round(price * (1 - percent / 100), 2)`,
      hints: ["Replace `print(...)` with `return ...`."],
      tests: [
        { name: "Returns the discounted price", code: "assert discounted(100, 10) == 90.0, 'discounted(100, 10) should return 90.0'" },
        { name: "Hidden check: rounding", hidden: true, code: "assert discounted(19.99, 10) == 17.99, 'result should be rounded to 2 decimals'" },
      ],
    },
  },
  {
    id: "sq-debug-exceptions",
    title: "Bug: The Fragile Parser",
    tagline: "One bad value crashes the whole import.",
    kind: "debug",
    difficulty: 2,
    xp: 30,
    relatedLesson: "l5-1",
    needsReview: "Catch ValueError around int() and skip invalid entries.",
    challenge: {
      kind: "tests",
      prompt:
        "`sum_valid(items)` receives a list of strings and should return the sum of the ones that are valid integers, ignoring invalid entries. The starter crashes on `\"oops\"`. Fix it.",
      requirements: ["Use try/except ValueError around int().", "Return 0 for an empty list."],
      starter: `def sum_valid(items):
    total = 0
    for item in items:
        total += int(item)
    return total`,
      solution: `def sum_valid(items):
    total = 0
    for item in items:
        try:
            total += int(item)
        except ValueError:
            continue
    return total`,
      hints: ["Wrap only the `int(item)` conversion in try/except.", "In the except block, use `continue` to skip the invalid value."],
      tests: [
        { name: "Sums valid integers", code: "assert sum_valid(['10', 'oops', '5']) == 15, 'should sum 10 and 5'" },
        { name: "Empty and all invalid", code: "assert sum_valid([]) == 0 and sum_valid(['a', 'b']) == 0, 'invalid input should sum to 0'" },
        { name: "Hidden check: decimals and spaces", hidden: true, code: "assert sum_valid([' 7 ', '2.5', '3']) == 10, 'only valid integer strings count'" },
      ],
    },
  },
  {
    id: "sq-debug-sql",
    title: "Bug: The Unsafe Query",
    tagline: "An SQL injection hole and a missing commit in one function.",
    kind: "debug",
    difficulty: 3,
    xp: 40,
    relatedLesson: "l7-2",
    needsReview: "Parameterised queries and conn.commit() save data safely.",
    challenge: {
      kind: "tests",
      prompt:
        "`find_user(conn, name)` should return (id, name) for the user with that exact name, or None, and stay safe against SQL injection. `add_user(conn, name)` should insert and commit. Both have bugs: fix them.",
      requirements: ["Use `?` parameters instead of f-strings.", "Commit the insert.", "Return the first matching row or None."],
      starter: `def find_user(conn, name):
    return conn.execute(f"SELECT id, name FROM users WHERE name = '{name}'").fetchone()

def add_user(conn, name):
    conn.execute(f"INSERT INTO users (name) VALUES ('{name}')")`,
      solution: `def find_user(conn, name):
    return conn.execute("SELECT id, name FROM users WHERE name = ?", (name,)).fetchone()

def add_user(conn, name):
    conn.execute("INSERT INTO users (name) VALUES (?)", (name,))
    conn.commit()`,
      hints: ["Replace the f-string in both queries with `?` and pass `(name,)` as the second argument.", "Call `conn.commit()` after the INSERT."],
      tests: [
        { name: "Finds a user", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)')\nadd_user(conn, 'Ada')\nadd_user(conn, 'Grace')\nassert find_user(conn, 'Grace') == (2, 'Grace'), 'find_user should return the matching row'" },
        { name: "Injection attempt is harmless", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)')\nadd_user(conn, 'Ada')\nassert find_user(conn, \"' OR '1'='1\") is None, 'malicious input should not return rows'\nassert conn.execute('SELECT COUNT(*) FROM users').fetchone()[0] == 1, 'injection must not change data'" },
        { name: "Missing user returns None", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)')\nassert find_user(conn, 'Nobody') is None, 'missing users should return None'" },
      ],
    },
  },
  {
    id: "sq-scenario-invoice",
    title: "Real World: Invoice Line",
    tagline: "Format one invoice line from real user input.",
    kind: "scenario",
    difficulty: 2,
    xp: 30,
    relatedLesson: "l3-5",
    needsReview: "Input, conversion, arithmetic, and formatted output together.",
    challenge: {
      kind: "io",
      prompt:
        "Read an item name, a quantity (integer), and a unit price (float), each on its own line. Print one line:\n`Invoice: NAME x QTY = TOTAL` with the total formatted to two decimals.\n\nExample run (inputs: Notebook, 3, 4.5):\nInvoice: Notebook x 3 = 13.50",
      requirements: ["Convert quantity and price to numbers.", "Multiply and format with `.2f`.", "Print exactly one line."],
      starter: `name = input()
quantity = int(input())
price = float(input())
# Print the invoice line
`,
      solution: `name = input()
quantity = int(input())
price = float(input())
total = quantity * price
print(f"Invoice: {name} x {quantity} = {total:.2f}")`,
      hints: ["`total = quantity * price`", "`print(f\"Invoice: {name} x {quantity} = {total:.2f}\")`"],
      tests: [
        { name: "Notebook order", input: "Notebook\n3\n4.5", expectedOutput: "Invoice: Notebook x 3 = 13.50" },
        { name: "Hidden check: decimal price", hidden: true, input: "Pen\n12\n0.75", expectedOutput: "Invoice: Pen x 12 = 9.00" },
      ],
    },
  },
  {
    id: "sq-scenario-config",
    title: "Real World: Merge Config Files",
    tagline: "Overlay user settings on safe defaults.",
    kind: "scenario",
    difficulty: 2,
    xp: 35,
    relatedLesson: "l6-2",
    needsReview: "Configuration handling: defaults, overrides, and not mutating inputs.",
    challenge: {
      kind: "tests",
      prompt:
        "Write `merge_config(defaults, overrides)` that returns a new dictionary: start from `defaults`, apply every entry from `overrides` except entries whose value is None. Neither input may be modified.",
      requirements: ["Copy defaults first: `result = dict(defaults)`.", "Skip None values in overrides.", "Return the new dictionary."],
      starter: `def merge_config(defaults, overrides):
    pass`,
      solution: `def merge_config(defaults, overrides):
    result = dict(defaults)
    for key, value in overrides.items():
        if value is not None:
            result[key] = value
    return result`,
      hints: ["Start with `result = dict(defaults)`.", "Loop over `overrides.items()` and assign only when `value is not None`."],
      tests: [
        { name: "Overrides win", code: "assert merge_config({'host': '127.0.0.1', 'port': 8000}, {'port': 5000}) == {'host': '127.0.0.1', 'port': 5000}, 'override should replace the port'" },
        { name: "None is ignored", code: "assert merge_config({'debug': False, 'port': 8000}, {'debug': None, 'port': 9000}) == {'debug': False, 'port': 9000}, 'None values should not override defaults'" },
        { name: "Hidden check: inputs unchanged and new keys", hidden: true, code: "defaults = {'a': 1}\noverrides = {'b': 2}\nresult = merge_config(defaults, overrides)\nassert result == {'a': 1, 'b': 2}, 'new keys should be added'\nassert defaults == {'a': 1} and overrides == {'b': 2}, 'inputs must not be modified'" },
      ],
    },
  },
];

export const SIDE_MAP: Record<string, SideQuest> = Object.fromEntries(SIDE_QUESTS.map((s) => [s.id, s]));
