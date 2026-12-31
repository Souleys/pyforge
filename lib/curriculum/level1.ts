import type { Lesson } from "./types";

export const level1Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l1-1
  {
    id: "l1-1",
    level: 1,
    order: 1,
    title: "What Programming Is and How Python Runs",
    tagline: "Write, run, and read your first Python program.",
    minutes: 18,
    xp: 40,
    concepts: ["programming basics", "running python", "syntax", "comments"],
    prerequisites: [],
    objectives: [
      "Explain what a program is in plain words.",
      "Describe what the Python interpreter does with your code.",
      "Write and run a Python file in an editor and in the terminal.",
      "Use comments to document why code exists.",
    ],
    connectsFrom:
      "This is your first lesson. You need no prior knowledge. Everything here is the base that every later lesson builds on.",
    explain: [
      {
        heading: "A program is a precise list of instructions",
        body:
          "A computer can compare, add, and remember numbers extremely fast, but it cannot guess what you mean. A **program** is a list of instructions written in a language the computer can follow exactly. Each instruction does one small job. The computer follows them in order, from top to bottom.\n\nYou already write instructions every day: a recipe, a driving route, or a message to a colleague. The difference is that a computer takes every word literally. If a recipe says \"add salt\", a cook knows how much. A computer needs \"add 2 grams of salt\".",
        analogy:
          "Think of a very obedient robot in a kitchen. It does exactly what the card says, nothing more. If the card says \"bake\" but not for how long, the robot does not ask — it just fails. A program is the card, written with no gaps.",
        professional:
          "Professionals spend most of their time making instructions clear and complete, not typing fast. Clear instructions are easier to test, change, and hand over to teammates.",
      },
      {
        heading: "Why Python, and what the interpreter does",
        body:
          "Python is a **programming language**: a set of words and rules for writing instructions. It is one of the most readable languages, and it is used for websites and APIs, automation, data analysis, machine learning, and testing.\n\nWhen you run a Python file, a program called the **Python interpreter** reads your code line by line, checks that the grammar is valid, and carries out each instruction. You do not need to translate Python to machine language yourself. If the grammar is wrong, the interpreter stops and shows an error with a line number. An error is normal — it is the interpreter telling you where it got confused.",
        analogy:
          "The interpreter is like a translator standing next to you in a meeting. You speak in clear sentences (Python). The translator turns each sentence into what the listener (the computer) understands, one sentence at a time.",
        professional:
          "Developers read interpreter errors all day. Learning to read an error calmly is a core professional skill, and you will practise it from this first lesson.",
      },
      {
        heading: "Your workspace: editor, file, terminal",
        body:
          "To write Python you need two things: an **editor** to write code in (such as Visual Studio Code, or any code editor) and **Python** installed from python.org. Install Python and tick the box \"Add python.exe to PATH\" on Windows — this lets the terminal find the `python` command.\n\nA Python program is stored in a file that ends with `.py`, for example `hello.py`. To run it, open a terminal in the folder that contains the file and type `python hello.py`. The program's output appears in the terminal.\n\nIn this platform you can write and run real Python directly in your browser, so you can start immediately. The same code runs in a normal Python installation.",
        professional:
          "A typical setup is VS Code plus Python, with the integrated terminal. Later you will add Git, a virtual environment, and a linter to this same workspace.",
      },
      {
        heading: "Syntax and comments",
        body:
          "**Syntax** is the grammar of a language. Python's syntax is strict: `print(\"Hello\")` works, but `print(\"Hello\"` (missing bracket) or `Print(\"Hello\")` (capital P) fails. Strings of text go inside quotes, and the function that displays text is called `print`.\n\nA **comment** starts with the `#` symbol. Python ignores everything after `#` on that line. Comments explain *why* code exists, not *what* the line obviously does. Good comments save your future self and your teammates time.",
        analogy:
          "Syntax is like grammar in a contract. One missing word can change or break the meaning. Comments are the margin notes that explain the intent behind a clause.",
        professional:
          "Professional code reviews check readability. Teammates will reject code that hides its intent. Use comments for reasons, trade-offs, and warnings.",
      },
    ],
    examples: [
      {
        title: "Your first program",
        goal: "See how the interpreter runs lines in order and ignores comments.",
        code: `# My first Python program
print("Hello, world!")
print("I am learning Python.")`,
        walkthrough: [
          { lines: "1", note: "A comment. The `#` tells Python to ignore this line. It is a note for humans." },
          { lines: "2", note: "`print` displays the text inside the parentheses. The text is a string, so it sits inside double quotes." },
          { lines: "3", note: "The interpreter runs this line after line 2. Output appears in order, from top to bottom." },
        ],
        output: `Hello, world!
I am learning Python.`,
        mistakes: [
          "Forgetting one of the quotes or the closing parenthesis: the interpreter reports a SyntaxError with the line number.",
          "Writing `Print` with a capital P: Python is case-sensitive, so it reports a NameError.",
          "Pasting curly \"smart quotes\" from a word processor instead of straight quotes.",
        ],
        improve:
          "Add a blank line between the two prints to make the output easier to read. Later you will use comments to explain *why* a program exists, for example `# Exercise 1: print a greeting`.",
        tryIt: "Add a third print line with your own message, then run the code again.",
      },
      {
        title: "Order matters",
        goal: "Prove that Python runs the instructions from top to bottom.",
        code: `print("1. Crack the eggs")
print("2. Whisk them")
print("3. Cook the omelette")`,
        walkthrough: [
          { lines: "1", note: "The first instruction runs first. Output: step 1." },
          { lines: "2", note: "The interpreter moves down one line at a time." },
          { lines: "3", note: "The last line runs last. The final output follows the order of the code." },
        ],
        output: `1. Crack the eggs
2. Whisk them
3. Cook the omelette`,
        mistakes: [
          "Swapping lines by accident changes the output. Order is part of the logic.",
          "Leaving the editor in an unsaved state: run the saved file so Python sees your latest changes.",
        ],
        improve:
          "Later you will make the steps repeat with loops and make decisions with conditions, so you will not repeat similar lines by hand.",
        tryIt: "Move line 2 below line 3. Predict the output before you run it.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Write a program that prints a welcome card with exactly these three lines:\n\nHello!\nWelcome to Python.\nLet's build something.",
      requirements: [
        "Print exactly three lines, in this order.",
        "The third line contains an apostrophe, so use double quotes around that string.",
      ],
      starter: `# Print the welcome card below
print("Hello!")
`,
      solution: `print("Hello!")
print("Welcome to Python.")
print("Let's build something.")`,
      hints: [
        "You need three `print()` calls, one for each line.",
        "Line 3 contains an apostrophe ('). Put double quotes around the whole string, or escape it with \\'.",
        "The solution has this shape:\nprint(\"...\")\nprint(\"...\")\nprint(\"...\")",
      ],
      tests: [
        {
          name: "Prints the three welcome lines",
          input: "",
          expectedOutput: "Hello!\nWelcome to Python.\nLet's build something.",
        },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "A cafe wants a tiny birthday card printed by a program. Write a program that prints exactly this card (four lines):\n\n****************\nHappy Birthday!\nFrom: Your Python Tutor\n****************",
      requirements: [
        "The first and last lines contain exactly 16 asterisks.",
        "The middle lines must match the text exactly, including capital letters and the colon.",
        "No extra lines, no blank lines.",
      ],
      starter: `# Build the birthday card
`,
      solution: `print("****************")
print("Happy Birthday!")
print("From: Your Python Tutor")
print("****************")`,
      hints: [
        "Count the asterisks: 8 + 8 = 16 on the border lines.",
        "Copy the text exactly. Capital letters and punctuation are part of the output.",
        "Write four print calls: border, greeting, signature, border.",
      ],
      tests: [
        {
          name: "Prints the full card",
          input: "",
          expectedOutput:
            "****************\nHappy Birthday!\nFrom: Your Python Tutor\n****************",
        },
        {
          name: "Hidden check: card shape",
          hidden: true,
          input: "",
          expectedOutput:
            "****************\nHappy Birthday!\nFrom: Your Python Tutor\n****************",
        },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What is a program?",
        options: [
          "A computer screen where you type messages",
          "A precise list of instructions that a computer follows in order",
          "A special kind of computer",
          "A language that only humans can read",
        ],
        answer: 1,
        explain:
          "A program is a list of instructions followed in order. A programming language is the set of words and rules you use to write it.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this program print?",
        code: `print("Python")
print("is fun")`,
        options: ["is fun, then Python", "Python\\nis fun", "Python\nis fun", "An error, because there are two prints"],
        answer: 2,
        explain: "Each print starts a new line, so the output is two lines: Python, then is fun.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "This program should print two lines, but it fails. Which line has the syntax error?",
        code: `print("Start")
print("Middle"
print("End")`,
        options: ["Line 1: print(\"Start\")", "Line 2: print(\"Middle\"", "Line 3: print(\"End\")", "No line: the program works"],
        answer: 1,
        explain:
          "Line 2 opens a parenthesis and never closes it. Python reports a SyntaxError because the call never ends.",
      },
    ],
    remediation: {
      signs: ["Did not print the exact lines", "Confused about quotes", "Could not find the syntax error"],
      analogy:
        "A print statement is a copy machine: whatever you put in the quotes gets printed, character for character. The parentheses are the paper tray — they must be closed.",
      steps: [
        "Type one print call and close the parenthesis before anything else.",
        "Check that the string starts and ends with the same quote character.",
        "Count the lines of output you expect, then count the print calls.",
      ],
      explainAgain:
        "`print` is an instruction that shows text on the screen. Text must sit inside quotes. Every opening parenthesis needs a closing one. Python runs lines from top to bottom, and comments with `#` are ignored.",
      easier: {
        kind: "io",
        prompt: "Print the single line: `Python is running`",
        requirements: ["Use one print call.", "No extra output."],
        starter: `# Print the line below
`,
        solution: `print("Python is running")`,
        hints: ["Type print, then the text inside quotes, then a closing parenthesis."],
        tests: [{ name: "Prints the line", input: "", expectedOutput: "Python is running" }],
      },
    },
    recap: [
      "A program is a precise list of instructions that runs top to bottom.",
      "The Python interpreter reads your `.py` file, checks syntax, and runs it.",
      "`print(\"text\")` displays text; strings need matching straight quotes.",
      "Comments start with `#` and explain why code exists.",
    ],
    nextUp:
      "Printing fixed text is only the start. In the next lesson you will store values in variables and work with different data types.",
    jobContext:
      "Every Python tool starts with a script like this: a file that prints output or runs a task. Reading errors and running files from a terminal is part of every Python developer's day.",
  },

  // ------------------------------------------------------------------ l1-2
  {
    id: "l1-2",
    level: 1,
    order: 2,
    title: "Variables and Data Types",
    tagline: "Store values, name them well, and check what type they are.",
    minutes: 20,
    xp: 45,
    concepts: ["variables", "assignment", "data types", "type()"],
    prerequisites: ["l1-1"],
    objectives: [
      "Create variables and reassign them.",
      "Name variables clearly using snake_case.",
      "Identify the four basic types: int, float, str, bool.",
      "Use type() to inspect a value.",
    ],
    connectsFrom:
      "In the last lesson you printed fixed text. Real programs remember changing information — such as a score, a price, or a user's name. That is what variables are for.",
    explain: [
      {
        heading: "A variable is a name for a value",
        body:
          "A **variable** is a name that points to a value in memory. You create one with an **assignment**: `score = 10`. The `=` sign means \"store the value on the right under the name on the left\". It does **not** mean \"equals\" in the maths sense.\n\nAfter the assignment, you can use the name anywhere you would use the value: `print(score)` prints `10`.",
        analogy:
          "A variable is a labelled storage box in a warehouse. The label is the name, the content is the value. When you write a new value into the box, the old content is replaced.",
        professional:
          "Code with clear variable names reads like a sentence. `total_price`, `failed_attempts`, and `is_active` explain themselves. `x`, `data`, and `temp` do not.",
      },
      {
        heading: "Naming rules and snake_case",
        body:
          "A variable name must start with a letter or an underscore, can contain letters, digits, and underscores, and cannot contain spaces. Names are case-sensitive: `Score` and `score` are different variables. Python keywords such as `if` and `for` cannot be used as names.\n\nThe Python style guide (PEP 8) recommends **snake_case** for variable names: lowercase words joined by underscores, such as `lesson_count`.\n\nYou can change the value of a variable at any time. The new value replaces the old one. Python decides a value's type from the value itself, so the same variable can even hold a number now and text later — but good code keeps one clear purpose per variable.",
        professional:
          "Professional code is read far more often than it is written. Clear names are the cheapest documentation you can produce.",
      },
      {
        heading: "Four basic data types",
        body:
          "A **data type** describes what kind of value something is and what you can do with it. The four basic Python types are:\n- `int`: whole numbers such as `5`, `-12`, `0`.\n- `float`: decimal numbers such as `3.14`, `19.99`, `0.5`.\n- `str`: text (a string), always inside quotes, such as `\"Ada\"` or `\"hello\"`.\n- `bool`: truth values `True` and `False` (capital first letter).\n\nUse `type(value)` to ask Python what type a value has: `print(type(10))` shows `<class 'int'>`.",
        analogy:
          "Types are like containers in a kitchen: a measuring jug for liquids, a scale for weight, a label for text. You use each for its own job. A string '10' and a number 10 look alike but behave very differently.",
        professional:
          "Most bugs in real applications come from values with the wrong shape: a price stored as text, a count stored as a decimal, a flag stored as a string. Type checks catch these early.",
      },
    ],
    examples: [
      {
        title: "Storing and printing values",
        goal: "Create variables of different types and print them.",
        code: `learner_name = "Ada"
lessons_done = 3
print("Student:", learner_name)
print("Lessons done:", lessons_done)`,
        walkthrough: [
          { lines: "1", note: "Creates a variable `learner_name` holding the string `\"Ada\"`. The variable is now a name for that text." },
          { lines: "2", note: "`lessons_done` holds the integer `3`." },
          { lines: "3", note: "`print` accepts several values separated by commas. It prints them with a space between: `Student: Ada`." },
          { lines: "4", note: "Uses the same variable idea with a number: `Lessons done: 3`." },
        ],
        output: `Student: Ada
Lessons done: 3`,
        mistakes: [
          "Writing `learner name` with a space: Python reads two names and reports a SyntaxError.",
          "Putting quotes around a name you want to use as a variable, for example `print(\"lessons_done\")` — that prints the word, not the value.",
        ],
        improve:
          "For mixed text and values, an f-string is even clearer: `print(f\"Student: {learner_name}\")`. You will learn f-strings in the next lesson.",
        tryIt: "Change `lessons_done` to 4 and print the value again.",
      },
      {
        title: "Reassigning and checking types",
        goal: "See how a variable changes and how to inspect types.",
        code: `score = 10
score = score + 5
print(score)

price = 19.99
is_enrolled = True
print(type(price).__name__)
print(type(is_enrolled).__name__)`,
        walkthrough: [
          { lines: "1", note: "`score` starts at 10." },
          { lines: "2", note: "The right side is calculated first: 10 + 5 = 15. Then 15 is stored in `score`." },
          { lines: "3", note: "Prints the current value: 15." },
          { lines: "5-6", note: "`price` is a float because it has a decimal point; `is_enrolled` is a bool." },
          { lines: "7-8", note: "`type(x).__name__` gives the type as a string: `float` and `bool`." },
        ],
        output: `15
float
bool`,
        mistakes: [
          "Thinking `score = score + 5` means \"score equals score + 5\" in the maths sense. It means: calculate the right side with the current value, then store the result.",
          "Using `true` or `false` (lowercase) for booleans. Python requires `True` and `False`.",
        ],
        improve:
          "`score = score + 5` can also be written `score += 5`. It does the same thing and professional code uses it often.",
        tryIt: "Add a variable `discount = 0.15` and print its type.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Create three variables and print them in the format below:\n\nLanguage: Python\nVersion: 3\nFree: True\n\nUse the variable names `language`, `version`, and `is_free`.",
      requirements: [
        "`language` holds the string \"Python\".",
        "`version` holds the integer 3.",
        "`is_free` holds the boolean True.",
        "Print each value after its label, exactly as shown.",
      ],
      starter: `# Create the variables, then print them
language = "Python"
`,
      solution: `language = "Python"
version = 3
is_free = True
print("Language:", language)
print("Version:", version)
print("Free:", is_free)`,
      hints: [
        "Assign each variable on its own line: name = value.",
        "Use one print per line, with a label and the variable separated by a comma: `print(\"Version:\", version)`.",
        "Booleans are written `True` and `False` with capital first letters, and no quotes.",
      ],
      tests: [
        {
          name: "Prints language, version and free status",
          input: "",
          expectedOutput: "Language: Python\nVersion: 3\nFree: True",
        },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "An online shop needs a product summary. Create four variables with these values, then print the summary exactly:\n\nproduct = \"Notebook\", price = 4.5, in_stock = False, quantity = 12\n\nExpected output:\nProduct: Notebook\nPrice: 4.5\nIn stock: False\nQuantity: 12",
      requirements: [
        "Use variables named `product`, `price`, `in_stock`, and `quantity`.",
        "Print each variable after the given label.",
        "Do not print the values directly as fixed text — use the variables.",
      ],
      starter: `# Product summary
`,
      solution: `product = "Notebook"
price = 4.5
in_stock = False
quantity = 12
print("Product:", product)
print("Price:", price)
print("In stock:", in_stock)
print("Quantity:", quantity)`,
      hints: [
        "Create the four variables first, one per line.",
        "`in_stock` is a boolean: `False` with no quotes.",
        "Each print line has a label string and a variable: `print(\"Quantity:\", quantity)`.",
      ],
      tests: [
        {
          name: "Prints the product summary",
          input: "",
          expectedOutput: "Product: Notebook\nPrice: 4.5\nIn stock: False\nQuantity: 12",
        },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `points = 5
points = 9
print(points)`,
        options: ["5", "9", "14", "59"],
        answer: 1,
        explain: "The second assignment replaces the old value. The variable holds 9 when it is printed.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which of these is the correct type of the value `3.0`?",
        options: ["int", "float", "str", "bool"],
        answer: 1,
        explain: "A number with a decimal point is a float, even when the fraction is zero.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this program print?",
        code: `items = 2
items = items + 4
print(items)`,
        options: ["2", "4", "6", "items"],
        answer: 2,
        explain: "The right side is evaluated first: 2 + 4 = 6. Then 6 is stored in `items`.",
      },
      {
        id: "q4",
        type: "bug",
        prompt: "Why does this program fail?",
        code: `user name = "Ada"
print(user name)`,
        options: [
          "The value \"Ada\" must be a number",
          "Variable names cannot contain spaces",
          "`print` cannot display strings",
          "The variable must be called `name`",
        ],
        answer: 1,
        explain: "A variable name cannot contain spaces. Python reads `user` and `name` as two separate things. Use `user_name`.",
      },
    ],
    remediation: {
      signs: ["Mixed up variable name and string", "Used lowercase true/false", "Thought = meant equals"],
      analogy:
        "Assignment is a conveyor belt: Python calculates whatever is on the right side, then drops the result into the box with the name on the left. Next time you use the box, you get the newest result.",
      steps: [
        "Write the value first with a clear name: `age = 25`.",
        "Print it on the next line to check: `print(age)`.",
        "Then reuse the name without quotes.",
      ],
      explainAgain:
        "A variable stores a value under a name. Strings need quotes; numbers and booleans do not. `type()` tells you what kind of value you have. Reassigning a variable replaces its value.",
      easier: {
        kind: "io",
        prompt: "Create a variable `city = \"Cairo\"` and print it. The output must be exactly: `Cairo`",
        requirements: ["Use a variable named `city`.", "Print only its value."],
        starter: `# Create city and print it
`,
        solution: `city = "Cairo"
print(city)`,
        hints: ["Assign the string to `city`, then `print(city)` without quotes around the name."],
        tests: [{ name: "Prints the city", input: "", expectedOutput: "Cairo" }],
      },
    },
    recap: [
      "`name = value` stores a value under a name.",
      "Use snake_case names; names cannot have spaces and are case-sensitive.",
      "Basic types: int, float, str, bool.",
      "`type(x)` reveals a value's type; booleans are `True` and `False`.",
    ],
    nextUp:
      "You can store values. Next you will work with text — the most common data in real programs — and learn how to read text from the user.",
    jobContext:
      "APIs, configuration files, and databases return values of these basic types. Inspecting types while debugging malformed data is a daily habit for developers.",
  },

  // ------------------------------------------------------------------ l1-3
  {
    id: "l1-3",
    level: 1,
    order: 3,
    title: "Strings, f-Strings and User Input",
    tagline: "Build, format, and read text with confidence.",
    minutes: 22,
    xp: 50,
    concepts: ["strings", "f-strings", "string methods", "input()"],
    prerequisites: ["l1-2"],
    objectives: [
      "Create strings with single and double quotes.",
      "Join strings with `+`, repeat with `*`, and format with f-strings.",
      "Use common string methods: upper, lower, strip, title, replace.",
      "Read user input with `input()` and know it always returns a string.",
    ],
    connectsFrom:
      "Last lesson you stored a few fixed values. Real programs deal mostly with text: names, messages, passwords, and commands. And they need to ask the user for some of that text.",
    explain: [
      {
        heading: "Strings: text inside quotes",
        body:
          "A **string** is a sequence of characters inside quotes. Single and double quotes work the same way: `'hello'` and `\"hello\"` are equal strings. Use double quotes when the text contains an apostrophe: `\"Let's go\"`.\n\nJoin two strings with `+` (**concatenation**): `\"Py\" + \"thon\"` gives `\"Python\"`. Repeat a string with `*`: `\"ha\" * 3` gives `\"hahaha\"`. Note that `+` only joins strings with strings. `\"Age: \" + 20` fails with a TypeError because 20 is a number.",
        analogy:
          "A string is a necklace of letter beads. Concatenation links two necklaces end to end. You cannot link a necklace to a single wooden block (a number) — that is a TypeError.",
        professional:
          "Text processing appears in every backend: building messages, cleaning user input, formatting reports, and constructing URLs, SQL queries, and log lines.",
      },
      {
        heading: "f-Strings: the clearest way to build text",
        body:
          "An **f-string** starts with `f` before the quote and lets you place values inside curly braces: `name = \"Ada\"; print(f\"Hello, {name}!\")`. Python replaces each `{...}` with the value.\n\nYou can also format numbers inside the braces. `f\"{price:.2f}\"` prints a float with two decimal places, which is how prices are shown.\n\nUse f-strings instead of chaining `+` and `str()` whenever a text contains values. They are easier to read and avoid TypeError mistakes.",
        professional:
          "f-strings are the standard formatting tool in modern Python. They are used in log messages, emails, CLI output, and API responses.",
      },
      {
        heading: "Useful string methods and len",
        body:
          "A **method** is an action that belongs to a value. You call it with a dot: `text.upper()`. Methods return a new string; they do not change the original. You will learn how methods work when you study functions and objects later.\n\n- `len(text)` gives the number of characters: `len(\"Python\")` is 6.\n- `.upper()` and `.lower()` change case.\n- `.strip()` removes spaces at the start and end.\n- `.title()` capitalises the first letter of each word.\n- `.replace(\"old\", \"new\")` swaps one piece of text for another.",
        analogy:
          "A method is like a tool attached to a Swiss Army knife: the string carries its own tools. Calling `.upper()` uses the uppercase tool on a copy, and the original stays as it was.",
        professional:
          "Cleaning input with `.strip()` and comparing with `.lower()` prevents many real-world bugs, such as \"Yes\", \"yes \", and \"YES\" being treated as different answers.",
      },
      {
        heading: "Asking the user: input()",
        body:
          "`input(\"Prompt: \")` pauses the program, shows the prompt, and waits for the user to type something and press Enter. The result is **always a string**, even if the user types digits.\n\nYou can store the result in a variable: `name = input(\"Your name: \")`, then use it in an f-string. To use the answer as a number, you must convert it — that is the main topic of the next lesson.\n\nWhen the prompt is empty, calling `input()` just waits for text.",
        analogy:
          "`input()` is a mailbox: you get a message from the user, but everything arrives as a sheet of paper (text). If you need a number, you must convert it yourself.",
        professional:
          "Command-line tools, setup scripts, and interactive utilities use `input()` for prompts and confirmations. Later you will validate what the user typed before trusting it.",
      },
    ],
    examples: [
      {
        title: "Concatenation vs f-strings",
        goal: "Join text and values in the clearest way.",
        code: `first = "Ada"
last = "Lovelace"
full = first + " " + last
print("Hello, " + full + "!")

age = 36
print(f"{full} is {age} years old.")`,
        walkthrough: [
          { lines: "1-3", note: "`full` joins first name, a space string, and last name: `Ada Lovelace`." },
          { lines: "4", note: "`+` concatenates the greeting pieces. The result is one string." },
          { lines: "6", note: "`age` is an int." },
          { lines: "7", note: "The f-string inserts both values at `{full}` and `{age}`. No `+` or `str()` is needed." },
        ],
        output: `Hello, Ada Lovelace!
Ada Lovelace is 36 years old.`,
        mistakes: [
          "`print(\"Hello, \" + full + \"!\")` fails if you forget one `+`.",
          "Trying to join a number without an f-string: `\"Age: \" + age` raises TypeError.",
          "Forgetting the `f` before an f-string: `\"{full}\"` prints the braces literally.",
        ],
        improve:
          "The first print can also be an f-string: `print(f\"Hello, {full}!\")`. Prefer f-strings when mixing text and variables.",
        tryIt: "Add a `price = 19.5` variable and print it with two decimals: `f\"Price: {price:.2f}\"`.",
      },
      {
        title: "Methods and length",
        goal: "Clean and inspect text.",
        code: `title = "  python basics  "
print(title.strip().title())
print(len("Python"))
print("ha" * 3)
print("banana".replace("a", "o"))`,
        walkthrough: [
          { lines: "1", note: "The string starts and ends with spaces." },
          { lines: "2", note: "`.strip()` removes the outer spaces: `\"python basics\"`. `.title()` on that result gives `\"Python Basics\"`. Calls chain left to right." },
          { lines: "3", note: "`len(\"Python\")` counts 6 characters." },
          { lines: "4", note: "`* 3` repeats the string: `hahaha`." },
          { lines: "5", note: "`.replace(\"a\", \"o\")` swaps every `a` for `o`: `bonono`." },
        ],
        output: `Python Basics
6
hahaha
bonono`,
        mistakes: [
          "Writing `title.strip` without parentheses: you get the method itself, not the cleaned string.",
          "Expecting `.strip()` to change `title` itself. It returns a new string; store it if you need it later.",
        ],
        improve:
          "Methods can be chained when each returns a string, as in `title.strip().title()`. Keep chains short so they stay readable.",
        tryIt: "Print `title.lower()` and compare it with the original `title`.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Write a program that asks for a name and prints two lines:\n\nHello, NAME!\nYour name has N characters.\n\nExample run (input: Ada):\nHello, Ada!\nYour name has 3 characters.",
      requirements: [
        "Read the name with `input()`.",
        "Print the name after `Hello, ` and before `!`.",
        "Print the character count using `len()`.",
        "Use the exact wording shown.",
      ],
      starter: `# Ask for a name and print the greeting
name = input()
`,
      solution: `name = input()
print(f"Hello, {name}!")
print(f"Your name has {len(name)} characters.")`,
      hints: [
        "`input()` returns the text the user typed. Store it in `name`.",
        "An f-string can hold a function call too: `{len(name)}`.",
        "Line 2: `print(f\"Hello, {name}!\")`. Line 3: `print(f\"Your name has {len(name)} characters.\")`.",
      ],
      tests: [
        { name: "Name 'Ada'", input: "Ada", expectedOutput: "Hello, Ada!\nYour name has 3 characters." },
        { name: "Name 'Grace'", input: "Grace", expectedOutput: "Hello, Grace!\nYour name has 5 characters." },
        { name: "Hidden check: short name", hidden: true, input: "Bo", expectedOutput: "Hello, Bo!\nYour name has 2 characters." },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Write a program that asks for a full name and prints it three ways:\n\n1. In UPPERCASE followed by an exclamation mark.\n2. In lowercase.\n3. In UPPERCASE without the exclamation mark.\n\nExample run (input: Ada Lovelace):\nADA LOVELACE!\nada lovelace\nADA LOVELACE",
      requirements: [
        "Read the name with `input()`.",
        "Use string methods such as `.upper()` and `.lower()`.",
        "Print exactly three lines in the order shown.",
      ],
      starter: `# Shout, whisper, state the name
name = input()
`,
      solution: `name = input()
print(name.upper() + "!")
print(name.lower())
print(name.upper())`,
      hints: [
        "`.upper()` returns the name in capital letters.",
        "For the exclamation mark, add the string `\"!\"` with `+` or put it in an f-string.",
        "Three prints: `name.upper() + \"!\"`, `name.lower()`, `name.upper()`.",
      ],
      tests: [
        {
          name: "Ada Lovelace",
          input: "Ada Lovelace",
          expectedOutput: "ADA LOVELACE!\nada lovelace\nADA LOVELACE",
        },
        {
          name: "grace hopper",
          input: "grace hopper",
          expectedOutput: "GRACE HOPPER!\ngrace hopper\nGRACE HOPPER",
        },
        {
          name: "Hidden check: name with digits",
          hidden: true,
          input: "R2 D2",
          expectedOutput: "R2 D2!\nr2 d2\nR2 D2",
        },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `name = "Python"
print(f"I love {name}!")`,
        options: ["I love {name}!", "I love Python!", "I love name!", "An error occurs"],
        answer: 1,
        explain: "The f-string replaces `{name}` with the value of the variable.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does `len(\"hello\")` return?",
        options: ["4", "5", "6", "An error"],
        answer: 1,
        explain: "`len` counts every character: h, e, l, l, o = 5.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "Why does this program fail?",
        code: `age = 20
print("Age: " + age)`,
        options: [
          "`print` needs two separate calls",
          "You cannot join a string and an integer with `+`",
          "`age` must have quotes around it",
          "The label must come after the variable",
        ],
        answer: 1,
        explain:
          "`+` joins strings with strings only. Use an f-string: `print(f\"Age: {age}\")`, or convert: `print(\"Age: \" + str(age))`.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which string method removes spaces from the start and end of a string? (Type just the method name.)",
        accepted: ["strip", "strip()", ".strip", ".strip()"],
        explain: "`.strip()` removes leading and trailing whitespace and returns a new string.",
      },
    ],
    remediation: {
      signs: ["Forgot the f before f-strings", "Tried to add a number to a string", "Used len without behaving as expected"],
      analogy:
        "An f-string is a fill-in-the-blank form. The text is the printed form; each `{name}` is a blank that Python fills with the value before giving you the result.",
      steps: [
        "Print a plain string first: `print(\"Hello\")`.",
        "Replace the part that changes with `{name}` and add `f` before the opening quote.",
        "Check that every `{` has a matching `}`.",
      ],
      explainAgain:
        "Strings hold text. `+` joins strings, `*` repeats them. An f-string with `f\"...{value}...\"` inserts values into text. Methods like `.upper()` and `.strip()` return a new, changed string. `len()` counts characters. `input()` always gives you a string.",
      easier: {
        kind: "io",
        prompt: "Read a word with `input()` and print it in uppercase. Example: input `python` → output `PYTHON`.",
        requirements: ["Read one word with input().", "Print `.upper()` of the word."],
        starter: `word = input()
`,
        solution: `word = input()
print(word.upper())`,
        hints: ["Print `word.upper()`."],
        tests: [
          { name: "python → PYTHON", input: "python", expectedOutput: "PYTHON" },
          { name: "Hidden check: mixed case", hidden: true, input: "PyForge", expectedOutput: "PYFORGE" },
        ],
      },
    },
    recap: [
      "Strings are text in single or double quotes; use `+` to join and `*` to repeat.",
      "f-strings (`f\"...{value}...\"`) are the clearest way to mix text and values.",
      "Methods (`upper`, `lower`, `strip`, `title`, `replace`) return new strings; `len()` counts characters.",
      "`input()` always returns a string; convert it before doing maths.",
    ],
    nextUp:
      "The user's answers arrive as text. Next you will do maths with numbers, understand booleans, and convert between types safely.",
    jobContext:
      "Formatting messages with f-strings is everywhere: log lines, error messages, API payloads, report exports. Cleaning input with strip/lower prevents subtle data bugs.",
  },

  // ------------------------------------------------------------------ l1-4
  {
    id: "l1-4",
    level: 1,
    order: 4,
    title: "Numbers, Booleans and Type Conversion",
    tagline: "Calculate with integers and floats, and convert text to numbers safely.",
    minutes: 22,
    xp: 50,
    concepts: ["arithmetic", "int and float", "booleans", "type conversion"],
    prerequisites: ["l1-3"],
    objectives: [
      "Use +, -, *, /, //, %, and ** correctly.",
      "Predict when a result is an int or a float.",
      "Convert values with int(), float(), and str().",
      "Convert input() results before doing arithmetic.",
    ],
    connectsFrom:
      "In the last lesson you learned that `input()` returns text. Calculators and prices need real numbers. Here you learn how Python does maths and how to convert text into numbers.",
    explain: [
      {
        heading: "Integers, floats, and arithmetic",
        body:
          "`int` values are whole numbers; `float` values have a decimal point. Python supports these arithmetic operators:\n- `+` add, `-` subtract, `*` multiply\n- `/` division: **always** returns a float (`8 / 2` gives `4.0`)\n- `//` floor division: divides and rounds down to a whole number (`7 // 2` gives `3`)\n- `%` modulo: the remainder after division (`7 % 2` gives `1`)\n- `**` power (`2 ** 3` gives `8`)\n\nOperations follow normal priority: parentheses first, then `**`, then `* / // %`, then `+ -`. When in doubt, use parentheses.",
        analogy:
          "Division with `/` is a measuring jug — it always gives you a decimal amount. `//` is asking \"how many whole boxes fit?\" and `%` is asking \"what is left over?\".",
        professional:
          "Prices, tax, percentages, and statistics use floats. Counts, indexes, and quantities use ints. Mixing int and float arithmetic gives a float, which is why prices must be rounded before display with `f\"{price:.2f}\"`.",
      },
      {
        heading: "Booleans: True and False",
        body:
          "A **bool** has only two values: `True` or `False`. Comparisons produce booleans (`5 > 3` gives `True`), and `bool(value)` converts a value to a truth value. `bool(0)` and `bool(\"\")` are `False`; most other values are `True`. You will use booleans for decisions in the next level.\n\n`True` is the same as `1` and `False` the same as `0` in arithmetic, but use them for conditions, not maths.",
        professional:
          "Boolean flags such as `is_active`, `has_permission`, and `is_deleted` control access, billing, and data filtering in almost every application.",
      },
      {
        heading: "Type conversion",
        body:
          "Converting one type to another is called **type conversion** or **casting**:\n- `int(\"25\")` → `25`\n- `float(\"2.5\")` → `2.5`\n- `str(25)` → `\"25\"`\n\nConversion fails with a `ValueError` when the text is not a valid number: `int(\"abc\")` fails, and so does `int(\"2.5\")` because the decimal makes it a float. Convert to float first if needed: `int(float(\"2.5\"))` gives `2`.\n\n`input()` always gives a string. So `age = int(input(\"Age: \"))` reads text and converts it to a whole number in one step.",
        analogy:
          "Type conversion is currency exchange. The amount looks similar, but you cannot pay a euro price with dollars. `int(\"25\")` exchanges text for a number so arithmetic can accept it.",
        professional:
          "Data from APIs, CSV files, and web forms arrives as text. Converting it to the right type and handling conversion errors is a core backend and data tasks.",
      },
    ],
    examples: [
      {
        title: "Arithmetic operators in action",
        goal: "See the difference between /, //, and %.",
        code: `print(7 + 3)
print(7 - 3)
print(7 * 3)
print(7 / 2)
print(7 // 2)
print(7 % 2)
print(2 ** 3)`,
        walkthrough: [
          { lines: "1-3", note: "Addition, subtraction, and multiplication of two ints give an int." },
          { lines: "4", note: "True division. 7 / 2 gives 3.5, always a float." },
          { lines: "5", note: "Floor division. 2 whole 2s fit into 7, so 3." },
          { lines: "6", note: "Modulo. After taking out 3 × 2 = 6, the remainder is 1." },
          { lines: "7", note: "`**` is power: 2 × 2 × 2 = 8." },
        ],
        output: `10
4
21
3.5
3
1
8`,
        mistakes: [
          "Using `^` for powers. In Python `^` is a different operator (bitwise XOR). Use `**`.",
          "Expecting `/` to give an int. `8 / 2` is `4.0`, a float.",
        ],
        improve:
          "Use parentheses to show intent: `(price * quantity) + shipping` is easier to read than relying on operator priority.",
        tryIt: "Print `17 % 5` and `17 // 5`. Predict both before running.",
      },
      {
        title: "Converting input to numbers",
        goal: "Read numbers from the user and format a price.",
        code: `price = float(input("Price: "))
quantity = int(input("Quantity: "))
total = price * quantity
print(f"Total: {total:.2f}")`,
        walkthrough: [
          { lines: "1", note: "`input()` returns text such as `\"2.5\"`. `float()` converts it to `2.5`." },
          { lines: "2", note: "`int()` converts the quantity text to a whole number." },
          { lines: "3", note: "Both values are numbers now, so multiplication works." },
          { lines: "4", note: "`{total:.2f}` formats the float with exactly two decimal places." },
        ],
        output: `Total: 10.00
(sample run with inputs 2.5 and 4)`,
        mistakes: [
          "Forgetting the conversion: `price = input(...)` then `price * quantity` repeats the text (\"2.52.52.52.5\") or fails if both are text.",
          "Passing `\"2.5\"` to `int()` raises ValueError. Use `float()` when decimals are possible.",
          "A user typing `abc` causes ValueError. Handling bad input safely is covered in Level 5 (exceptions).",
        ],
        improve:
          "Add a clear prompt inside `input()` so the user knows what to type, as shown.",
        tryIt: "Run with inputs 3.99 and 3. Then change `.2f` to `.0f` and run again.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Write a rectangle calculator. Read the width and height (whole numbers), then print the area and the perimeter.\n\nExample run (inputs: 5, 3):\nArea: 15\nPerimeter: 16",
      requirements: [
        "Read two integers with `int(input())`.",
        "Area = width × height. Perimeter = 2 × (width + height).",
        "Print exactly two lines in the format shown.",
      ],
      starter: `# Rectangle calculator
width = int(input())
`,
      solution: `width = int(input())
height = int(input())
print("Area:", width * height)
print("Perimeter:", 2 * (width + height))`,
      hints: [
        "Convert the second input too: `height = int(input())`.",
        "Use an f-string to print a label and a calculated value together.",
        "`print(f\"Area: {width * height}\")` and `print(f\"Perimeter: {2 * (width + height)}\")`.",
      ],
      tests: [
        { name: "5 × 3", input: "5\n3", expectedOutput: "Area: 15\nPerimeter: 16" },
        { name: "10 × 10", input: "10\n10", expectedOutput: "Area: 100\nPerimeter: 40" },
        { name: "Hidden check: 7 × 2", hidden: true, input: "7\n2", expectedOutput: "Area: 14\nPerimeter: 18" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Write a seconds converter. Read a total number of seconds (an integer) and print how many whole hours, whole minutes, and seconds it contains.\n\nExample run (input: 3661):\nHours: 1\nMinutes: 1\nSeconds: 1",
      requirements: [
        "Read one integer total of seconds.",
        "Use `//` and `%` to split it into hours, minutes, and seconds.",
        "Print exactly three lines: `Hours: H`, `Minutes: M`, `Seconds: S`.",
        "Ignore days (a test input can be more than 24 hours).",
      ],
      starter: `# Seconds converter
total_seconds = int(input())
`,
      solution: `total_seconds = int(input())
hours = total_seconds // 3600
remaining = total_seconds % 3600
minutes = remaining // 60
seconds = remaining % 60
print(f"Hours: {hours}")
print(f"Minutes: {minutes}")
print(f"Seconds: {seconds}")`,
      hints: [
        "One hour is 3600 seconds. `total_seconds // 3600` gives whole hours.",
        "After removing the hours with `% 3600`, you have the leftover seconds. Divide those by 60 for minutes.",
        "The seconds left at the end are `total_seconds % 60`.",
      ],
      tests: [
        { name: "3661 seconds", input: "3661", expectedOutput: "Hours: 1\nMinutes: 1\nSeconds: 1" },
        { name: "59 seconds", input: "59", expectedOutput: "Hours: 0\nMinutes: 0\nSeconds: 59" },
        { name: "7322 seconds", input: "7322", expectedOutput: "Hours: 2\nMinutes: 2\nSeconds: 2" },
        { name: "Hidden check: exactly one hour", hidden: true, input: "3600", expectedOutput: "Hours: 1\nMinutes: 0\nSeconds: 0" },
        { name: "Hidden check: two days", hidden: true, input: "172865", expectedOutput: "Hours: 48\nMinutes: 1\nSeconds: 5" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What is the type of the result of `9 / 3`?",
        options: ["int", "float", "bool", "str"],
        answer: 1,
        explain: "The `/` operator always returns a float, so `9 / 3` is `3.0` of type float.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this program print?",
        code: `number = "8"
print(int(number) + 2)`,
        options: ["\"82\"", "10", "82", "An error"],
        answer: 1,
        explain: "`int(\"8\")` converts the text to the number 8, then 8 + 2 = 10.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What is `17 % 5`?",
        options: ["3", "2", "3.4", "12"],
        answer: 1,
        explain: "17 divided by 5 is 3 with remainder 2. Modulo gives the remainder: 2.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "What exception type does `int(\"hello\")` raise? (Type the name only.)",
        accepted: ["valueerror", "value error"],
        explain: "`int()` cannot turn \"hello\" into a number, so Python raises a ValueError. You will handle these properly in Level 5.",
      },
      {
        id: "q5",
        type: "bug",
        prompt: "This program crashes when the user types 20. Why?",
        code: `age = input("Age: ")
print(age + 5)`,
        options: [
          "`input()` must be called without a prompt",
          "`age` is a string, so `age + 5` mixes text and number",
          "You must print before adding",
          "5 is not an integer",
        ],
        answer: 1,
        explain: "`input()` returns a string. Convert it: `age = int(input(\"Age: \"))`, then `age + 5` works.",
      },
    ],
    remediation: {
      signs: ["Wrapped int() around the wrong thing", "Used / when // was needed", "Got TypeError joining a number to text"],
      analogy:
        "Think of text and numbers as two languages. `int()` and `float()` are dictionaries that translate text into numbers. `str()` translates numbers back into text so they can travel inside a sentence.",
      steps: [
        "Decide what type each value should be before calculating.",
        "Convert at the moment you read the value: `age = int(input())`.",
        "Use an f-string whenever a number must appear inside text.",
      ],
      explainAgain:
        "Numbers come as int (whole) or float (decimal). `/` always gives a float; `//` gives whole-number division; `%` gives the remainder. `input()` returns text, so convert it with `int()` or `float()`. Use f-strings to print values inside text.",
      easier: {
        kind: "io",
        prompt:
          "Read one whole number and print its double. Example: input `6` → output `Double: 12`.",
        requirements: ["Read an integer.", "Print `Double:` followed by the number multiplied by 2."],
        starter: `number = int(input())
`,
        solution: `number = int(input())
print(f"Double: {number * 2}")`,
        hints: ["Print `f\"Double: {number * 2}\"`."],
        tests: [
          { name: "6 → 12", input: "6", expectedOutput: "Double: 12" },
          { name: "Hidden check: 25", hidden: true, input: "25", expectedOutput: "Double: 50" },
        ],
      },
    },
    recap: [
      "Arithmetic operators: `+ - * / // % **`; `/` always returns a float.",
      "Booleans have two values, `True` and `False`.",
      "Convert with `int()`, `float()`, and `str()`; invalid text raises ValueError.",
      "`input()` returns a string, so convert it before maths.",
    ],
    nextUp:
      "You can now compute values. Next you will compare values and combine yes/no answers with logical operators — the raw material for decisions in Level 2.",
    jobContext:
      "Price calculations, pagination (using // and %), and parsing user or API data are daily tasks. A large share of production bugs are type mismatches, so converting deliberately will save you hours.",
  },

  // ------------------------------------------------------------------ l1-5
  {
    id: "l1-5",
    level: 1,
    order: 5,
    title: "Comparison and Logical Operators",
    tagline: "Ask questions that answer True or False, and combine them.",
    minutes: 20,
    xp: 50,
    concepts: ["comparison operators", "logical operators", "truthiness", "membership"],
    prerequisites: ["l1-4"],
    objectives: [
      "Use ==, !=, <, >, <=, >= to compare values.",
      "Avoid the = vs == confusion.",
      "Combine conditions with and, or, and not.",
      "Use `in` to test membership and understand truthiness.",
    ],
    connectsFrom:
      "You already created booleans and converted types. Now you produce booleans from comparisons and combine them. This is exactly what Python needs to make decisions in the next level.",
    explain: [
      {
        heading: "Comparing values gives a boolean",
        body:
          "Comparison operators ask a yes/no question:\n- `==` equal, `!=` not equal\n- `>` greater than, `<` less than\n- `>=` greater than or equal, `<=` less than or equal\n\nEach comparison produces `True` or `False`. One very common bug is using `=` (assignment) instead of `==` (comparison). `age = 18` stores 18; `age == 18` asks whether `age` holds 18.\n\nStrings compare alphabetically, letter by letter, and **case matters**: `\"apple\" < \"banana\"` is `True`, but `\"Zebra\" < \"apple\"` is `True` because uppercase letters come before lowercase in character order.",
        analogy:
          "A comparison is a referee at the finish line: it watches two values and raises a TRUE or FALSE flag. It does not change the runners.",
        professional:
          "Validation rules, search filters, access checks, and sorting all depend on comparisons. Comparing cleaned values (same case, same type) avoids subtle bugs.",
      },
      {
        heading: "Logical operators: and, or, not",
        body:
          "Combine booleans with three operators:\n- `and` is True only when **both** sides are True.\n- `or` is True when **at least one** side is True.\n- `not` flips a boolean: `not True` is `False`.\n\nExample: `age >= 18 and has_ticket` is True only if the person is an adult with a ticket. Precedence: `not` binds tightest, then `and`, then `or`. Use parentheses when mixing them: `(has_ticket or is_vip) and age >= 18`.",
        analogy:
          "\"and\" is a door with two locks: both keys are needed. \"or\" is a door with two separate entrances: either one opens it. \"not\" is the opposite sign on the door.",
        professional:
          "Permission checks use these operators constantly, for example `is_admin or (is_owner and not is_locked)`. Clear parentheses make these rules reviewable.",
      },
      {
        heading: "Membership and truthiness",
        body:
          "The `in` operator tests whether a piece of text appears inside another string: `\"py\" in \"python\"` gives `True`; it is case-sensitive. Later you will use the same operator with lists and dictionaries.\n\nEvery value has a **truthiness**: Python treats some values as false-like: `False`, `None`, `0`, `0.0`, and empty strings `\"\"`. Most other values are truth-like. `bool(value)` shows the truthiness. This matters when you check `if name:` — it means \"if name is not empty\".\n\nUse `==` for explicit comparisons. Use truthiness for simple emptiness checks.",
        professional:
          "Defensive code checks for empty input, zero quantities, and missing values before using them. Understanding truthiness prevents both false alerts and missed edge cases.",
      },
    ],
    examples: [
      {
        title: "Comparisons produce booleans",
        goal: "Read comparison results and see how strings compare.",
        code: `age = 20
print(age >= 18)
print(age == 18)
print(age != 18)
print("apple" < "banana")
print("apple" == "Apple")`,
        walkthrough: [
          { lines: "1", note: "`age` holds the integer 20." },
          { lines: "2", note: "20 is greater than or equal to 18 → True." },
          { lines: "3", note: "20 == 18 is false → False." },
          { lines: "4", note: "20 is not equal to 18 → True." },
          { lines: "5", note: "Strings compare alphabetically: a comes before b → True." },
          { lines: "6", note: "Uppercase A and lowercase a are different characters → False." },
        ],
        output: `True
False
True
True
False`,
        mistakes: [
          "Writing `age = 18` inside a comparison by accident: it assigns instead of asking.",
          "Comparing a string to a number: `\"18\" == 18` is `False` because the types differ.",
        ],
        improve:
          "Store a comparison in a named variable when you use it more than once: `is_adult = age >= 18`. The name documents the rule.",
        tryIt: "Predict `\"Zebra\" < \"apple\"`, then add a print to check.",
      },
      {
        title: "Combining conditions",
        goal: "Use and, or, not, parentheses, and `in`.",
        code: `has_ticket = True
age = 15
can_enter = has_ticket and age >= 18
print(can_enter)
print(not has_ticket or age < 12)
print((has_ticket or age >= 18) and age > 10)
print("py" in "python")`,
        walkthrough: [
          { lines: "1-2", note: "Two booleans: ticket = True, age = 15." },
          { lines: "3", note: "`True and False` → False, because only one side is true." },
          { lines: "4", note: "`not has_ticket` is False; `age < 12` is False; `False or False` → False." },
          { lines: "5", note: "Parentheses first: `True or False` → True. Then `True and (15 > 10)` → True." },
          { lines: "6", note: "The text `py` appears inside `python` → True." },
        ],
        output: `False
False
True
True`,
        mistakes: [
          "Mixing `and` and `or` without parentheses. `a or b and c` means `a or (b and c)` because `and` binds tighter.",
          "Using `|` or `&` instead of `or` / `and` for booleans.",
        ],
        improve:
          "Name each rule: `is_adult = age >= 18`, then `can_enter = has_ticket and is_adult`. Short, named rules are easier to test and change.",
        tryIt: "Change `age` to 22 and predict all four lines before running.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Write an eligibility check. Read the age (an integer) and whether the person is a member (`yes` or `no`). Print one line: `Eligible: True` or `Eligible: False`.\n\nA person is eligible when age is 18 or more AND the membership text is `yes`.\n\nExample run (inputs: 20, yes):\nEligible: True",
      requirements: [
        "Read age with `int(input())`.",
        "Read membership with `input()`.",
        "Use comparison and logical operators to compute eligibility.",
        "Print `Eligible:` followed by the boolean.",
      ],
      starter: `# Eligibility check
age = int(input())
membership = input()
`,
      solution: `age = int(input())
membership = input()
eligible = age >= 18 and membership == "yes"
print(f"Eligible: {eligible}")`,
      hints: [
        "The rule has two parts: `age >= 18` and `membership == \"yes\"`.",
        "Join the two parts with `and`.",
        "Print the whole boolean with `print(f\"Eligible: {eligible}\")`.",
      ],
      tests: [
        { name: "20, yes", input: "20\nyes", expectedOutput: "Eligible: True" },
        { name: "16, yes", input: "16\nyes", expectedOutput: "Eligible: False" },
        { name: "25, no", input: "25\nno", expectedOutput: "Eligible: False" },
        { name: "Hidden check: 18, yes", hidden: true, input: "18\nyes", expectedOutput: "Eligible: True" },
        { name: "Hidden check: 18, YES", hidden: true, input: "18\nYES", expectedOutput: "Eligible: False" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Write a login check. Read a username and a password. The correct username is `admin` and the correct password is `python123`. Print three lines:\n\nCorrect username: True\nCorrect password: True\nAccess granted: True\n\nEach line shows a boolean. Access is granted only when both are correct.\n\nExample run (inputs: admin, python123):\nCorrect username: True\nCorrect password: True\nAccess granted: True",
      requirements: [
        "Read two strings: username, then password.",
        "Compare each with the correct value using `==`.",
        "Use `and` for access granted.",
        "Print exactly the three labels shown, with the boolean results.",
        "Exact match only: `Admin` is not the same as `admin`.",
      ],
      starter: `# Login check
username = input()
password = input()
`,
      solution: `username = input()
password = input()
user_ok = username == "admin"
pass_ok = password == "python123"
print(f"Correct username: {user_ok}")
print(f"Correct password: {pass_ok}")
print(f"Access granted: {user_ok and pass_ok}")`,
      hints: [
        "Create two booleans: `user_ok = username == \"admin\"` and `pass_ok = password == \"python123\"`.",
        "The third value is `user_ok and pass_ok`. Do not retype the comparisons.",
        "Print each boolean in an f-string: `f\"Correct username: {user_ok}\"`.",
      ],
      tests: [
        { name: "Correct both", input: "admin\npython123", expectedOutput: "Correct username: True\nCorrect password: True\nAccess granted: True" },
        { name: "Wrong password", input: "admin\nwrong", expectedOutput: "Correct username: True\nCorrect password: False\nAccess granted: False" },
        { name: "Wrong everything", input: "guest\n123", expectedOutput: "Correct username: False\nCorrect password: False\nAccess granted: False" },
        { name: "Hidden check: wrong case", hidden: true, input: "Admin\npython123", expectedOutput: "Correct username: False\nCorrect password: True\nAccess granted: False" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this expression evaluate to?",
        code: `print(5 > 3 and 2 > 4)`,
        options: ["True", "False", "5", "An error"],
        answer: 1,
        explain: "`5 > 3` is True, but `2 > 4` is False. `True and False` is False.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this expression evaluate to?",
        code: `print(not (3 == 3))`,
        options: ["True", "False", "3", "An error"],
        answer: 1,
        explain: "`3 == 3` is True. `not True` flips it to False.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this expression evaluate to?",
        code: `print((True or False) and False)`,
        options: ["True", "False", "True or False", "An error"],
        answer: 1,
        explain: "Parentheses first: `True or False` is True. Then `True and False` is False.",
      },
      {
        id: "q4",
        type: "bug",
        prompt: "This code should print True when the score is at least 50, but it prints something unexpected or fails. What is the bug?",
        code: `score = 70
if score = 50:
    print("ok")`,
        options: [
          "`if` needs a boolean function",
          "`=` assigns a value; comparison needs `==` or `>=`",
          "70 cannot be compared with 50",
          "The print line should come first",
        ],
        answer: 1,
        explain: "Inside a condition you must compare: `if score >= 50:` (or `==` for equality). A single `=` is assignment and causes a SyntaxError in a condition.",
      },
      {
        id: "q5",
        type: "short",
        prompt: "What does `bool(\"\")` return? (True or False)",
        accepted: ["false"],
        explain: "An empty string is falsy, so `bool(\"\")` is False. Non-empty strings such as `\"0\"` are True.",
      },
    ],
    remediation: {
      signs: ["Used = instead of ==", "Mixed and/or without parentheses", "Confused string vs number comparison"],
      analogy:
        "Each comparison is a single question with a yes/no answer. `and` and `or` are how you chain questions together. Write the questions separately first, then combine them — like checking two items on a packing list before you combine the results.",
      steps: [
        "Write the first question alone and print it: `print(age >= 18)`.",
        "Write the second question alone and print it.",
        "Combine them with `and` or `or`, using parentheses if you mix both.",
      ],
      explainAgain:
        "Comparisons (`== != < > <= >=`) return True or False. `and` needs both sides True; `or` needs one side True; `not` flips a boolean. Use `==` to compare, never `=`. `in` checks whether text appears inside other text.",
      easier: {
        kind: "io",
        prompt: "Read one integer and print whether it is greater than 10. Example: input `15` → output `Over ten: True`.",
        requirements: ["Read an integer.", "Print `Over ten:` followed by the comparison result."],
        starter: `number = int(input())
`,
        solution: `number = int(input())
print(f"Over ten: {number > 10}")`,
        hints: ["The comparison is `number > 10`. Print `f\"Over ten: {number > 10}\"`."],
        tests: [
          { name: "15", input: "15", expectedOutput: "Over ten: True" },
          { name: "10", input: "10", expectedOutput: "Over ten: False" },
          { name: "Hidden check: -3", hidden: true, input: "-3", expectedOutput: "Over ten: False" },
        ],
      },
    },
    recap: [
      "Comparisons return booleans; `==` compares and `=` assigns.",
      "`and` needs both sides True, `or` needs one, `not` flips.",
      "`in` tests whether text appears inside text.",
      "Falsy values include `0`, `\"\"`, `False`, and `None`.",
    ],
    nextUp:
      "You now have every ingredient for decisions: values, comparisons, and boolean logic. In Level 2 you will make your programs choose between paths with if, elif, and else, and repeat work with loops.",
    jobContext:
      "Access rules, discounts, validation, and filters are all boolean expressions. Writing them as small named rules keeps business logic readable and testable.",
  },
];
