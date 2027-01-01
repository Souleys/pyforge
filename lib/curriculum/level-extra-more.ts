import type { Lesson } from "./types";

export const extraLessonsMore: Lesson[] = [
  {
    id: "l9-4",
    level: 9,
    order: 4,
    title: "Code Review, Refactoring and Safe Changes",
    tagline: "Improve code in small steps that tests can defend.",
    minutes: 24,
    xp: 70,
    concepts: ["code review", "refactoring", "secrets", "measurement"],
    prerequisites: ["l9-3"],
    objectives: ["Review a change for behaviour, names, and tests.", "Refactor without changing results.", "Keep secrets out of source.", "Measure before optimising."],
    connectsFrom: "You can test and log. Review is how those habits survive contact with other people's code.",
    explain: [
      {
        heading: "A review checks behaviour first",
        body: "A useful review asks: does the change do what the ticket says, are names clear, are errors handled, and do tests cover the edge? Style matters after those questions.\n\nRefactoring changes structure, not observable behaviour. Keep the tests green before and after. If a test fails, the refactor changed behaviour.",
        analogy: "Refactoring is rearranging a kitchen without changing the recipe. The meal should taste the same.",
        professional: "Small pull requests are reviewed faster and break less.",
      },
      {
        heading: "Secrets and measurement",
        body: "An API key belongs in an environment variable, not in source, logs, or a README. Measure a slow path before rewriting it. A loop is not automatically the problem.",
        professional: "Teams reject commits that add credentials, even if the key is later deleted. Git history keeps the secret.",
      },
    ],
    examples: [
      {
        title: "Same result, clearer function",
        goal: "See a refactor that keeps the output.",
        code: `def total(prices):
    return sum(prices)
print(total([2, 3, 4]))`,
        walkthrough: [
          { lines: "1-2", note: "The function name says what it returns. sum does the addition." },
          { lines: "3", note: "The result is 9." },
        ],
        output: "9",
        mistakes: ["Changing the result while renaming the function."],
        tryIt: "Add another price and predict the new total.",
      },
      {
        title: "Reject a negative price",
        goal: "Keep validation next to the calculation.",
        code: `def total(prices):
    if any(p < 0 for p in prices):
        raise ValueError("negative price")
    return sum(prices)
print(total([5, 1]))`,
        walkthrough: [
          { lines: "2-3", note: "A negative price is rejected before summing." },
          { lines: "5", note: "Valid prices print 6." },
        ],
        output: "6",
        mistakes: ["Summing first and validating later."],
        tryIt: "Call total([-1]) in your head. It should raise ValueError.",
      },
    ],
    guided: {
      kind: "tests",
      prompt: "Write `clamp(n, low, high)` that returns n limited to the inclusive range.",
      requirements: ["If n is below low, return low.", "If n is above high, return high.", "Otherwise return n."],
      starter: "def clamp(n, low, high):\n    return n\n",
      solution: "def clamp(n, low, high):\n    if n < low:\n        return low\n    if n > high:\n        return high\n    return n",
      hints: ["Check the low bound first.", "Then check the high bound.", "Otherwise return n unchanged."],
      tests: [
        { name: "Inside range", code: "assert clamp(5, 1, 10) == 5" },
        { name: "Hidden: below", hidden: true, code: "assert clamp(-2, 0, 3) == 0" },
        { name: "Hidden: above", hidden: true, code: "assert clamp(9, 0, 3) == 3" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `safe_divide(a, b)` that returns a / b, or None when b is 0.",
      requirements: ["Return the division result for a non-zero divisor.", "Return None for division by zero.", "Do not raise ZeroDivisionError."],
      starter: "def safe_divide(a, b):\n    return a / b\n",
      solution: "def safe_divide(a, b):\n    if b == 0:\n        return None\n    return a / b",
      hints: ["Check b before dividing.", "Return None for zero.", "Otherwise return a / b."],
      tests: [
        { name: "Normal division", code: "assert safe_divide(8, 2) == 4" },
        { name: "Hidden: zero", hidden: true, code: "assert safe_divide(8, 0) is None" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "What should stay the same during a refactor?", options: ["The file name", "The observable behaviour", "The number of comments", "The author's name"], answer: 1, explain: "Refactoring changes structure, not what the program does." },
      { id: "q2", type: "mcq", prompt: "Where should an API key live?", options: ["In Git history", "In source code", "In an environment variable", "In a public README"], answer: 2, explain: "Secrets stay out of the repository." },
      { id: "q3", type: "predict", prompt: "What does clamp return?", code: "def clamp(n, low, high):\n    return min(high, max(low, n))\nprint(clamp(12, 0, 10))", options: ["12", "0", "10", "None"], answer: 2, explain: "12 is above 10, so the result is 10." },
      { id: "q4", type: "mcq", prompt: "When should you optimise?", options: ["Before any tests", "After measuring a slow path", "Whenever a loop exists", "Never"], answer: 1, explain: "Measure first so you speed up the part that costs time." },
    ],
    remediation: {
      signs: ["Changed the result while renaming", "Forgot the zero divisor", "Put a key in source"],
      analogy: "A seatbelt check happens before the car moves. Validate before the risky operation.",
      steps: ["Write the failing case.", "Add the guard.", "Re-run the tests."],
      explainAgain: "Return the bound when the value is outside the range. Return None instead of dividing by zero.",
      easier: {
        kind: "tests",
        prompt: "Write `is_positive(n)` that returns True when n is greater than 0.",
        requirements: ["Return a boolean."],
        starter: "def is_positive(n):\n    return False\n",
        solution: "def is_positive(n):\n    return n > 0",
        hints: ["Compare n with 0."],
        tests: [{ name: "Positive", code: "assert is_positive(2) is True" }, { name: "Zero", code: "assert is_positive(0) is False" }],
      },
    },
    recap: ["Review behaviour before style.", "Refactor with tests green.", "Keep secrets out of source.", "Measure before optimising."],
    nextUp: "Level 10 continues with regular expressions, data summaries, automation, and design boundaries.",
    jobContext: "Pull requests are reviewed for correctness and safety, not only style.",
  },
  {
    id: "l10-3",
    level: 10,
    order: 2,
    title: "Regular Expressions in Practice",
    tagline: "Find and extract text patterns with the re module.",
    minutes: 24,
    xp: 75,
    concepts: ["regex", "re.search", "groups", "raw strings"],
    prerequisites: ["l10-1"],
    objectives: ["Match a simple pattern.", "Extract a capturing group.", "Use a raw string for backslashes.", "Choose a plain string method for exact text."],
    connectsFrom: "You can already search text with `in` and `find`. Regular expressions are for patterns, such as a run of digits.",
    explain: [
      {
        heading: "A pattern describes a shape",
        body: "`import re`. `re.search(pattern, text)` finds the first match. `\\d` means a digit, and `+` means one or more. Write the pattern as a raw string, `r\"\\d+\"`, so Python does not treat the backslash as an escape.\n\nParentheses capture a group. `match.group(1)` returns the text captured by the first pair.",
        analogy: "A pattern is a stencil. It does not care which digits appear, only that digits appear in that place.",
        professional: "Logs, form checks, and parsers use small patterns. A huge pattern that nobody can read is a bug waiting to happen.",
      },
      {
        heading: "Use plain strings for exact text",
        body: "If you only need to know whether the word `error` appears, use `\"error\" in text` or `text.find(\"error\")`. Regex is the wrong tool for an exact substring.",
      },
    ],
    examples: [
      {
        title: "Extract an id",
        goal: "Capture the digits after id=.",
        code: `import re
m = re.search(r"id=(\\d+)", "user id=42")
print(m.group(1) if m else "none")`,
        walkthrough: [
          { lines: "2", note: "The pattern looks for id= followed by one or more digits. The parentheses capture the digits." },
          { lines: "3", note: "group(1) is 42." },
        ],
        output: "42",
        mistakes: ["Forgetting the raw string, so `\\d` is not treated as a digit class."],
        tryIt: "Change 42 to 7 and run it again.",
      },
      {
        title: "No match",
        goal: "Handle a missing pattern.",
        code: `import re
m = re.search(r"id=(\\d+)", "user name=ada")
print("found" if m else "none")`,
        walkthrough: [{ lines: "2-3", note: "There is no id=digits, so search returns None and the program prints none." }],
        output: "none",
        mistakes: ["Calling group on None."],
        tryIt: "Add id=9 to the text and predict the output.",
      },
    ],
    guided: {
      kind: "tests",
      prompt: "Write `find_id(text)` that returns the digits captured from `id=` followed by digits, or None if there is no match.",
      requirements: ["Use re.search.", "Return the captured digits as a string.", "Return None when there is no match."],
      starter: "import re\n\ndef find_id(text):\n    return None\n",
      solution: `import re

def find_id(text):
    match = re.search(r"id=(\\d+)", text)
    if not match:
        return None
    return match.group(1)`,
      hints: ["Search with r\"id=(\\d+)\".", "Return None if there is no match.", "Otherwise return group(1)."],
      tests: [
        { name: "Finds 42", code: "assert find_id('user id=42') == '42'" },
        { name: "Hidden: missing", hidden: true, code: "assert find_id('no id here') is None" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `digit_runs(text)` that returns every run of digits, in order, using `re.findall`.",
      requirements: ["Return a list of strings.", "Keep leading zeros.", "Return an empty list when there are no digits."],
      starter: "import re\n\ndef digit_runs(text):\n    return []\n",
      solution: "import re\n\ndef digit_runs(text):\n    return re.findall(r'\\d+', text)",
      hints: ["findall returns all matches.", "The pattern is one or more digits.", "Do not convert the matches to int."],
      tests: [
        { name: "Two runs", code: "assert digit_runs('a12b007') == ['12', '007']" },
        { name: "Hidden: none", hidden: true, code: "assert digit_runs('abc') == []" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "What does r\"\\d+\" match?", options: ["A single letter", "One or more digits", "A space", "The end of the file"], answer: 1, explain: "\\d is a digit and + means one or more." },
      { id: "q2", type: "mcq", prompt: "What does a capturing group do?", options: ["Deletes the match", "Saves part of the match", "Sorts the text", "Opens a file"], answer: 1, explain: "Parentheses capture the text that matched that part." },
      { id: "q3", type: "predict", prompt: "What does this print?", code: "import re\nprint(re.findall(r'\\d+', 'a1b22'))", options: ["['1', '22']", "['a', 'b']", "122", "None"], answer: 0, explain: "findall returns each digit run as a string." },
      { id: "q4", type: "mcq", prompt: "When is a plain string method better?", options: ["Never", "When you only need an exact substring", "When the text is empty", "When you use Windows"], answer: 1, explain: "Regex is for patterns. Exact text is simpler with in or find." },
    ],
    remediation: {
      signs: ["Called group on None", "Forgot the raw string", "Used regex for an exact word"],
      analogy: "A stencil either fits or it does not. Check for None before you read the captured text.",
      steps: ["Search.", "Check the match.", "Then read the group."],
      explainAgain: "re.search returns a match or None. group(1) is the captured text. findall returns every match.",
      easier: {
        kind: "tests",
        prompt: "Write `has_digit(text)` that returns True when the text contains at least one digit.",
        requirements: ["Return a boolean."],
        starter: "import re\n\ndef has_digit(text):\n    return False\n",
        solution: "import re\n\ndef has_digit(text):\n    return re.search(r'\\d', text) is not None",
        hints: ["search returns None when nothing matches."],
        tests: [{ name: "Has digit", code: "assert has_digit('a1') is True" }, { name: "No digit", code: "assert has_digit('ab') is False" }],
      },
    },
    recap: ["Use re.search and groups.", "Prefer raw strings.", "Check for None.", "Use plain string methods for exact text."],
    nextUp: "Next: summarise tables with the csv and statistics modules.",
    jobContext: "Logs and form validation often need a small, readable pattern.",
  },
];
