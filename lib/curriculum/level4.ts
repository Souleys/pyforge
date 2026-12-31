import type { Lesson } from "./types";

export const level4Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l4-1
  {
    id: "l4-1",
    level: 4,
    order: 1,
    title: "Functions: Name It, Reuse It, Return It",
    tagline: "Package logic into a reusable block with inputs and an output.",
    minutes: 22,
    xp: 55,
    concepts: ["functions", "parameters", "return values", "calling functions"],
    prerequisites: ["l3-5"],
    objectives: [
      "Define a function with def and parameters.",
      "Call a function and pass arguments.",
      "Return a value with return and use it in the caller.",
      "Explain the difference between print and return.",
    ],
    connectsFrom:
      "You have used built-in functions since lesson 1: `print()`, `len()`, `input()`, `int()`. They take input, do one job, and give something back. Now you will write your own functions with the same shape — so logic can be named, reused, and tested.",
    explain: [
      {
        heading: "A function is a named block of code",
        body:
          "A **function** groups code under a name so you can run it whenever you need it. Define it once with `def`:[br]`def greet(name):`[br]`    return f\"Hello, {name}!\"`[br]The value in the parentheses during definition is a **parameter** — a placeholder. To use the function, **call** it with an argument: `greet(\"Ada\")` runs the body with `name = \"Ada\"`.\n\nPython runs a file from top to bottom. When it sees `def`, it stores the function but does not run the body. The body runs only when the function is called, so define the function before you call it.",
        analogy:
          "A function is a recipe with a name. Defining it writes the recipe card in the cookbook. Calling it means \"cook this recipe with these ingredients\". The recipe card itself is not food.",
        professional:
          "Good functions are the building blocks of every application. If you cannot name a function clearly, the logic inside is probably doing too many jobs.",
      },
      {
        heading: "return sends a value back; print only shows text",
        body:
          "`return value` ends the function and sends `value` back to the caller, where you can store it, compare it, or pass it to another function. `print(value)` only displays text on the screen; the function still returns `None`.\n\nThis difference matters. `total = add(2, 3)` works only if `add` uses `return`. If `add` only prints, `total` becomes `None`. A function with no explicit `return` returns `None`.\n\n`return` also ends the function immediately — code after it in the same call does not run.",
        analogy:
          "`return` is a courier delivering a package back to you. `print` is a billboard showing a message to passers-by. You cannot open a billboard and use its contents in a calculation.",
        professional:
          "Professionals prefer functions that return data and let the caller decide what to print or store. Pure functions with return values are easy to test in Level 9.",
      },
    ],
    examples: [
      {
        title: "Define, call, and return",
        goal: "See how arguments go in and the return value comes back.",
        code: `def greet(name):
    message = f"Hello, {name}!"
    return message

first = greet("Ada")
print(first)
print(greet("Grace"))`,
        walkthrough: [
          { lines: "1", note: "`def` starts the definition. `greet` is the name; `name` is a parameter." },
          { lines: "2", note: "The indented body builds the message. It runs only when the function is called." },
          { lines: "3", note: "`return` sends the string back and ends the function." },
          { lines: "5", note: "Call with argument `\"Ada\"`. The returned string is stored in `first`." },
          { lines: "6-7", note: "`first` holds the returned value. The second call uses a different name." },
        ],
        output: `Hello, Ada!
Hello, Grace!`,
        mistakes: [
          "Calling the function before `def` has run: Python raises NameError because the name does not exist yet.",
          "Using `print(message)` instead of `return message`: `first` would be `None`.",
          "Forgetting the parentheses when calling: `first = greet` stores the function itself, it does not call it.",
        ],
        improve: "Return the value directly: `return f\"Hello, {name}!\"`. Fewer temporary variables make short functions clearer.",
        tryIt: "Call `greet(\"Linus\")` and print `len(greet(\"Ada\"))`.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a function `area(width, height)` that returns the area of a rectangle (width × height). Do not print inside the function — just return the number.",
      requirements: [
        "Use `def area(width, height):`.",
        "Return `width * height`.",
        "No print statements are needed.",
      ],
      starter: `def area(width, height):
    # Return the area
    pass`,
      solution: `def area(width, height):
    return width * height`,
      hints: [
        "Replace `pass` with a return statement.",
        "`return width * height` gives the caller the result.",
      ],
      tests: [
        { name: "area(3, 4) returns 12", code: "assert area(3, 4) == 12, 'area(3, 4) should return 12'" },
        { name: "area(0, 5) returns 0", code: "assert area(0, 5) == 0, 'area(0, 5) should return 0'" },
        { name: "Hidden check: decimals", hidden: true, code: "assert area(2.5, 4) == 10.0, 'area(2.5, 4) should return 10.0'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write a function `is_even(number)` that returns `True` when the number is even and `False` otherwise. Use the `%` operator.",
      requirements: [
        "Use `def is_even(number):`.",
        "Return a boolean (not text).",
        "Works for 0 and negative numbers.",
      ],
      starter: `def is_even(number):
    pass`,
      solution: `def is_even(number):
    return number % 2 == 0`,
      hints: [
        "A number is even when `number % 2` is 0. The comparison `number % 2 == 0` already produces a boolean.",
        "Return that comparison directly: `return number % 2 == 0`.",
      ],
      tests: [
        { name: "is_even(4) is True", code: "assert is_even(4) is True, 'is_even(4) should return the boolean True'" },
        { name: "is_even(7) is False", code: "assert is_even(7) is False, 'is_even(7) should return the boolean False'" },
        { name: "Hidden check: zero is even", hidden: true, code: "assert is_even(0) is True, 'is_even(0) should return True'" },
        { name: "Hidden check: negative even", hidden: true, code: "assert is_even(-6) is True and is_even(-3) is False, 'negative numbers must work too'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `def add(a, b):
    print(a + b)

result = add(2, 3)
print(result)`,
        options: ["5 then 5", "5 then None", "None then 5", "An error"],
        answer: 1,
        explain: "`add` prints 5 but has no return, so it returns None. `result` is None and the second print shows None.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this program print?",
        code: `def double(n):
    return n * 2

print(double(4) + double(3))`,
        options: ["8", "6", "14", "double(4) + double(3)"],
        answer: 2,
        explain: "Each call returns a number: 8 and 6. Then 8 + 6 = 14.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "This function should return the total price, but callers always get None. Why?",
        code: `def total_price(price, quantity):
    total = price * quantity
    print(total)`,
        options: [
          "The parameters are in the wrong order",
          "The function prints the total instead of returning it",
          "`total` is not defined",
          "Multiplication cannot be used in functions",
        ],
        answer: 1,
        explain: "A function without `return` gives back None. Replace `print(total)` with `return total`.",
      },
    ],
    remediation: {
      signs: ["Function called before definition", "Returned nothing", "Printed inside function instead of returning"],
      analogy:
        "A function is a vending machine. You put in an input (money and a code), it does its job, and it returns an item (the snack). Printing is like the machine shouting the price — it does not give you the snack.",
      steps: [
        "Write the function with one parameter and `return` a simple value.",
        "Call it once and print the result.",
        "Add a second parameter and update the return expression.",
      ],
      explainAgain:
        "`def name(parameters):` defines a function; its indented body runs only when called. Arguments fill the parameters. `return` sends a value back and ends the function; without it the function returns None. Define before you call.",
      easier: {
        kind: "tests",
        prompt: "Write `def triple(n):` that returns `n * 3`.",
        requirements: ["Return the value, do not print."],
        starter: `def triple(n):
    pass`,
        solution: `def triple(n):
    return n * 3`,
        hints: ["`return n * 3`."],
        tests: [{ name: "triple(4) is 12", code: "assert triple(4) == 12, 'triple(4) should be 12'" }],
      },
    },
    recap: [
      "`def name(parameters):` defines a function; the body runs only when called.",
      "Arguments fill parameters when you call the function.",
      "`return` sends a value to the caller; `print` only displays it.",
      "Define functions before calling them.",
    ],
    nextUp:
      "Parameters make functions flexible. Next you will give parameters default values, pass them by keyword, and accept a variable number of arguments.",
    jobContext:
      "Every codebase is a collection of small functions. Interviewers check whether you can separate input, processing, and output — that is exactly the return pattern here.",
  },

  // ------------------------------------------------------------------ l4-2
  {
    id: "l4-2",
    level: 4,
    order: 2,
    title: "Default, Keyword and Flexible Arguments",
    tagline: "Give functions sensible defaults and call them clearly.",
    minutes: 20,
    xp: 55,
    concepts: ["default arguments", "keyword arguments", "args and kwargs"],
    prerequisites: ["l4-1"],
    objectives: [
      "Give parameters default values.",
      "Call functions with keyword arguments in any order.",
      "Explain the mutable default trap and avoid it.",
      "Recognise *args and **kwargs.",
    ],
    connectsFrom:
      "Functions from the last lesson need every argument every time. Often one argument is usually the same value, or a caller wants to name the argument for clarity. Python gives you defaults and keyword arguments for that.",
    explain: [
      {
        heading: "Defaults and keyword arguments",
        body:
          "You can give a parameter a **default value**: `def make_label(text, prefix=\"INFO\"):`. If the caller leaves `prefix` out, it becomes `\"INFO\"`. Parameters with defaults must come after parameters without defaults.\n\n**Keyword arguments** name the argument at the call: `make_label(\"disk full\", prefix=\"WARN\")`. Named arguments can be given in any order, which makes long calls readable. Positional arguments fill parameters from left to right, and all positional arguments must come before keyword arguments.",
        analogy:
          "A default is a restaurant's standard side dish: if you do not choose, you get fries. A keyword argument is pointing at the menu and saying \"with salad, please\" — clear, even out of order.",
        professional:
          "Defaults keep functions backwards-compatible when a new option is added. Keyword arguments make calls in code reviews self-explanatory.",
      },
      {
        heading: "The mutable default trap, *args and **kwargs",
        body:
          "Never use an empty list or dictionary as a default: `def add_item(item, items=[]):` creates the list **once** and every call shares it, so items leak between calls. The safe pattern is `def add_item(item, items=None):` then `if items is None: items = []`.\n\nFor flexible numbers of arguments, `*args` collects extra positional arguments into a tuple, and `**kwargs` collects extra keyword arguments into a dictionary:[br]`def total(*prices): return sum(prices)` → `total(2, 3, 5)` is 10.[br]`def report(name, **details): ...` → `report(\"Ada\", age=36, city=\"London\")` puts `{\"age\": 36, \"city\": \"London\"}` in `details`.",
        professional:
          "Libraries and frameworks use `**kwargs` to pass options through layers. Knowing the pattern helps you read other people's code and avoid the mutable default bug that bites real applications.",
      },
    ],
    examples: [
      {
        title: "Defaults and keyword calls",
        goal: "Use a default, a positional argument, and a keyword argument.",
        code: `def make_label(text, prefix="INFO", uppercase=False):
    label = f"{prefix}: {text}"
    if uppercase:
        return label.upper()
    return label

print(make_label("server started"))
print(make_label("disk full", prefix="WARN"))
print(make_label("done", uppercase=True))`,
        walkthrough: [
          { lines: "1", note: "`text` is required. `prefix` defaults to \"INFO\"; `uppercase` defaults to False." },
          { lines: "2-3", note: "The body builds a label and uppercases it when asked." },
          { lines: "6", note: "Only `text` is given, so both defaults apply: `INFO: server started`." },
          { lines: "7", note: "`prefix` is set by keyword without touching `uppercase`: `WARN: disk full`." },
          { lines: "8", note: "`uppercase=True` while `prefix` keeps its default: `INFO: DONE`." },
        ],
        output: `INFO: server started
WARN: disk full
INFO: DONE`,
        mistakes: [
          "Putting a default parameter before a required one: `def f(prefix=\"INFO\", text):` is a SyntaxError.",
          "Passing a positional argument after a keyword argument: `make_label(prefix=\"WARN\", \"disk full\")` is a SyntaxError. Give all positional arguments first.",
          "Using a list as a default value, for example `items=[]`.",
        ],
        improve: "Give boolean options names that read well when passed by keyword: `uppercase=True` reads like a sentence.",
        tryIt: "Call `make_label(\"careful\", \"WARN\", True)` with positional arguments and check that it matches `make_label(\"careful\", prefix=\"WARN\", uppercase=True)`.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a function `power(base, exponent=2)` that returns `base` raised to `exponent`. With one argument it must return the square.",
      requirements: ["`exponent` has default 2.", "Use the `**` operator.", "Return the result."],
      starter: `def power(base, exponent=2):
    pass`,
      solution: `def power(base, exponent=2):
    return base ** exponent`,
      hints: [
        "`base ** exponent` is the power operator.",
        "Return it directly. The default in the definition is already set up.",
      ],
      tests: [
        { name: "power(5) is 25", code: "assert power(5) == 25, 'power(5) should use the default exponent 2 and return 25'" },
        { name: "power(2, 3) is 8", code: "assert power(2, 3) == 8, 'power(2, 3) should return 8'" },
        { name: "Hidden check: keyword exponent", hidden: true, code: "assert power(2, exponent=4) == 16, 'power(2, exponent=4) should return 16'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write a function `describe(name, role=\"student\", excited=False)` that returns a string in the form `\"Name (role)\"`, followed by `\"!\"` when `excited` is True.",
      requirements: [
        "`describe(\"Ada\")` returns `\"Ada (student)\"`.",
        "`describe(\"Grace\", \"mentor\")` returns `\"Grace (mentor)\"`.",
        "`describe(\"Linus\", excited=True)` returns `\"Linus (student)!\"`.",
        "Keyword arguments must work in any order.",
      ],
      starter: `def describe(name, role="student", excited=False):
    pass`,
      solution: `def describe(name, role="student", excited=False):
    text = f"{name} ({role})"
    if excited:
        text = text + "!"
    return text`,
      hints: [
        "Build the base text first: `f\"{name} ({role})\"`.",
        "If `excited` is True, add `\"!\"` to the text.",
        "Do not forget to return the text.",
      ],
      tests: [
        { name: "Defaults only", code: "assert describe('Ada') == 'Ada (student)', 'describe(\\'Ada\\') should return Ada (student)'" },
        { name: "Positional role", code: "assert describe('Grace', 'mentor') == 'Grace (mentor)', 'role should be accepted positionally'" },
        { name: "Keyword excited", code: "assert describe('Linus', excited=True) == 'Linus (student)!', 'excited=True should add an exclamation mark'" },
        { name: "Hidden check: both keywords", hidden: true, code: "assert describe('Ada', excited=True, role='mentor') == 'Ada (mentor)!', 'keyword arguments may arrive in any order'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Ada"))
print(greet("Ada", greeting="Hi"))`,
        options: ["Hello, Ada! then Hello, Ada!", "Hello, Ada! then Hi, Ada!", "Hi, Ada! then Hello, Ada!", "An error"],
        answer: 1,
        explain: "The first call uses the default \"Hello\". The second overrides it with the keyword argument \"Hi\".",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this print?",
        code: `def total(*prices):
    return sum(prices)

print(total(2, 3, 5))`,
        options: ["10", "(2, 3, 5)", "An error", "5"],
        answer: 0,
        explain: "`*prices` collects the extra arguments into the tuple `(2, 3, 5)`. `sum` adds them: 10.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "Why is this function dangerous?",
        code: `def add_task(task, tasks=[]):
    tasks.append(task)
    return tasks`,
        options: [
          "Lists cannot be returned",
          "The same default list is shared by every call",
          "`append` does not work on default values",
          "Tasks must be numbers",
        ],
        answer: 1,
        explain: "The default list is created once when the function is defined, so all calls share it. Use `tasks=None` and create a new list inside.",
      },
    ],
    remediation: {
      signs: ["Default before required parameter", "Positional after keyword", "Expected a fresh list default"],
      analogy:
        "Defaults are preset dials on a washing machine: you only change what the clothes need. Keyword arguments are labelled dials — the label makes it clear which setting you changed.",
      steps: [
        "Write the required parameters first, then optional ones with defaults.",
        "Call with only required arguments and check the output.",
        "Add one keyword argument to override a single default.",
      ],
      explainAgain:
        "Defaults apply when an argument is omitted. Keyword arguments name the parameter and can be in any order, after positional arguments. `*args` gathers extra positional arguments into a tuple; `**kwargs` gathers extra keyword arguments into a dictionary. Never default to a list or dict — use None.",
      easier: {
        kind: "tests",
        prompt: "Write `def greet(name, greeting=\"Hello\")` that returns `f\"{greeting}, {name}!\"`.",
        requirements: ["Default greeting is `Hello`.", "Return the formatted text."],
        starter: `def greet(name, greeting="Hello"):
    pass`,
        solution: `def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"`,
        hints: ["`return f\"{greeting}, {name}!\"`."],
        tests: [
          { name: "Default greeting", code: "assert greet('Ada') == 'Hello, Ada!', 'default should be Hello'" },
          { name: "Custom greeting", code: "assert greet('Ada', 'Hi') == 'Hi, Ada!', 'greeting should be customisable'" },
        ],
      },
    },
    recap: [
      "Defaults apply when the caller omits a parameter; defaults come after required parameters.",
      "Keyword arguments name parameters and can be given in any order.",
      "Never use a list or dict as a default; use None and create the value inside.",
      "`*args` collects extra positional arguments; `**kwargs` collects extra keyword arguments.",
    ],
    nextUp:
      "Functions need to know which values they can see and which they cannot. Next: scope, lambda functions, and the built-in tools that make short work of data.",
    jobContext:
      "Well-chosen defaults make libraries pleasant to use. The mutable default bug is a classic interview question and a real production bug in many codebases.",
  },

  // ------------------------------------------------------------------ l4-3
  {
    id: "l4-3",
    level: 4,
    order: 3,
    title: "Scope, Lambda and Built-in Functions",
    tagline: "Know where names live and use Python's built-in power tools.",
    minutes: 20,
    xp: 55,
    concepts: ["scope", "local and global variables", "lambda", "built-in functions"],
    prerequisites: ["l4-2"],
    objectives: [
      "Explain local and global scope with an example.",
      "Avoid leaking values between functions.",
      "Use lambda with sorted(key=...).",
      "Use built-ins like sum, max, min, sorted, round, and abs.",
    ],
    connectsFrom:
      "You can write functions with flexible arguments. Now you need to understand which variables a function can see, and you will meet the built-in tools that use functions as arguments.",
    explain: [
      {
        heading: "Local and global scope",
        body:
          "**Scope** is the part of a program where a name is visible. Variables created inside a function are **local**: they exist only during that call and disappear when it ends. The function can read variables created at module level (**global**), but assigning to a name inside the function creates a new local variable, unless you declare `global` (avoid that).\n\nThis is a feature: functions cannot accidentally overwrite each other's data. Pass values in as arguments and return results out. If two functions need to share data, pass it between them or store it in a structure.",
        analogy:
          "Local variables are notes you write during a meeting and throw away afterwards. Global variables are notes on the office whiteboard that everyone can read. If you write a new note with the same title in your notepad, it does not erase the whiteboard.",
        professional:
          "Global mutable state is the source of hard-to-find bugs, especially in web servers that handle many requests at once. Professionals pass data as arguments and return values.",
      },
      {
        heading: "Lambda and the built-ins",
        body:
          "A **lambda** is a small anonymous function written in one expression: `square = lambda n: n * n`. It is useful as a short key function: `sorted(students, key=lambda s: s[\"score\"])` sorts dictionaries by score. A named `def` is clearer when the function has a name or more than one line.\n\nBuilt-in functions worth knowing: `sum`, `max`, `min`, `sorted`, `len`, `abs`, `round`, `enumerate`, and `zip`. Several accept a `key` or `reverse` option. `round(3.14159, 2)` gives 3.14; `abs(-5)` gives 5.",
        professional:
          "Sorting API results by a field, picking the top record, or finding the largest file are one-liners with `sorted` and `max` plus a lambda key.",
      },
    ],
    examples: [
      {
        title: "Scope demonstration",
        goal: "See that a local variable does not overwrite the global one.",
        code: `count = 10

def show():
    count = 99
    return count

print(show())
print(count)`,
        walkthrough: [
          { lines: "1", note: "`count` exists at module level: the global scope." },
          { lines: "3-6", note: "Inside `show`, the assignment creates a new **local** `count`. It does not touch the global one." },
          { lines: "8", note: "Prints the local value returned by `show`: 99." },
          { lines: "9", note: "The global `count` is still 10." },
        ],
        output: `99
10`,
        mistakes: [
          "Expecting `count = 99` inside the function to change the global variable. It does not.",
          "Trying to use a local variable outside the function: it no longer exists → NameError.",
        ],
        improve: "A function that returns its result instead of relying on outer names is easier to reuse and test.",
        tryIt: "Add `print(count)` inside `show` before the assignment? You cannot read a local before assignment — try it and read the error. Then remove `count = 99` and see the function read the global 10.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write a function `sort_words(words)` that returns a new list of words sorted by length (shortest first), and alphabetically when two words have the same length. Use `sorted` with a lambda key.",
      requirements: ["Use `sorted(words, key=...)`.", "The key is `(len(word), word)`.", "Do not modify the caller's list."],
      starter: `def sort_words(words):
    pass`,
      solution: `def sort_words(words):
    return sorted(words, key=lambda w: (len(w), w))`,
      hints: [
        "The key function returns the tuple `(len(w), w)` for each word.",
        "`sorted(words, key=lambda w: (len(w), w))` sorts by length first, then alphabetically.",
      ],
      tests: [
        { name: "Sorts by length then alphabetically", code: "assert sort_words(['pear', 'fig', 'apple', 'date']) == ['fig', 'date', 'pear', 'apple'], 'expected shortest first, alphabetical for ties'" },
        { name: "Original list not changed", code: "words = ['bbb', 'a', 'cc']\nresult = sort_words(words)\nassert words == ['bbb', 'a', 'cc'], 'do not change the input list'" },
        { name: "Hidden check: ties", hidden: true, code: "assert sort_words(['b', 'a', 'c']) == ['a', 'b', 'c'], 'equal lengths should sort alphabetically'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write a function `top_scorer(players)` that takes a list of dictionaries with `name` and `score`, and returns the name of the player with the highest score. Use `max` with a lambda key. If the list is empty, return `None`.",
      requirements: [
        "Use `max(players, key=lambda p: p[\"score\"])`.",
        "Return the name string, not the whole dictionary.",
        "Return None for an empty list.",
      ],
      starter: `def top_scorer(players):
    pass`,
      solution: `def top_scorer(players):
    if not players:
        return None
    best = max(players, key=lambda p: p["score"])
    return best["name"]`,
      hints: [
        "Handle the empty list first: `if not players: return None`.",
        "`max(players, key=lambda p: p[\"score\"])` returns the whole best dictionary.",
        "Return its name: `[\"name\"]`.",
      ],
      tests: [
        { name: "Finds the highest score", code: "players = [{'name': 'Ada', 'score': 88}, {'name': 'Grace', 'score': 95}, {'name': 'Linus', 'score': 80}]\nassert top_scorer(players) == 'Grace', 'expected Grace with score 95'" },
        { name: "Single player", code: "assert top_scorer([{'name': 'Ada', 'score': 50}]) == 'Ada', 'a single player is the top scorer'" },
        { name: "Hidden check: empty list", hidden: true, code: "assert top_scorer([]) is None, 'an empty list should return None'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `x = 5

def change():
    x = 20
    return x

print(change())
print(x)`,
        options: ["20 then 20", "20 then 5", "5 then 5", "5 then 20"],
        answer: 1,
        explain: "The assignment inside `change` creates a local `x`. The global `x` remains 5.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this print?",
        code: `print(sorted([3, 1, 2], reverse=True))`,
        options: ["[1, 2, 3]", "[3, 2, 1]", "[3, 1, 2]", "An error"],
        answer: 1,
        explain: "`sorted` returns a new sorted list; `reverse=True` orders it from largest to smallest.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Which is the lambda version of `def double(n): return n * 2`?",
        options: ["`lambda n: n * 2`", "`lambda n -> n * 2`", "`lambda(n): return n * 2`", "`double = lambda: n * 2(n)`"],
        answer: 0,
        explain: "A lambda has the form `lambda parameters: expression`. The expression is returned automatically.",
      },
    ],
    remediation: {
      signs: ["Tried to read a local outside a function", "Expected global changes", "Lambda syntax errors"],
      analogy:
        "Think of each function call as a separate whiteboard that only that call can see. It can look at the big wall poster (global scope), but writing on its own whiteboard does not change the poster.",
      steps: [
        "Write a variable at module level and print it.",
        "Inside a function, return a different value with the same name.",
        "Print both values to confirm the two scopes stay separate.",
      ],
      explainAgain:
        "Variables created inside a function are local and vanish after the call. Module-level names are global and readable everywhere. A lambda is a one-expression function used for short jobs such as `key=lambda x: ...`. Built-ins like `sorted`, `max`, `min`, `sum` save loops.",
      easier: {
        kind: "tests",
        prompt: "Write `def biggest(numbers):` that returns the largest number using `max`.",
        requirements: ["Use `max(numbers)`."],
        starter: `def biggest(numbers):
    pass`,
        solution: `def biggest(numbers):
    return max(numbers)`,
        hints: ["`return max(numbers)`."],
        tests: [
          { name: "Finds the max", code: "assert biggest([2, 9, 4]) == 9, 'expected 9'" },
          { name: "Hidden check: negative numbers", hidden: true, code: "assert biggest([-5, -2, -9]) == -2, 'expected -2'" },
        ],
      },
    },
    recap: [
      "Variables inside a function are local; module-level names are global.",
      "Pass data in as arguments and return results out instead of relying on globals.",
      "`lambda` creates a small one-expression function, often as a `key=`.",
      "Built-ins like `sorted`, `max`, `min`, `sum`, `round`, and `abs` replace many loops.",
    ],
    nextUp:
      "As code grows, one file is not enough. Next you will split logic into modules, import Python's standard library, and document your functions with docstrings.",
    jobContext:
      "Sorting records by a field and finding top items are daily data tasks. Understanding scope prevents whole classes of bugs in servers and async code.",
  },

  // ------------------------------------------------------------------ l4-4
  {
    id: "l4-4",
    level: 4,
    order: 4,
    title: "Modules, Imports and Docstrings",
    tagline: "Organise code across files and document it for other humans.",
    minutes: 20,
    xp: 55,
    concepts: ["modules", "imports", "standard library", "docstrings"],
    prerequisites: ["l4-3"],
    objectives: [
      "Import modules and specific names from the standard library.",
      "Split your own code into modules and import from them.",
      "Explain the `if __name__ == \"__main__\":` guard.",
      "Write useful docstrings.",
    ],
    connectsFrom:
      "Your functions now live in one file. Professional projects split logic into modules so each file has one clear job. Python already ships a large standard library of modules you can import.",
    explain: [
      {
        heading: "Modules and the standard library",
        body:
          "A **module** is a Python file whose functions and variables you can reuse. **Import** it with `import math` and call `math.sqrt(16)`. Or import specific names: `from random import randint` lets you call `randint(1, 6)` directly. Use `import math as m` for a short alias.\n\nCommon standard-library modules: `math` (maths), `random` (random numbers), `datetime` (dates and times), `json` (JSON data), `csv` (CSV files), `pathlib` (file paths), `os` (operating system), `re` (regular expressions).\n\nYour own files work the same way: if `helpers.py` defines `area`, another file in the same folder can write `from helpers import area`.",
        analogy:
          "A module is a toolbox. `import math` brings the whole maths toolbox into your workshop; `from math import sqrt` takes just one tool out of it. Your own `.py` files are toolboxes you build yourself.",
        professional:
          "\"Batteries included\" is a real Python strength: teams reach for the standard library before adding a dependency. Splitting code into modules is the first step in keeping projects maintainable.",
      },
      {
        heading: "Script or import? The __main__ guard, and docstrings",
        body:
          "When Python runs a file directly, it sets the special variable `__name__` to `\"__main__\"`. When the file is imported, `__name__` is the module's name instead. Wrapping runnable code in `if __name__ == \"__main__\":` means the code runs only when you execute the file, not when you import its functions from elsewhere.\n\nA **docstring** is a string at the top of a function (or module) explaining what it does, its parameters, and what it returns:[br]`def area(w, h):`[br]`    \"\"\"Return the area of a rectangle.\"\"\"`[br]`    return w * h`[br]Tools and teammates read docstrings. Write them for functions other people will call.",
        professional:
          "Every professional module separates reusable functions from the script entry point, and public functions have docstrings. Documentation generators build API docs from them.",
      },
    ],
    examples: [
      {
        title: "Docstring and built-ins in one function",
        goal: "Write a documented function that other people can read.",
        code: `def average(numbers):
    """Return the average of a list of numbers.

    numbers: a non-empty list of ints or floats.
    Returns a float.
    """
    return sum(numbers) / len(numbers)

print(average([10, 20, 30]))
print(average.__doc__.splitlines()[0])`,
        walkthrough: [
          { lines: "1-6", note: "The docstring sits right under the `def` line, inside triple quotes. Python stores it in `average.__doc__`." },
          { lines: "7", note: "`sum` and `len` are built-ins. `sum(numbers) / len(numbers)` gives the average." },
          { lines: "9", note: "Calls the function with a list: result 20.0." },
          { lines: "10", note: "Reads the first line of the docstring, showing that documentation is part of the function." },
        ],
        output: `20.0
Return the average of a list of numbers.`,
        mistakes: [
          "Writing a `#` comment where a docstring belongs. `#` comments do not appear in `__doc__` or help tools.",
          "Forgetting that an empty list makes `len(numbers)` zero → ZeroDivisionError. Document the precondition or check for it.",
        ],
        improve: "Add a guard for empty input: `if not numbers: raise ValueError(\"numbers must not be empty\")`. Raising errors is covered in Level 5.",
        tryIt: "Print `average.__doc__` to view the entire docstring, then run `from math import sqrt` in the Code Lab and print `sqrt(81)`.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Import `math` and write a function `hypotenuse(a, b)` that returns the length of the hypotenuse of a right triangle using `math.sqrt`. Include a docstring that describes what the function does.",
      requirements: ["Use `math.sqrt(a ** 2 + b ** 2)`.", "Add a docstring as the first statement in the function."],
      starter: `import math

def hypotenuse(a, b):
    pass`,
      solution: `import math

def hypotenuse(a, b):
    """Return the hypotenuse of a right triangle with legs a and b."""
    return math.sqrt(a ** 2 + b ** 2)`,
      hints: [
        "Inside the function, put a triple-quoted string first, then `return math.sqrt(a ** 2 + b ** 2)`.",
        "The docstring can be one sentence: `\"\"\"Return the hypotenuse of a right triangle.\"\"\"`.",
      ],
      tests: [
        { name: "3-4-5 triangle", code: "assert abs(hypotenuse(3, 4) - 5.0) < 1e-9, 'hypotenuse(3, 4) should be 5.0'" },
        { name: "Has a docstring", code: "assert hypotenuse.__doc__ and len(hypotenuse.__doc__.strip()) > 10, 'add a descriptive docstring'" },
        { name: "Hidden check: 5-12-13", hidden: true, code: "assert abs(hypotenuse(5, 12) - 13.0) < 1e-9, 'hypotenuse(5, 12) should be 13.0'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write a documented function `stats(numbers)` that returns a dictionary with three keys: `\"min\"`, `\"max\"`, and `\"average\"` for a non-empty list of numbers. Use built-in functions. Add a docstring.",
      requirements: [
        "Return `{\"min\": ..., \"max\": ..., \"average\": ...}`.",
        "`average` is the sum divided by the count (a float is fine).",
        "Add a docstring.",
        "Use `min`, `max`, `sum`, and `len` — no manual loops needed.",
      ],
      starter: `def stats(numbers):
    pass`,
      solution: `def stats(numbers):
    """Return min, max and average for a non-empty list of numbers."""
    return {
        "min": min(numbers),
        "max": max(numbers),
        "average": sum(numbers) / len(numbers),
    }`,
      hints: [
        "Return a dictionary with three keys.",
        "`min(numbers)`, `max(numbers)`, and `sum(numbers) / len(numbers)` give the three values.",
        "Start the function with a triple-quoted docstring.",
      ],
      tests: [
        { name: "Basic stats", code: "assert stats([1, 2, 3]) == {'min': 1, 'max': 3, 'average': 2.0}, 'expected min 1, max 3, average 2.0'" },
        { name: "Single value and docstring", code: "assert stats([10]) == {'min': 10, 'max': 10, 'average': 10.0}, 'single value stats are wrong'\nassert stats.__doc__ and len(stats.__doc__.strip()) > 10, 'add a descriptive docstring'" },
        { name: "Hidden check: decimals", hidden: true, code: "result = stats([1.5, 2.5])\nassert result['min'] == 1.5 and result['max'] == 2.5 and result['average'] == 2.0, 'decimal stats are wrong'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "Which line imports only the `sqrt` function from the `math` module?",
        options: ["`import math.sqrt`", "`from math import sqrt`", "`import sqrt from math`", "`include math.sqrt`"],
        answer: 1,
        explain: "`from math import sqrt` brings just `sqrt` into your namespace; `import math` brings the whole module and needs `math.sqrt`.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Why wrap runnable code in `if __name__ == \"__main__\":`?",
        options: [
          "It makes the code run faster",
          "It stops the code from running when the file is imported as a module",
          "It is required for every function",
          "It hides the code from other files",
        ],
        answer: 1,
        explain: "The block runs only when the file is executed directly. Importing functions from the file will not trigger the script part.",
      },
      {
        id: "q3",
        type: "short",
        prompt: "What is the text at the top of a function that describes what it does called? (One word.)",
        accepted: ["docstring", "doc string", "documentation"],
        explain: "A docstring is a string literal placed as the first statement of a function, class, or module. It is stored in `__doc__`.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "You need random numbers. Which standard-library module do you import?",
        options: ["`math`", "`random`", "`numbers`", "`rand`"],
        answer: 1,
        explain: "The `random` module provides `randint`, `choice`, `shuffle`, and more.",
      },
    ],
    remediation: {
      signs: ["Confused module vs function", "Import inside a function", "Docstring after code"],
      analogy:
        "A module is a reference book on a shelf. `import book` lets you read pages with `book.page()`. `from book import page` copies one page onto your desk so you can use it directly.",
      steps: [
        "Write `import math` at the top of a file and call `math.sqrt(9)`.",
        "Then try `from math import sqrt` and call `sqrt(9)` directly.",
        "Put a docstring as the first line inside a function and check `function.__doc__`.",
      ],
      explainAgain:
        "Modules are `.py` files you can import. `import x` uses `x.name`; `from x import name` uses `name` directly. The `__main__` guard keeps script code from running on import. Docstrings document functions and are stored in `__doc__`.",
      easier: {
        kind: "tests",
        prompt: "Use `from math import sqrt` and write `def root(n):` returning the square root of n.",
        requirements: ["Import sqrt from math.", "Return the root."],
        starter: `from math import sqrt

def root(n):
    pass`,
        solution: `from math import sqrt

def root(n):
    return sqrt(n)`,
        hints: ["`return sqrt(n)`."],
        tests: [{ name: "root(49) is 7", code: "assert root(49) == 7.0, 'root(49) should be 7.0'" }],
      },
    },
    recap: [
      "Modules are Python files; import them with `import x` or `from x import name`.",
      "The standard library includes math, random, datetime, json, csv, pathlib, and more.",
      "The `__main__` guard separates reusable functions from script code.",
      "Docstrings document functions, classes, and modules and are stored in `__doc__`.",
    ],
    nextUp:
      "You can now structure code into functions and modules. Level 4 ends here. In Level 5 your programs will meet the real world: errors, files, JSON, and objects.",
    jobContext:
      "Teams expect small modules with clear imports and documented public functions. The `__main__` guard is standard in scripts, CLI tools, and FastAPI apps.",
  },
];
