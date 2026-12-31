import type { Lesson } from "./types";

export const level3Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l3-1
  {
    id: "l3-1",
    level: 3,
    order: 1,
    title: "Lists: Storing Many Values",
    tagline: "Keep ordered collections, change them, and loop over them.",
    minutes: 20,
    xp: 50,
    concepts: ["lists", "indexing", "list methods", "iteration"],
    prerequisites: ["l2-5"],
    objectives: [
      "Create lists and access items by index.",
      "Add, change, and remove items.",
      "Iterate over a list with for.",
      "Use max, min, sum, and len on numeric lists.",
    ],
    connectsFrom:
      "So far each variable holds one value. Real programs hold many: a cart of items, a list of scores, a set of user names. A list stores many values under one name, in order.",
    explain: [
      {
        heading: "Lists hold ordered values",
        body:
          "A **list** is an ordered collection of values inside square brackets: `scores = [90, 85, 77]`. A list can hold any type, and values can repeat.\n\nEach item has a position called an **index**, starting at **0**. `scores[0]` is 90, `scores[1]` is 85. Negative indexes count from the end: `scores[-1]` is the last item. An index that is too large raises an `IndexError`.",
        analogy:
          "A list is a row of numbered lockers. The first locker is number 0, not 1. You can open any locker by its number, and you can add a new locker at the end.",
        professional:
          "API responses, database rows, and CSV records arrive as lists. Off-by-one index errors are among the most common junior bugs.",
      },
      {
        heading: "Changing a list, and visiting every item",
        body:
          "Lists are **mutable**: you can change them after creation.\n- `items.append(x)` adds x at the end.\n- `items.insert(i, x)` puts x at index i.\n- `items.remove(x)` removes the first x.\n- `items.pop()` removes and returns the last item.\n- `items.sort()` sorts in place; `sorted(items)` returns a new sorted list.\n- `x in items` checks membership.\n\nA for loop visits each item directly: `for item in items:` — no index needed.",
        professional:
          "Sorting and filtering lists drive dashboards, leaderboards, and search results. Prefer looping over items directly; use `enumerate(items)` when you also need the index.",
      },
    ],
    examples: [
      {
        title: "A task list in action",
        goal: "Create, change, inspect, and iterate a list.",
        code: `tasks = ["learn variables", "practise loops"]
tasks.append("build a project")
tasks[1] = "practise while loops"
print(tasks[0])
print(tasks[-1])
print(len(tasks))
print("build a project" in tasks)
for task in tasks:
    print("-", task)`,
        walkthrough: [
          { lines: "1", note: "A list with two strings, in order." },
          { lines: "2", note: "`append` adds the new task at the end." },
          { lines: "3", note: "Index 1 is the second item; it is replaced." },
          { lines: "4-5", note: "`tasks[0]` is the first item; `tasks[-1]` is the last." },
          { lines: "6-7", note: "`len` counts items; `in` checks membership." },
          { lines: "8-9", note: "The for loop runs once per item, in order." },
        ],
        output: `learn variables
build a project
3
True
- learn variables
- practise while loops
- build a project`,
        mistakes: [
          "Using curly braces `{}` instead of square brackets `[]`. `{}` creates a dictionary, not a list.",
          "Thinking `tasks[1]` is the first item. Indexing starts at 0.",
          "Writing `tasks[3]` on a 3-item list: valid indexes are 0, 1, 2.",
        ],
        improve: "Use clearer task wording and keep one job per line. If items need names too, Level 3 lesson 5 shows lists of dictionaries.",
        tryIt: "Add `tasks.remove(\"learn variables\")` before the loop and run again.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Read three shopping items, one per line, and store them in a list. Sort the list alphabetically, then print:\n\nItems: 3\n- item1\n- item2\n- item3\n\nExample run (inputs: milk, bread, apples):\nItems: 3\n- apples\n- bread\n- milk",
      requirements: [
        "Read three lines with `input()` and build a list.",
        "Sort the list with `.sort()`.",
        "Print the count line, then each item as `- item`.",
      ],
      starter: `items = []
# Read three items, add them to the list, then sort and print
`,
      solution: `items = []
for i in range(3):
    items.append(input())
items.sort()
print("Items:", len(items))
for item in items:
    print("-", item)`,
      hints: [
        "Inside a loop of 3 rounds, use `items.append(input())`.",
        "After the loop call `items.sort()`.",
        "Print `\"Items:\", len(items)` then loop to print `\"-\", item`.",
      ],
      tests: [
        { name: "milk, bread, apples", input: "milk\nbread\napples", expectedOutput: "Items: 3\n- apples\n- bread\n- milk" },
        { name: "Already sorted", input: "a\nb\nc", expectedOutput: "Items: 3\n- a\n- b\n- c" },
        { name: "Hidden check: unsorted", hidden: true, input: "zebra\napple\nmango", expectedOutput: "Items: 3\n- apple\n- mango\n- zebra" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Read five whole numbers, one per line, into a list. Print the largest, the smallest, and the sum:\n\nMax: 9\nMin: 2\nSum: 22\n\n(For inputs 4, 9, 2, 3, 4.)",
      requirements: [
        "Build a list of five integers.",
        "Use the built-in functions `max()`, `min()`, and `sum()` on the list.",
        "Print exactly three lines: Max, Min, Sum.",
      ],
      starter: `numbers = []
# Read five numbers into the list
`,
      solution: `numbers = []
for i in range(5):
    numbers.append(int(input()))
print("Max:", max(numbers))
print("Min:", min(numbers))
print("Sum:", sum(numbers))`,
      hints: [
        "Repeat 5 times: `numbers.append(int(input()))`.",
        "`max(numbers)`, `min(numbers)`, and `sum(numbers)` work directly on a list of numbers.",
        "Print each with its label: `print(\"Max:\", max(numbers))`.",
      ],
      tests: [
        { name: "4, 9, 2, 3, 4", input: "4\n9\n2\n3\n4", expectedOutput: "Max: 9\nMin: 2\nSum: 22" },
        { name: "Negative values", input: "-5\n-1\n-9\n-2\n-3", expectedOutput: "Max: -1\nMin: -9\nSum: -20" },
        { name: "Hidden check: all equal", hidden: true, input: "7\n7\n7\n7\n7", expectedOutput: "Max: 7\nMin: 7\nSum: 35" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `colors = ["red", "green", "blue"]
print(colors[1])
print(colors[-1])`,
        options: ["red then blue", "green then blue", "green then green", "An IndexError"],
        answer: 1,
        explain: "Index 1 is the second item, `green`. Index -1 is the last item, `blue`.",
      },
      {
        id: "q2",
        type: "bug",
        prompt: "Why does this code fail?",
        code: `names = ["Ada", "Grace", "Linus"]
print(names[3])`,
        options: [
          "The list is too short for a name",
          "Indexes start at 0, so the last valid index is 2",
          "Strings cannot be stored in lists",
          "`print` needs a loop for lists",
        ],
        answer: 1,
        explain: "A 3-item list has indexes 0, 1, and 2. `names[3]` raises an IndexError. Use `names[2]` or `names[-1]`.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Which call adds a value to the end of a list?",
        options: ["items.add(x)", "items.append(x)", "items.push(x)", "items.end(x)"],
        answer: 1,
        explain: "`.append(x)` adds one value at the end. `.add()` is for sets; `.push()` is not Python.",
      },
    ],
    remediation: {
      signs: ["IndexError", "Used {} for a list", "Confused index with position number"],
      analogy:
        "A list is like a street of houses numbered from 0. House 0 is the first house. The last house of a 3-house street is number 2 — or you can walk backwards and say \"minus one from the end\".",
      steps: [
        "Create `items = [10, 20, 30]` and print `len(items)`.",
        "Print `items[0]`, `items[1]`, `items[2]` one at a time.",
        "Try `items[-1]` to see the shortcut for the last item.",
      ],
      explainAgain:
        "Lists hold ordered values in square brackets. Indexing starts at 0; -1 means the last item. `append` adds, indexing changes, `remove` deletes. A for loop visits each item in order.",
      easier: {
        kind: "io",
        prompt: "Create the list `[3, 1, 2]`, sort it, and print it. Output must be exactly `[1, 2, 3]`.",
        requirements: ["Use a list and `.sort()`.", "Print the list itself."],
        starter: `numbers = [3, 1, 2]
`,
        solution: `numbers = [3, 1, 2]
numbers.sort()
print(numbers)`,
        hints: ["Call `numbers.sort()` then `print(numbers)`."],
        tests: [{ name: "Prints sorted list", input: "", expectedOutput: "[1, 2, 3]" }],
      },
    },
    recap: [
      "Lists are ordered, mutable collections written with `[]`.",
      "Indexing starts at 0; -1 is the last item; `len()` counts items.",
      "`append`, `insert`, `remove`, `pop`, `sort` change the list; `in` checks membership.",
    ],
    nextUp:
      "Lists can be cut into pieces. Next you will use slicing, and learn when an unchanging tuple is the safer choice.",
    jobContext:
      "Almost every API returns a list of records. Reading, sorting, and iterating lists is the most common Python task in backend and data work.",
  },

  // ------------------------------------------------------------------ l3-2
  {
    id: "l3-2",
    level: 3,
    order: 2,
    title: "Slicing, Tuples and Unpacking",
    tagline: "Take parts of sequences and protect values that must not change.",
    minutes: 20,
    xp: 50,
    concepts: ["slicing", "tuples", "unpacking", "immutability"],
    prerequisites: ["l3-1"],
    objectives: [
      "Take slices of lists and strings with start:stop:step.",
      "Create tuples and explain why they cannot be changed.",
      "Unpack tuples into variables, including swapping two variables.",
    ],
    connectsFrom:
      "You can index one item from a list. Often you need a range of items — the first three, the last two, every second item. Slicing does that. Sometimes values should not change at all; tuples protect them.",
    explain: [
      {
        heading: "Slicing: a piece of a sequence",
        body:
          "A **slice** takes a part of a list or string with `sequence[start:stop:step]`. The start index is included and the stop index is **excluded**, just like `range`. Every part is optional: `items[:3]` takes the first three, `items[2:]` takes from index 2 to the end, `items[-2:]` takes the last two, `items[::2]` takes every second item, and `items[::-1]` reverses the sequence.\n\nA slice returns a **new** list (or string); the original is not changed.",
        analogy:
          "Slicing is cutting a loaf of bread. `start` is where you put the knife, `stop` is where the cut ends (that slice is not included), and `step` is how thick each slice is.",
        professional:
          "Pagination (\"first 10 results\"), previews, and windowed processing use slices. Reversing with `[::-1]` is a common, readable idiom.",
      },
      {
        heading: "Tuples: fixed records, unpacked by name",
        body:
          "A **tuple** is an ordered collection written with parentheses: `point = (3, 5)`. Like a list it supports indexing and `len`, but it is **immutable** — you cannot change, add, or remove items after creation. Trying `point[0] = 9` raises a TypeError.\n\n**Unpacking** assigns the items to several variables at once: `x, y = point`. It also swaps two variables cleanly: `a, b = b, a`.\n\nUse a tuple when the number of items is fixed and the values belong together, for example coordinates, a database row, or a function returning two results.",
        professional:
          "Tuples signal intent: \"these values belong together and should not change.\" They are used for coordinates, configuration pairs, and multiple return values from functions (Level 4).",
      },
    ],
    examples: [
      {
        title: "Slicing a list",
        goal: "See which items each slice returns.",
        code: `numbers = [10, 20, 30, 40, 50]
print(numbers[1:4])
print(numbers[:2])
print(numbers[-2:])
print(numbers[::2])
numbers[0] = 99
print(numbers)`,
        walkthrough: [
          { lines: "2", note: "From index 1 up to (not including) index 4: 20, 30, 40." },
          { lines: "3", note: "From the start up to index 2: 10, 20." },
          { lines: "4", note: "The last two items: 40, 50." },
          { lines: "5", note: "Every second item, starting at index 0: 10, 30, 50." },
          { lines: "6-7", note: "Lists are mutable, so index 0 can be replaced. A tuple could not do this." },
        ],
        output: `[20, 30, 40]
[10, 20]
[40, 50]
[10, 30, 50]
[99, 20, 30, 40, 50]`,
        mistakes: [
          "Expecting the stop index to be included: `numbers[1:4]` stops before index 4.",
          "Forgetting that slices copy. Changing the slice does not change the original list.",
        ],
        improve: "Name slices when they mean something: `latest_three = results[-3:]`.",
        tryIt: "Print `numbers[::-1]` and `numbers[1:5:2]`. Predict both first.",
      },
      {
        title: "Tuple unpacking and a clean swap",
        goal: "Store a fixed pair and exchange values.",
        code: `point = (3, 5)
x, y = point
print(f"x={x}, y={y}")
a = "first"
b = "second"
a, b = b, a
print(a, b)`,
        walkthrough: [
          { lines: "1", note: "A tuple with two values. Parentheses group it." },
          { lines: "2", note: "Unpacking: `x` gets 3, `y` gets 5 in one step." },
          { lines: "4-7", note: "`a, b = b, a` evaluates the right side first and then assigns. No temporary variable needed." },
        ],
        output: `x=3, y=5
second first`,
        mistakes: [
          "Trying to change a tuple: `point[0] = 10` raises TypeError because tuples are immutable.",
          "Creating a one-item tuple without a comma: `(5)` is just the number 5; the tuple is `(5,)`.",
        ],
        improve: "Unpacking gives values meaningful names right where you need them: `latitude, longitude = coordinates`.",
        tryIt: "Add `print(len(point))` and try unpacking a three-item tuple into two variables to see the error.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Start with the list `numbers = [5, 10, 15, 20, 25, 30]`. Read two integers `start` and `end`, and print the slice `numbers[start:end]` in the format `Slice: [...]`.\n\nExample run (inputs: 1, 4):\nSlice: [10, 15, 20]",
      requirements: ["Read start and end as integers.", "Use slicing on the list.", "Print exactly `Slice:` followed by the sliced list."],
      starter: `numbers = [5, 10, 15, 20, 25, 30]
start = int(input())
end = int(input())
`,
      solution: `numbers = [5, 10, 15, 20, 25, 30]
start = int(input())
end = int(input())
print("Slice:", numbers[start:end])`,
      hints: [
        "Slicing syntax is `numbers[start:end]`.",
        "Print the label and the slice together: `print(\"Slice:\", numbers[start:end])`.",
      ],
      tests: [
        { name: "1 to 4", input: "1\n4", expectedOutput: "Slice: [10, 15, 20]" },
        { name: "0 to 2", input: "0\n2", expectedOutput: "Slice: [5, 10]" },
        { name: "Hidden check: negative start", hidden: true, input: "-2\n6", expectedOutput: "Slice: [25, 30]" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Read an integer n, then read n integers into a list. Swap the first and last items using tuple assignment (`items[0], items[-1] = items[-1], items[0]`). Print the list as `Swapped: [...]`.\n\nExample run (inputs: 4, 1, 2, 3, 4):\nSwapped: [4, 2, 3, 1]",
      requirements: ["Read n, then n integers into a list.", "Swap first and last with tuple assignment.", "Print `Swapped:` followed by the list."],
      starter: `n = int(input())
items = []
# Read n numbers, swap first and last, print the result
`,
      solution: `n = int(input())
items = []
for i in range(n):
    items.append(int(input()))
items[0], items[-1] = items[-1], items[0]
print("Swapped:", items)`,
      hints: [
        "Read n numbers with a loop: `items.append(int(input()))`.",
        "The swap is one line: `items[0], items[-1] = items[-1], items[0]`.",
        "Print `print(\"Swapped:\", items)`.",
      ],
      tests: [
        { name: "1, 2, 3, 4", input: "4\n1\n2\n3\n4", expectedOutput: "Swapped: [4, 2, 3, 1]" },
        { name: "Two items", input: "2\n7\n9", expectedOutput: "Swapped: [9, 7]" },
        { name: "Hidden check: single item", hidden: true, input: "1\n5", expectedOutput: "Swapped: [5]" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this print?",
        code: `data = [1, 2, 3, 4, 5]
print(data[1:3])`,
        options: ["[1, 2, 3]", "[2, 3]", "[2, 3, 4]", "[1, 2]"],
        answer: 1,
        explain: "Start index 1 is included (value 2); stop index 3 is excluded. Result: [2, 3].",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this print?",
        code: `word = "python"
print(word[::-1])`,
        options: ["python", "nohtyp", "htyp", "p"],
        answer: 1,
        explain: "A step of -1 walks backwards through the string, so it reverses: nohtyp.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "Why does this code fail?",
        code: `size = (800, 600)
size[0] = 1024`,
        options: [
          "800 is not a valid width",
          "Tuples are immutable, so items cannot be reassigned",
          "Tuples must contain strings",
          "The index should be 1",
        ],
        answer: 1,
        explain: "Tuple items cannot be changed after creation. Use a list if the values must change, or create a new tuple.",
      },
      {
        id: "q4",
        type: "predict",
        prompt: "What does this print?",
        code: `a, b = (10, 20)
a, b = b, a
print(a, b)`,
        options: ["10 20", "20 10", "20 20", "An error"],
        answer: 1,
        explain: "The right side is evaluated first as (20, 10), then unpacked. Tuple assignment swaps the values.",
      },
    ],
    remediation: {
      signs: ["Included stop index in slice", "Tried to change tuple", "Off-by-one slices"],
      analogy:
        "A slice is a lift ride: you get in at floor `start` and get out just before floor `stop`. You never reach the stop floor yourself.",
      steps: [
        "For `items[a:b]`, write down the indexes under each item: 0, 1, 2, 3.",
        "Circle index `a` (included). Circle index `b` and cross it out (excluded).",
        "Count the circled items and compare with the printed slice.",
      ],
      explainAgain:
        "`seq[start:stop:step]` returns a new sequence from start up to stop (not including stop). Omitted parts mean from the beginning, to the end, or step 1. Tuples are immutable ordered pairs or groups; unpack them with `x, y = pair`.",
      easier: {
        kind: "io",
        prompt: "Create `pair = (4, 9)`, unpack it into `a` and `b`, and print `a` then `b` on separate lines.",
        requirements: ["Use a tuple and unpacking.", "Print 4 then 9."],
        starter: `pair = (4, 9)
`,
        solution: `pair = (4, 9)
a, b = pair
print(a)
print(b)`,
        hints: ["`a, b = pair`, then print a and b."],
        tests: [{ name: "Prints 4 and 9", input: "", expectedOutput: "4\n9" }],
      },
    },
    recap: [
      "Slices use `start:stop:step`; stop is excluded; slices copy.",
      "Tuples are immutable ordered collections, written with `()`.",
      "Unpacking assigns multiple variables at once and swaps values cleanly.",
    ],
    nextUp:
      "Lists find items by position. Often you want to find a value by a name, like a phone book. That is a dictionary — the most used data structure in Python.",
    jobContext:
      "Pagination, reverse views, and window operations use slicing. Tuples appear in database rows, coordinates, and function return values.",
  },

  // ------------------------------------------------------------------ l3-3
  {
    id: "l3-3",
    level: 3,
    order: 3,
    title: "Dictionaries: Looking Things Up by Key",
    tagline: "Store labelled data and retrieve it by name.",
    minutes: 22,
    xp: 55,
    concepts: ["dictionaries", "keys and values", "get()", "iteration over items"],
    prerequisites: ["l3-2"],
    objectives: [
      "Create dictionaries and look up values by key.",
      "Add and update entries.",
      "Use get() to handle missing keys safely.",
      "Iterate over keys, values, and key-value pairs.",
    ],
    connectsFrom:
      "With a list you find a value by its position. But in a phone book you search by name, not by row number. A dictionary maps keys to values, so you can look up data by what it means.",
    explain: [
      {
        heading: "Keys map to values",
        body:
          "A **dictionary** stores pairs of **key** and **value** inside curly braces: `phone = {\"Ada\": \"555-0101\", \"Grace\": \"555-0102\"}`. You look up a value with its key: `phone[\"Ada\"]`. Keys must be unique and immutable (strings and numbers are common).\n\nAssigning to an existing key updates the value; assigning to a new key adds it: `phone[\"Linus\"] = \"555-0103\"`. Asking for a key that does not exist raises a `KeyError`.",
        analogy:
          "A dictionary is a labelled filing cabinet. Each drawer has a label (the key) and contains one folder (the value). You do not count drawers; you read the label and open that drawer.",
        professional:
          "JSON objects from APIs become dictionaries in Python. User records, configuration settings, and counts are almost always dictionaries.",
      },
      {
        heading: "Missing keys, membership, and loops",
        body:
          "- `d.get(key)` returns the value or `None` when missing.\n- `d.get(key, default)` returns `default` instead of failing — ideal for counters: `counts[word] = counts.get(word, 0) + 1`.\n- `key in d` checks whether the key exists.\n- `del d[key]` or `d.pop(key)` removes an entry.\n- `for k, v in d.items():` visits every pair; `d.keys()` and `d.values()` give just one side.\n\nDictionaries keep insertion order (since Python 3.7), so looping preserves the order in which keys were added.",
        professional:
          "Counting occurrences with `get(word, 0) + 1` is a classic interview solution and a real technique for logs, tags, and analytics.",
      },
    ],
    examples: [
      {
        title: "Building and reading a score table",
        goal: "Look up, add, update, and loop over a dictionary.",
        code: `scores = {"Ada": 92, "Grace": 85}
print(scores["Ada"])
scores["Linus"] = 78
scores["Grace"] = 88
print(scores.get("Margaret", 0))
for name, score in scores.items():
    print(f"{name}: {score}")`,
        walkthrough: [
          { lines: "1", note: "A dictionary with two entries: keys are names, values are scores." },
          { lines: "2", note: "Look up by key. Prints 92." },
          { lines: "3", note: "A new key adds a new entry." },
          { lines: "4", note: "An existing key gets a new value: 88." },
          { lines: "5", note: "`get` with a default returns 0 for a missing key instead of raising KeyError." },
          { lines: "6-7", note: "`.items()` gives both key and value in each round, in insertion order." },
        ],
        output: `92
0
Ada: 92
Grace: 88
Linus: 78`,
        mistakes: [
          "Using `scores[\"Margaret\"]` for a missing key: KeyError. Use `.get()` when a key may be absent.",
          "Thinking `for name in scores:` gives values. It gives keys; use `.values()` for values.",
          "Using a list as a key: keys must be immutable (strings, numbers, tuples).",
        ],
        improve: "Use descriptive keys and keep value types consistent (all ints here), so other code can rely on them.",
        tryIt: "Add a new student, then print `scores.get(\"Ada\")` and `len(scores)`.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Read three product names and their prices (whole numbers), alternating: name, price, name, price, name, price. Store them in a dictionary. Then print each as `name: price` in insertion order, followed by `Total: N`.\n\nExample run (inputs: book, 10, pen, 2, bag, 15):\nbook: 10\npen: 2\nbag: 15\nTotal: 27",
      requirements: ["Use a dictionary for the products.", "Read three pairs with a loop or repeated input().", "Prices are integers.", "Print entries, then the total."],
      starter: `products = {}
# Read 3 name/price pairs, then print the entries and the total
`,
      solution: `products = {}
for i in range(3):
    name = input()
    price = int(input())
    products[name] = price
for name, price in products.items():
    print(f"{name}: {price}")
print("Total:", sum(products.values()))`,
      hints: [
        "Inside a 3-round loop: `name = input()` then `price = int(input())`, then `products[name] = price`.",
        "Print each pair with `for name, price in products.items():`.",
        "`sum(products.values())` adds all prices.",
      ],
      tests: [
        { name: "book, pen, bag", input: "book\n10\npen\n2\nbag\n15", expectedOutput: "book: 10\npen: 2\nbag: 15\nTotal: 27" },
        { name: "Zero prices", input: "a\n0\nb\n0\nc\n0", expectedOutput: "a: 0\nb: 0\nc: 0\nTotal: 0" },
        { name: "Hidden check: large numbers", hidden: true, input: "x\n100\ny\n200\nz\n300", expectedOutput: "x: 100\ny: 200\nz: 300\nTotal: 600" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "A shop has this stock (do not change it):\n`stock = {\"apple\": 10, \"banana\": 5, \"pear\": 0}`\n\nRead an item name. If the item exists in stock, print `item: count`. Otherwise print `item: not stocked`.\n\nExample runs:\ninput `apple` → `apple: 10`\ninput `pear` → `pear: 0`\ninput `kiwi` → `kiwi: not stocked`",
      requirements: ["Use the given `stock` dictionary.", "Check membership with `in`.", "Print exactly one line.", "Matching is case-sensitive: `Apple` is not stocked."],
      starter: `stock = {"apple": 10, "banana": 5, "pear": 0}
item = input()
`,
      solution: `stock = {"apple": 10, "banana": 5, "pear": 0}
item = input()
if item in stock:
    print(f"{item}: {stock[item]}")
else:
    print(f"{item}: not stocked")`,
      hints: [
        "Use `if item in stock:` to test whether the key exists.",
        "Then `print(f\"{item}: {stock[item]}\")` inside the if, and the not-stocked message in else.",
      ],
      tests: [
        { name: "apple", input: "apple", expectedOutput: "apple: 10" },
        { name: "pear (zero stock still exists)", input: "pear", expectedOutput: "pear: 0" },
        { name: "kiwi", input: "kiwi", expectedOutput: "kiwi: not stocked" },
        { name: "Hidden check: case-sensitive", hidden: true, input: "Apple", expectedOutput: "Apple: not stocked" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this print?",
        code: `person = {"name": "Ada", "age": 36}
person["age"] = 37
person["city"] = "London"
print(len(person))`,
        options: ["2", "3", "4", "An error"],
        answer: 1,
        explain: "Updating `age` keeps 2 keys; adding `city` adds a third entry. The dictionary has 3 keys.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this print?",
        code: `scores = {"Ada": 92}
print(scores.get("Grace", 0))`,
        options: ["KeyError", "None", "0", "92"],
        answer: 2,
        explain: "`get` returns the default value 0 when the key is missing. It does not raise KeyError.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "This code should count how many times each word appears but crashes on the second word. What is the bug?",
        code: `counts = {}
for word in ["cat", "dog", "cat"]:
    counts[word] = counts[word] + 1`,
        options: [
          "Dictionaries cannot store numbers",
          "The first time a word is seen, the key is missing — use `counts.get(word, 0) + 1`",
          "The loop should start at 1",
          "`word` must be a number",
        ],
        answer: 1,
        explain: "`counts[word]` raises KeyError for a new word. `counts.get(word, 0)` returns 0 for missing keys, so the counter starts correctly.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which dictionary method checks membership and returns a default value if the key is missing? (Method name only.)",
        accepted: ["get", "get()", ".get", ".get()"],
        explain: "`.get(key, default)` returns the value if present, otherwise the default (None if not given).",
      },
    ],
    remediation: {
      signs: ["KeyError", "Iterated dict without .items()", "Tried to index dict with a number"],
      analogy:
        "A dictionary is a contact list on a phone: you tap a name (key) and the number (value) appears. You never count how many contacts are above it. If the name is not there, the phone shows nothing — that is `.get`.",
      steps: [
        "Create a tiny dict with two keys and print one value by its key.",
        "Print `d.get(\"missing\", \"not found\")` to see the safe lookup.",
        "Loop with `for k, v in d.items(): print(k, v)`.",
      ],
      explainAgain:
        "Dictionaries map keys to values with `{key: value}`. Look up with `d[key]`; use `d.get(key, default)` when unsure. Add or update by assignment. `in` checks keys. `.items()` loops over pairs.",
      easier: {
        kind: "io",
        prompt: "Create `ages = {\"Ada\": 36, \"Grace\": 85}` and print `ages[\"Grace\"]`. Output must be `85`.",
        requirements: ["Use the dictionary.", "Print the value for Grace."],
        starter: `ages = {"Ada": 36, "Grace": 85}
`,
        solution: `ages = {"Ada": 36, "Grace": 85}
print(ages["Grace"])`,
        hints: ["Look up the key: `ages[\"Grace\"]`."],
        tests: [{ name: "Prints 85", input: "", expectedOutput: "85" }],
      },
    },
    recap: [
      "Dictionaries map unique keys to values: `{\"key\": value}`.",
      "`d[key]` raises KeyError if missing; `d.get(key, default)` is safe.",
      "Add or update by assignment; `in` checks keys; `.items()` iterates pairs.",
    ],
    nextUp:
      "Lists and dictionaries cover most needs. Next you will meet sets, which guarantee uniqueness, and learn how to choose the right structure for a problem.",
    jobContext:
      "JSON from every API is dictionaries and lists. Counting with `.get`, reading config with dict lookups, and building response objects are daily tasks.",
  },

  // ------------------------------------------------------------------ l3-4
  {
    id: "l3-4",
    level: 3,
    order: 4,
    title: "Sets and Choosing the Right Structure",
    tagline: "Remove duplicates, compare groups, and pick the right container.",
    minutes: 18,
    xp: 50,
    concepts: ["sets", "uniqueness", "set operations", "choosing data structures"],
    prerequisites: ["l3-3"],
    objectives: [
      "Create sets and explain how they prevent duplicates.",
      "Use union, intersection, and difference.",
      "Choose list, tuple, dict, or set for a given problem and explain why.",
    ],
    connectsFrom:
      "You know lists (order matters, duplicates allowed) and dictionaries (lookup by key). Sometimes you only care whether something is present, and duplicates are noise. A set solves that.",
    explain: [
      {
        heading: "Sets: unique items, fast membership",
        body:
          "A **set** is an unordered collection of **unique** values. Create one with curly braces and values only: `tags = {\"python\", \"beginner\"}` — or `set(list)` to remove duplicates from a list. Adding an existing value changes nothing. Printing a set shows elements in an internal order you must not rely on; use `sorted(set)` when output must be stable.\n\nMembership tests (`x in my_set`) are very fast even for large collections. Use `len()` for the size, `.add(x)` to insert, `.discard(x)` to remove safely.",
        analogy:
          "A set is a bag of unique key cards: if you drop in a card that is already there, the bag just keeps the one. Asking 'is this card in the bag?' is instant because each card only exists once.",
        professional:
          "Sets remove duplicate emails, find users who appear in two lists, and speed up lookups against large reference lists.",
      },
      {
        heading: "Comparing groups with set operations",
        body:
          "Sets support maths operations: `a | b` (**union**) contains everything from both; `a & b` (**intersection**) contains only common items; `a - b` (**difference**) contains items in `a` that are not in `b`.\n\nA warning: `{}` creates an empty **dictionary**, not a set. Use `set()` for an empty set.",
        professional:
          "Reconciling two imports, finding duplicated customers, and computing permissions are real uses of intersections and differences.",
      },
      {
        heading: "Choosing a data structure",
        body:
          "- **List**: order matters, items can repeat, you change it often. Default choice for sequences.\n- **Tuple**: fixed group of values that never changes, such as coordinates.\n- **Dictionary**: you look up values by a meaningful key, such as a name or ID.\n- **Set**: you care about uniqueness or fast membership, not order.\n\nAsk: Do I need order? Do I need duplicates? Do I search by position, by key, or by presence? The answers point to the structure.",
        analogy:
          "A list is a queue with positions. A tuple is a sealed envelope with a fixed set of items. A dictionary is a labelled filing cabinet. A set is a guest list at the door: each name appears once, and the bouncer only checks whether you are on it.",
        professional:
          "Choosing the right structure early avoids slow code and tangled logic later. Interviewers often ask you to justify your choice.",
      },
    ],
    examples: [
      {
        title: "Sets at work",
        goal: "Remove duplicates and compare two groups.",
        code: `tags = {"python", "beginner", "python"}
print(len(tags))
tags.add("practice")
print("practice" in tags)

a = {1, 2, 3}
b = {2, 3, 4}
print(sorted(a & b))
print(sorted(a | b))
print(sorted(a - b))`,
        walkthrough: [
          { lines: "1", note: "The duplicate `python` is kept only once, so the set has 2 items." },
          { lines: "2", note: "`len` prints 2." },
          { lines: "3-4", note: "`add` inserts a new element; `in` tests membership." },
          { lines: "6-7", note: "Two sets of numbers." },
          { lines: "8", note: "Intersection: items in both sets → [2, 3]. `sorted` is used so the printed order is predictable." },
          { lines: "9", note: "Union: everything from both → [1, 2, 3, 4]." },
          { lines: "10", note: "Difference: in `a` but not `b` → [1]." },
        ],
        output: `2
True
[2, 3]
[1, 2, 3, 4]
[1]`,
        mistakes: [
          "Expecting set output in a particular order. Sets are unordered; sort them before printing when order matters.",
          "Writing `empty = {}` for an empty set. That is a dictionary. Use `set()`.",
        ],
        improve: "Use `sorted(a & b)` whenever a set is displayed to a user, so the output is stable.",
        tryIt: "Add `print(sorted(set([\"b\", \"a\", \"b\"])))` to see deduplication in action.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Read a line of words separated by spaces. Print how many unique words there are, then the unique words sorted alphabetically on one line, separated by single spaces.\n\nExample run (input: to be or not to be):\nUnique: 4\nbe not or to",
      requirements: ["Read one line with `input()`. Use `.split()` to get the words.", "Use a set to remove duplicates.", "Print `Unique: N`, then the sorted unique words joined by spaces."],
      starter: `words = input().split()
# Make a set of unique words, then print the count and sorted words
`,
      solution: `words = input().split()
unique = set(words)
print("Unique:", len(unique))
print(" ".join(sorted(unique)))`,
      hints: [
        "`input().split()` turns the line into a list of words.",
        "`set(words)` removes duplicates. `sorted(unique)` gives a sorted list.",
        "Join with `\" \".join(sorted(unique))`.",
      ],
      tests: [
        { name: "to be or not to be", input: "to be or not to be", expectedOutput: "Unique: 4\nbe not or to" },
        { name: "All unique", input: "red blue green", expectedOutput: "Unique: 3\nblue green red" },
        { name: "Hidden check: all the same", hidden: true, input: "go go go", expectedOutput: "Unique: 1\ngo" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Read two lines of comma-separated skills. Print the skills that appear in both lines, sorted, in the format `Common: a, b`.\n\nExample run (inputs: python,sql,git and sql,python,testing):\nCommon: python, sql",
      requirements: ["Split each line with `.split(\",\")`.", "Use sets and intersection `&`.", "Print `Common:` followed by the sorted common skills joined with `\", \"`."],
      starter: `first = set(input().split(","))
second = set(input().split(","))
`,
      solution: `first = set(input().split(","))
second = set(input().split(","))
common = first & second
print("Common: " + ", ".join(sorted(common)))`,
      hints: [
        "Intersection is `first & second`.",
        "`sorted(common)` is a list; join it with `\", \".join(...)`.",
        "Print `\"Common: \" + \", \".join(sorted(common))`.",
      ],
      tests: [
        { name: "python and sql in common", input: "python,sql,git\nsql,python,testing", expectedOutput: "Common: python, sql" },
        { name: "One common skill", input: "git,sql\ngit", expectedOutput: "Common: git" },
        { name: "Hidden check: none in common", hidden: true, input: "python\nsql", expectedOutput: "Common: " },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this print?",
        code: `s = {1, 2, 2, 3, 3, 3}\nprint(len(s))`,
        options: ["3", "6", "1", "2"],
        answer: 0,
        explain: "Sets keep only unique values: 1, 2, and 3. `len` is 3.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What does `type({})` return?",
        options: ["set", "list", "dict", "tuple"],
        answer: 2,
        explain: "Empty curly braces create an empty dictionary. For an empty set, write `set()`.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this print?",
        code: `a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a - b))`,
        options: ["[1]", "[4]", "[2, 3]", "[1, 4]"],
        answer: 0,
        explain: "Difference keeps items in `a` that are not in `b`. Only 1 qualifies.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "You need to store a user's id → email address so you can find the email by id. Which structure fits best?",
        options: ["A list, because emails should be in order", "A tuple, because ids never change", "A dictionary, because you look up a value by a key", "A set, because every user is unique"],
        answer: 2,
        explain: "Lookup by a meaningful key is exactly what a dictionary does. A set of emails would not link the id to the email.",
      },
    ],
    remediation: {
      signs: ["Expected set order", "Used {} for empty set", "Confused union and intersection"],
      analogy:
        "Two guest lists: the union is everyone invited to either party. The intersection is the people invited to both parties. The difference is the guests on the first list who were not invited to the second.",
      steps: [
        "Write two small sets with numbers on paper: a = {1, 2}, b = {2, 3}.",
        "Predict each result: union has everything, intersection only shared items, difference only in a.",
        "Check with Python and `sorted()` so the order is stable.",
      ],
      explainAgain:
        "Sets store unique items and are unordered. `|` joins, `&` finds common items, `-` removes items found in the second set. Lists keep order, tuples are fixed, dictionaries look up by key, sets check uniqueness.",
      easier: {
        kind: "io",
        prompt: "Create a set from the list `[1, 2, 2, 3]` and print its size. Output must be `3`.",
        requirements: ["Use `set()`.", "Print the length."],
        starter: `numbers = [1, 2, 2, 3]\n`,
        solution: `numbers = [1, 2, 2, 3]\nprint(len(set(numbers)))`,
        hints: ["`len(set(numbers))` gives the number of unique values."],
        tests: [{ name: "Prints 3", input: "", expectedOutput: "3" }],
      },
    },
    recap: [
      "Sets store unique, unordered items; create them with `{...}` or `set(iterable)`.",
      "`|` union, `&` intersection, `-` difference; sort before printing.",
      "List = order, tuple = fixed, dict = lookup by key, set = uniqueness and membership.",
    ],
    nextUp:
      "Real data nests these structures inside each other: lists of dictionaries from an API, dictionaries of lists for reports. Next you will access nested data and write comprehensions to transform it.",
    jobContext:
      "Deduplicating email lists, matching records across exports, and fast membership checks are everyday data tasks. Justifying your data structure choice is a common interview question.",
  },

  // ------------------------------------------------------------------ l3-5
  {
    id: "l3-5",
    level: 3,
    order: 5,
    title: "Nested Data and Comprehensions",
    tagline: "Read real API-shaped data and transform it in one line.",
    minutes: 22,
    xp: 60,
    concepts: ["nested data", "enumerate", "list comprehensions", "dict comprehensions"],
    prerequisites: ["l3-4"],
    objectives: [
      "Access values inside lists of dictionaries.",
      "Use enumerate() when you need both index and value.",
      "Write list and dict comprehensions with an optional filter.",
    ],
    connectsFrom:
      "You know lists, dictionaries, and sets separately. Real data combines them: a list of users where each user is a dictionary. Comprehensions build on the loops you mastered in Level 2 to transform collections.",
    explain: [
      {
        heading: "Data inside data",
        body:
          "A **nested structure** puts lists and dictionaries inside each other. A list of dictionaries is the shape of almost every API response:[br]`students = [{\"name\": \"Ada\", \"score\": 92}, {\"name\": \"Grace\", \"score\": 85}]`[br]Reach inside step by step: `students[0]` is the first dictionary; `students[0][\"name\"]` is `\"Ada\"`. Combine loops with lookups: `for student in students: print(student[\"name\"])`.\n\nWhen a value might be missing, use `.get()` at each level.",
        analogy:
          "Nested data is a filing box (list) that holds folders (dictionaries), and each folder holds labelled papers (values). You open the box, pick a folder by position, then pick a paper by label.",
        professional:
          "JSON responses, MongoDB documents, and configuration files are nested structures. Reading them safely with `.get()` prevents crashes on incomplete data.",
      },
      {
        heading: "Comprehensions: build a collection in one line",
        body:
          "A **list comprehension** builds a list from a loop in one expression:[br]`squares = [n * n for n in range(5)]` → `[0, 1, 4, 9, 16]`[br]Add an `if` to filter:[br]`evens = [n for n in range(10) if n % 2 == 0]`[br]A **dict comprehension** does the same for dictionaries:[br]`lengths = {word: len(word) for word in [\"py\", \"code\"]}` → `{\"py\": 2, \"code\": 4}`[br]Use comprehensions for short, clear transformations. If the logic needs comments or several conditions, use a normal loop instead — readability wins.",
        professional:
          "Extracting fields from API records and reshaping data for reports are done with comprehensions all the time. Keep them short enough for a reviewer to read at a glance.",
      },
      {
        heading: "enumerate: index and value together",
        body:
          "When you need the position as well as the item, use `for index, item in enumerate(items):`. Numbering starts at 0. `enumerate(items, start=1)` starts at 1, which is handy for human-readable lists. Building indexes by hand with a counter is error-prone; `enumerate` is the standard tool.",
        professional:
          "Numbered reports, ranking tables, and debugging loops use enumerate. It removes a whole class of counter bugs.",
      },
    ],
    examples: [
      {
        title: "A list of dictionaries",
        goal: "Loop over records and extract fields with comprehensions.",
        code: `students = [
    {"name": "Ada", "score": 92},
    {"name": "Grace", "score": 85},
    {"name": "Linus", "score": 78},
]
for student in students:
    print(f"{student['name']}: {student['score']}")

names = [s["name"] for s in students]
passed = [s["name"] for s in students if s["score"] >= 85]
print(names)
print(passed)`,
        walkthrough: [
          { lines: "1-5", note: "A list containing three dictionaries. Each dictionary has the same keys." },
          { lines: "6-7", note: "The loop visits each dictionary. `student['name']` reads a value by key from the current record." },
          { lines: "9", note: "List comprehension: build a new list of names from all records." },
          { lines: "10", note: "The `if` filters records before taking the name: only scores of 85 or more." },
          { lines: "11-12", note: "Prints `[\"Ada\", \"Grace\", \"Linus\"]` then `[\"Ada\", \"Grace\"]`." },
        ],
        output: `Ada: 92\nGrace: 85\nLinus: 78\n['Ada', 'Grace', 'Linus']\n['Ada', 'Grace']`,
        mistakes: [
          "Writing `student[\"name\"]` with single quotes inside a single-quoted f-string... Python 3.12+ allows it, but older versions need different quotes. Use double quotes for the dictionary key to be safe everywhere.",
          "Forgetting the closing bracket in nested indexing: count your `[` and `]` carefully.",
          "Building complex comprehensions with several conditions. Use a normal loop when it stops being obvious.",
        ],
        improve: "Use `.get(\"score\", 0)` in the filter if some records might lack a score.",
        tryIt: "Add a fourth student and print the average score with `sum(s[\"score\"] for s in students) / len(students)`.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Use this data in your program (copy it exactly):\n`students = [{\"name\": \"Ada\", \"score\": 92}, {\"name\": \"Grace\", \"score\": 85}, {\"name\": \"Linus\", \"score\": 78}, {\"name\": \"Margaret\", \"score\": 80}]`\n\nPrint two lines:\n- Names of students with score 80 or more, comma-separated\n- The average score with two decimals\n\nExpected output:\nAbove 80: Ada, Grace, Margaret\nAverage: 83.75",
      requirements: ["Build the list of names with a list comprehension that filters `score >= 80`.", "Join the names with `\", \"`.", "Compute the average with `sum(...) / len(students)` and format with `:.2f`."],
      starter: `students = [
    {"name": "Ada", "score": 92},
    {"name": "Grace", "score": 85},
    {"name": "Linus", "score": 78},
    {"name": "Margaret", "score": 80},
]
# Names with score >= 80, then the average
`,
      solution: `students = [
    {"name": "Ada", "score": 92},
    {"name": "Grace", "score": 85},
    {"name": "Linus", "score": 78},
    {"name": "Margaret", "score": 80},
]
high = [s["name"] for s in students if s["score"] >= 80]
print("Above 80:", ", ".join(high))
average = sum(s["score"] for s in students) / len(students)
print(f"Average: {average:.2f}")`,
      hints: [
        "`[s[\"name\"] for s in students if s[\"score\"] >= 80]` produces the filtered names.",
        "Join them: `\", \".join(high)`.",
        "Average: `sum(s[\"score\"] for s in students) / len(students)`, formatted with `{average:.2f}`.",
      ],
      tests: [
        { name: "Prints filtered names and average", input: "", expectedOutput: "Above 80: Ada, Grace, Margaret\nAverage: 83.75" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Use this product data:\n`products = [{\"name\": \"book\", \"price\": 10.0}, {\"name\": \"pen\", \"price\": 2.5}, {\"name\": \"bag\", \"price\": 20.0}]`\n\nBuild a dictionary with a **dict comprehension** that maps each name to its price plus 10% tax. Print each pair as `name: price` with two decimals, then print the total of the taxed prices with two decimals.\n\nExpected output:\nbook: 11.00\npen: 2.75\nbag: 22.00\nTotal: 35.75",
      requirements: ["Use a dict comprehension: `{p[\"name\"]: p[\"price\"] * 1.1 for p in products}`.", "Print entries with `f\"{name}: {value:.2f}\"`.", "Print the total of the dictionary values with two decimals."],
      starter: `products = [
    {"name": "book", "price": 10.0},
    {"name": "pen", "price": 2.5},
    {"name": "bag", "price": 20.0},
]
`,
      solution: `products = [
    {"name": "book", "price": 10.0},
    {"name": "pen", "price": 2.5},
    {"name": "bag", "price": 20.0},
]
taxed = {p["name"]: p["price"] * 1.1 for p in products}
for name, price in taxed.items():
    print(f"{name}: {price:.2f}")
print(f"Total: {sum(taxed.values()):.2f}")`,
      hints: [
        "The dict comprehension is `{p[\"name\"]: p[\"price\"] * 1.1 for p in products}`.",
        "Loop over `taxed.items()` to print `name: price` with `{price:.2f}`.",
        "Total is `sum(taxed.values())`, formatted as `Total: {total:.2f}`.",
      ],
      tests: [
        { name: "Prints taxed prices and total", input: "", expectedOutput: "book: 11.00\npen: 2.75\nbag: 22.00\nTotal: 35.75" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this print?",
        code: `squares = [n * n for n in range(4)]\nprint(squares)`,
        options: ["[0, 1, 4, 9]", "[1, 4, 9, 16]", "[0, 1, 2, 3]", "[1, 2, 3, 4]"],
        answer: 0,
        explain: "range(4) gives 0, 1, 2, 3. Their squares are 0, 1, 4, 9.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this print?",
        code: `data = {"user": {"name": "Ada", "roles": ["admin", "editor"]}}\nprint(data["user"]["roles"][1])`,
        options: ["admin", "editor", "roles", "KeyError"],
        answer: 1,
        explain: "`data[\"user\"]` gives the inner dictionary; `[\"roles\"]` gives the list; index 1 is the second item: `editor`.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this print?",
        code: `evens = [n for n in range(10) if n % 2 == 0]\nprint(len(evens))`,
        options: ["4", "5", "6", "10"],
        answer: 1,
        explain: "Even numbers below 10: 0, 2, 4, 6, 8 → five values.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which built-in function gives both the index and the value while looping? (Name only.)",
        accepted: ["enumerate", "enumerate()"],
        explain: "`for i, item in enumerate(items):` provides position and item together.",
      },
    ],
    remediation: {
      signs: ["Bracket confusion in nested data", "Comprehension syntax errors", "Tried to use a comprehension where a loop is clearer"],
      analogy:
        "Reading nested data is like giving directions: \"third building, second floor, room labelled kitchen\". Each index or key takes you one level deeper. Write each step separately if the one-liner feels confusing.",
      steps: [
        "Assign the outer piece to a variable: `student = students[0]`.",
        "Then read one level: `print(student[\"name\"])`.",
        "Rewrite the comprehension as a for loop with append, then compare.",
      ],
      explainAgain:
        "Nested data chains lookups: `data[key][index][key]`. A comprehension `[expression for item in iterable if condition]` builds a list; a dict comprehension uses `{key: value for ...}`. `enumerate` gives index and value.",
      easier: {
        kind: "io",
        prompt: "Create `nums = [1, 2, 3, 4]` and print `[n * 2 for n in nums]`. Output must be `[2, 4, 6, 8]`.",
        requirements: ["Use a list comprehension.", "Print the new list."],
        starter: `nums = [1, 2, 3, 4]\n`,
        solution: `nums = [1, 2, 3, 4]\nprint([n * 2 for n in nums])`,
        hints: ["`print([n * 2 for n in nums])`."],
        tests: [{ name: "Prints doubled list", input: "", expectedOutput: "[2, 4, 6, 8]" }],
      },
    },
    recap: [
      "Nested data chains lookups: `data[key][index][key]`.",
      "List comprehensions build lists; dict comprehensions build dictionaries; both accept filters.",
      "`enumerate(items)` gives index and value together.",
      "Keep comprehensions short; use loops when logic grows.",
    ],
    nextUp:
      "You can now store and transform data. As programs grow, repeating the same logic becomes a problem. In Level 4 you will package logic into functions: name it, reuse it, test it.",
    jobContext:
      "Most backend and data work is reshaping nested JSON: extracting fields from API records, filtering, and building lookup dictionaries. That is exactly this lesson.",
  },
];
