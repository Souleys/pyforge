import type { Lesson } from "./types";

export const level2Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l2-1
  {
    id: "l2-1",
    level: 2,
    order: 1,
    title: "Decisions with if and else",
    tagline: "Make your program choose between two paths.",
    minutes: 20,
    xp: 45,
    concepts: ["if statements", "else", "indentation", "conditionals"],
    prerequisites: ["l1-5"],
    objectives: [
      "Write an if statement with a correct condition.",
      "Use indentation to mark a block of code.",
      "Add an else branch for the opposite case.",
      "Predict which branch runs for a given value.",
    ],
    connectsFrom:
      "In Level 1 you built booleans with comparisons and logical operators. An if statement is where a boolean finally does its job: it chooses which code runs.",
    explain: [
      {
        heading: "Choosing what runs",
        body:
          "Until now every line ran, top to bottom. An **if statement** runs a block of code only when a condition is `True`: `if condition:` followed by an indented block. The condition is any expression that produces a boolean, such as `age >= 18` or `name == \"admin\"`.\n\nThe block is marked by **indentation** (four spaces). Indentation is not decoration — it is Python's syntax for \"these lines belong together\". When the condition is `False`, Python skips the whole block and continues after it.\n\nUse **else** to say what happens when the condition is `False`.",
        analogy:
          "An if statement is a road fork with a guard. The guard checks one yes/no question. Cars that answer yes take the top road; cars that answer no take the bottom road. Then all cars continue on the same road again.",
        professional:
          "Business rules live in if statements: apply a discount, reject invalid input, show a different message. Keeping each condition small and readable is a mark of professional code.",
      },
      {
        heading: "Two-way decisions with else",
        body:
          "The pattern is:\n`if condition:`\n`    do this when True`\n`else:`\n`    do this when False`\n\nExactly one branch runs — never both, never neither. The `:` at the end of each header is required, and both blocks must be indented by the same amount. Mixing tabs and spaces causes an `IndentationError`.",
        professional:
          "Validation is the most common if/else in backend code: if the input is valid, save it; else return an error message.",
      },
    ],
    examples: [
      {
        title: "One condition, one guarded block",
        goal: "Watch Python skip a block when the condition is False.",
        code: `temperature = 31
if temperature > 30:
    print("It is hot")
    print("Drink water")
print("Done checking")`,
        walkthrough: [
          { lines: "1", note: "The variable holds 31." },
          { lines: "2", note: "The condition `31 > 30` is True, so Python enters the indented block." },
          { lines: "3-4", note: "Both lines are indented under the if, so both run. Note the colon at the end of line 2." },
          { lines: "5", note: "Not indented: this line always runs, whether the condition was True or False." },
        ],
        output: `It is hot
Drink water
Done checking`,
        mistakes: [
          "Forgetting the colon after the condition: `if temperature > 30` causes a SyntaxError.",
          "Not indenting the block: Python raises an IndentationError.",
          "Using `=`: `if temperature = 30:` is a SyntaxError. Compare with `==` or `>=`.",
        ],
        improve: "If the condition changes, change 31 to 25 and run again. Notice that the last line still runs.",
        tryIt: "Set temperature to 25 and rerun. Then add an else branch that prints \"Nice weather\".",
      },
      {
        title: "Two-way choice with else",
        goal: "Run different code for the two possible answers.",
        code: `age = int(input("Age: "))
if age >= 18:
    print("Access granted")
else:
    print("Access denied")`,
        walkthrough: [
          { lines: "1", note: "`input()` returns text, so we convert it to a whole number." },
          { lines: "2", note: "Condition: is age at least 18?" },
          { lines: "3", note: "Runs only when the condition is True." },
          { lines: "4", note: "`else:` catches every case where the condition was False." },
          { lines: "5", note: "Runs only when the condition is False." },
        ],
        output: `Access granted
(with input 20; with input 15 it prints Access denied)`,
        mistakes: [
          "Indenting `else` to match the `if` block instead of the `if` itself.",
          "Forgetting to convert input: comparing text \"20\" with 18 raises a TypeError.",
        ],
        improve: "The condition reads like a sentence: `age >= 18`. Clear conditions make code easier to review than clever one-liners.",
        tryIt: "Run with 18, then 17. Both are boundary cases worth checking.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Write a program that reads one whole number and prints `Even` or `Odd`.\n\nHint: a number is even when dividing it by 2 leaves no remainder — use `%`.\n\nExample run (input: 8):\nEven",
      requirements: [
        "Read an integer with `int(input())`.",
        "Use an if/else statement.",
        "Print only `Even` or `Odd`.",
      ],
      starter: `number = int(input())
# Check number % 2 and print Even or Odd
`,
      solution: `number = int(input())
if number % 2 == 0:
    print("Even")
else:
    print("Odd")`,
      hints: [
        "`number % 2` gives the remainder after dividing by 2. It is 0 for even numbers.",
        "The condition is `number % 2 == 0`.",
        "Write `if number % 2 == 0:` then an indented `print(\"Even\")`, then `else:` and an indented `print(\"Odd\")`.",
      ],
      tests: [
        { name: "8 is even", input: "8", expectedOutput: "Even" },
        { name: "7 is odd", input: "7", expectedOutput: "Odd" },
        { name: "Hidden check: 0 is even", hidden: true, input: "0", expectedOutput: "Even" },
        { name: "Hidden check: negative odd", hidden: true, input: "-3", expectedOutput: "Odd" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "A signup form checks password length. Read a password as text. If it has 8 or more characters, print `Password accepted`; otherwise print `Password too short`.\n\nExample run (input: `python123`):\nPassword accepted",
      requirements: [
        "Read the password with `input()`.",
        "Use `len()` to count characters.",
        "Print exactly one of the two messages.",
      ],
      starter: `# Password length check
password = input()
`,
      solution: `password = input()
if len(password) >= 8:
    print("Password accepted")
else:
    print("Password too short")`,
      hints: [
        "`len(password)` gives the number of characters.",
        "The condition is `len(password) >= 8`.",
        "Use if/else and print the exact messages from the prompt.",
      ],
      tests: [
        { name: "Long password", input: "python123", expectedOutput: "Password accepted" },
        { name: "Short password", input: "abc", expectedOutput: "Password too short" },
        { name: "Exactly 8 characters", input: "12345678", expectedOutput: "Password accepted" },
        { name: "Hidden check: 7 characters", hidden: true, input: "1234567", expectedOutput: "Password too short" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `score = 40
if score >= 50:
    print("Pass")
print("Finished")`,
        options: ["Pass only", "Finished only", "Pass then Finished", "Nothing"],
        answer: 1,
        explain: "The condition is False, so the indented block is skipped. The last print is not indented, so it always runs.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this program print?",
        code: `number = 12
if number % 3 == 0:
    print("Divisible by 3")
else:
    print("Not divisible")`,
        options: ["Divisible by 3", "Not divisible", "Both lines", "An error"],
        answer: 0,
        explain: "12 % 3 is 0, so the condition is True and only the if branch runs.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "Why does this program fail?",
        code: `age = 20
if age >= 18
    print("Adult")`,
        options: [
          "The condition must be in parentheses",
          "The if line is missing a colon",
          "`print` cannot be indented",
          "20 is not greater than 18",
        ],
        answer: 1,
        explain: "Every if/else header ends with a colon. Without it Python raises a SyntaxError.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "When does the code inside an `else:` block run?",
        options: [
          "Always, after the if block",
          "Only when the if condition is False",
          "Only when the if condition is True",
          "Only when there is no condition",
        ],
        answer: 1,
        explain: "if and else are exclusive: the else block runs exactly when the if condition is False.",
      },
    ],
    remediation: {
      signs: ["Forgot the colon", "IndentationError", "Both branches ran"],
      analogy:
        "An if statement is a light switch. The condition is the switch position. The indented lines are the lamp that turns on only in the 'on' position. Else is a second lamp wired to the 'off' position.",
      steps: [
        "Write the condition on its own and print it: `print(age >= 18)`.",
        "Under it write `if age >= 18:` with the colon.",
        "Indent the next line by four spaces, then write `else:` aligned with `if`.",
      ],
      explainAgain:
        "`if condition:` runs the indented block only when the condition is True. `else:` runs the other block when it is False. Colons end both headers, and indentation shows which lines belong to each block.",
      easier: {
        kind: "io",
        prompt: "Read an integer. Print `Positive` if it is greater than 0, otherwise print `Not positive`.",
        requirements: ["Read an integer.", "Use if/else."],
        starter: `number = int(input())
`,
        solution: `number = int(input())
if number > 0:
    print("Positive")
else:
    print("Not positive")`,
        hints: ["Condition: `number > 0`. Print `Positive` when True, `Not positive` in else."],
        tests: [
          { name: "5", input: "5", expectedOutput: "Positive" },
          { name: "0", input: "0", expectedOutput: "Not positive" },
          { name: "Hidden check: -2", hidden: true, input: "-2", expectedOutput: "Not positive" },
        ],
      },
    },
    recap: [
      "`if condition:` runs an indented block only when the condition is True.",
      "`else:` runs the block for the False case. Exactly one branch runs.",
      "Colons and consistent four-space indentation are required.",
    ],
    nextUp:
      "if/else handles two outcomes. Real programs often have many. Next you will chain choices with elif and nest conditions inside each other.",
    jobContext:
      "Every signup form, payment check, and permission rule is a decision. Clean conditions with clear names prevent security and billing mistakes.",
  },

  // ------------------------------------------------------------------ l2-2
  {
    id: "l2-2",
    level: 2,
    order: 2,
    title: "Multiple Choices with elif and Nested Conditions",
    tagline: "Handle many outcomes and conditions inside conditions.",
    minutes: 22,
    xp: 50,
    concepts: ["elif", "nested conditions", "condition order"],
    prerequisites: ["l2-1"],
    objectives: [
      "Chain several exclusive conditions with if / elif / else.",
      "Explain why the order of elif branches matters.",
      "Write an if statement inside another if statement.",
      "Combine conditions with and/or instead of nesting when clearer.",
    ],
    connectsFrom:
      "Last lesson gave you two-way decisions. Now you extend the same idea to three, four, or more outcomes, and to decisions that depend on an earlier decision.",
    explain: [
      {
        heading: "More than two outcomes: elif",
        body:
          "**elif** means \"else, if this other condition is True\". Python checks the conditions from top to bottom and runs **only the first** branch whose condition is True. The rest are skipped, even if they would also be True. If none match, the optional `else` runs.\n\nOrder matters. If you check `score >= 70` before `score >= 90`, a score of 95 matches the first check and never reaches the higher grade. Put the most specific or highest condition first.",
        analogy:
          "elif is a triage nurse. The nurse checks the most urgent rule first. As soon as one rule matches, the patient goes to that room and the remaining rules are not checked.",
        professional:
          "Pricing tiers, status codes, and role permissions are written as if/elif chains. Reviewers always check the order of the conditions.",
      },
      {
        heading: "Conditions inside conditions",
        body:
          "An if statement can sit inside another if block: a **nested condition**. The inner if is checked only when the outer condition was True. Each nesting level adds four more spaces of indentation.\n\nDeep nesting becomes hard to read. Often you can flatten it with `and`: `if has_ticket and age >= 18:` is clearer than an if inside an if when the inner action is short. Use nesting when the inner decision only makes sense after the outer one, for example: if the user is logged in, then check whether they are an admin.",
        professional:
          "Access checks rarely exceed two levels. When they do, developers extract helper functions (Level 4) to keep the flow readable.",
      },
    ],
    examples: [
      {
        title: "Grading with if / elif / else",
        goal: "See how only the first matching branch runs.",
        code: `score = 82
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "Needs review"
print("Grade:", grade)`,
        walkthrough: [
          { lines: "2", note: "82 >= 90 is False, so Python moves to the next branch." },
          { lines: "4", note: "82 >= 80 is True. `grade` becomes \"B\" and the whole chain is skipped, including the lines below." },
          { lines: "6-8", note: "None of the remaining branches run, even the else. Exactly one branch of a chain runs." },
          { lines: "9", note: "The chosen grade is printed." },
        ],
        output: `Grade: B`,
        mistakes: [
          "Writing the conditions in ascending order: with `score >= 70` first, every score of 70+ becomes a C.",
          "Using a separate `if` for each check when the outcomes are exclusive. Separate ifs can all run; elif runs only one.",
        ],
        improve: "Boundary checks (70, 80, 90) are worth testing with the exact boundary values, for example 80 and 79.",
        tryIt: "Change score to 95 and then 69. Run both and predict the output before you reload.",
      },
      {
        title: "Nested decisions",
        goal: "Decide something only after an earlier check passes.",
        code: `has_ticket = True
age = 15
if has_ticket:
    if age >= 18:
        print("Enter: adult section")
    else:
        print("Enter: family section")
else:
    print("Buy a ticket first")`,
        walkthrough: [
          { lines: "3", note: "Outer check: does the person have a ticket? It is True, so enter the block." },
          { lines: "4", note: "Inner check: is the person 18 or older? False for 15." },
          { lines: "6-7", note: "Inner else runs. It is indented under the outer if, one level deeper than the outer else." },
          { lines: "8-9", note: "Outer else is skipped because the outer condition was True." },
        ],
        output: `Enter: family section`,
        mistakes: [
          "Indenting the inner block at the same level as the outer block.",
          "Forgetting that the outer else pairs with the outer if. Use vertical alignment as your guide.",
        ],
        improve: "The inner blocks are short here. An equivalent flat version is `if has_ticket and age >= 18:` / `elif has_ticket:` / `else:`. Choose whichever reads more clearly.",
        tryIt: "Set has_ticket to False and rerun. Then set age to 20.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Write a grade converter. Read a score (integer) and print exactly one line:\n\n90 or more → `Grade: A`\n80 to 89 → `Grade: B`\n70 to 79 → `Grade: C`\nBelow 70 → `Grade: F`\n\nExample run (input: 84):\nGrade: B",
      requirements: [
        "Read an integer score.",
        "Use one if/elif/else chain.",
        "Check the highest boundary first.",
        "Print exactly `Grade: A`, `Grade: B`, `Grade: C`, or `Grade: F`.",
      ],
      starter: `score = int(input())
# Write the if / elif / else chain
`,
      solution: `score = int(input())
if score >= 90:
    print("Grade: A")
elif score >= 80:
    print("Grade: B")
elif score >= 70:
    print("Grade: C")
else:
    print("Grade: F")`,
      hints: [
        "Start with the highest boundary: `if score >= 90:`.",
        "Each later branch can assume the earlier checks were False, so `elif score >= 80:` is enough for 80–89.",
        "Finish with `else:` printing `Grade: F`.",
      ],
      tests: [
        { name: "84 → B", input: "84", expectedOutput: "Grade: B" },
        { name: "90 → A", input: "90", expectedOutput: "Grade: A" },
        { name: "70 → C", input: "70", expectedOutput: "Grade: C" },
        { name: "69 → F", input: "69", expectedOutput: "Grade: F" },
        { name: "Hidden check: 100 → A", hidden: true, input: "100", expectedOutput: "Grade: A" },
        { name: "Hidden check: 79 → C", hidden: true, input: "79", expectedOutput: "Grade: C" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Write a shipping cost calculator. Read the order total (integer) and membership status (`yes` or `no`) on two lines. Print one line:\n\n- Free shipping when the total is 50 or more, OR the person is a member.\n- Otherwise, shipping costs 5 when the total is 25 or more.\n- Otherwise, shipping costs 10.\n\nFormat: `Shipping: Free`, `Shipping: 5`, or `Shipping: 10`.\n\nExample run (inputs: 30, yes):\nShipping: Free",
      requirements: [
        "Read the total as an integer and the membership as a string.",
        "Use an if/elif/else chain, optionally combined with `or`/`and`.",
        "Print exactly one of the three formats shown.",
      ],
      starter: `total = int(input())
member = input()
`,
      solution: `total = int(input())
member = input()
if total >= 50 or member == "yes":
    print("Shipping: Free")
elif total >= 25:
    print("Shipping: 5")
else:
    print("Shipping: 10")`,
      hints: [
        "The free-shipping rule has two ways to be true: `total >= 50 or member == \"yes\"`.",
        "Check the free rule first, because it takes priority.",
        "Then `elif total >= 25:` for the middle price, and `else:` for the highest price.",
      ],
      tests: [
        { name: "30 and yes → Free", input: "30\nyes", expectedOutput: "Shipping: Free" },
        { name: "50 and no → Free", input: "50\nno", expectedOutput: "Shipping: Free" },
        { name: "30 and no → 5", input: "30\nno", expectedOutput: "Shipping: 5" },
        { name: "10 and no → 10", input: "10\nno", expectedOutput: "Shipping: 10" },
        { name: "Hidden check: 24 and yes → Free", hidden: true, input: "24\nyes", expectedOutput: "Shipping: Free" },
        { name: "Hidden check: 25 and no → 5", hidden: true, input: "25\nno", expectedOutput: "Shipping: 5" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "What does this program print?",
        code: `value = 95
if value >= 70:
    print("Low")
elif value >= 90:
    print("High")
else:
    print("Other")`,
        options: ["High", "Low", "Low then High", "Other"],
        answer: 1,
        explain:
          "The first condition `95 >= 70` is True, so the first branch runs and the elif is never checked. Order matters.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "In an if/elif/elif/else chain where several conditions are True, how many branches run?",
        options: ["All true branches", "Exactly one — the first true branch", "Always two", "None"],
        answer: 1,
        explain: "An elif chain is exclusive: the first True condition wins and the rest of the chain is skipped.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "What does this program print?",
        code: `age = 20
if age >= 18:
    if age >= 65:
        print("Senior")
    else:
        print("Adult")
else:
    print("Minor")`,
        options: ["Senior", "Adult", "Adult then Minor", "Minor"],
        answer: 1,
        explain: "The outer check is True (20 >= 18). The inner check is False (20 >= 65), so the inner else prints Adult.",
      },
      {
        id: "q4",
        type: "bug",
        prompt: "This code should print `Big` for numbers over 100, but prints `Small` for 500. What is the bug?",
        code: `number = 500
if number > 10:
    print("Small")
elif number > 100:
    print("Big")`,
        options: [
          "500 is not bigger than 100",
          "The broader condition is checked first, so the higher branch is never reached",
          "elif cannot be used with numbers",
          "The print statements are swapped by Python",
        ],
        answer: 1,
        explain: "500 > 10 is True, so `Small` prints. Check the most specific (highest) condition first: `if number > 100:` then `elif number > 10:`.",
      },
    ],
    remediation: {
      signs: ["Branches in wrong order", "IndentationError in nested blocks", "All branches print"],
      analogy:
        "Think of a checklist that a worker reads from the top. The worker stops at the first line that applies and skips the rest. Put the strictest rule at the top of the list.",
      steps: [
        "List the ranges on paper from highest to lowest.",
        "Write one branch per range using `>=` with the lower bound of that range.",
        "Finish with `else:` for everything that is left.",
      ],
      explainAgain:
        "elif adds another exclusive choice to an if. Python runs only the first matching branch, so order the conditions from most specific to least. A nested if lives inside another if block and is indented one level deeper.",
      easier: {
        kind: "io",
        prompt: "Read an integer temperature. Print `Hot` if it is 30 or more, `Warm` if it is 15 to 29, otherwise `Cold`.",
        requirements: ["Read an integer.", "Use if/elif/else."],
        starter: `temperature = int(input())
`,
        solution: `temperature = int(input())
if temperature >= 30:
    print("Hot")
elif temperature >= 15:
    print("Warm")
else:
    print("Cold")`,
        hints: ["Check `>= 30` first, then `elif >= 15:`, then else."],
        tests: [
          { name: "35", input: "35", expectedOutput: "Hot" },
          { name: "20", input: "20", expectedOutput: "Warm" },
          { name: "10", input: "10", expectedOutput: "Cold" },
          { name: "Hidden check: 15", hidden: true, input: "15", expectedOutput: "Warm" },
        ],
      },
    },
    recap: [
      "if/elif/else runs exactly one branch: the first condition that is True.",
      "Order conditions from most specific to least specific.",
      "Nested if statements handle decisions that depend on earlier decisions; `and` can often flatten them.",
    ],
    nextUp:
      "You can branch. Programs also need to repeat work until something happens. Next: while loops and the input loop pattern.",
    jobContext:
      "Tiered pricing, HTTP status handling (400/401/404/500), and role-based access are elif chains. Wrong order here causes real bugs in production.",
  },

  // ------------------------------------------------------------------ l2-3
  {
    id: "l2-3",
    level: 2,
    order: 3,
    title: "While Loops, break and continue",
    tagline: "Repeat work until a condition changes.",
    minutes: 22,
    xp: 50,
    concepts: ["while loops", "break", "continue", "infinite loops"],
    prerequisites: ["l2-2"],
    objectives: [
      "Write a while loop with correct initialization and update.",
      "Recognise and fix an infinite loop.",
      "Use break to leave a loop early and continue to skip one round.",
      "Build a loop that reads input until a stop value arrives.",
    ],
    connectsFrom:
      "Last lesson Python chose a path. Now it can go around the same path many times. A while loop repeats a block as long as a condition stays True.",
    explain: [
      {
        heading: "Repeating while a condition is True",
        body:
          "A **while loop** repeats a block as long as its condition is `True`. Python checks the condition before every round. When it becomes `False`, the loop ends and the program continues below it.\n\nEvery working while loop has three parts: **initialize** a variable before the loop, **check** it in the condition, and **update** it inside the loop. If the update is missing, the condition never changes and the loop runs forever — an **infinite loop**.",
        analogy:
          "A while loop is a washing machine cycle. The machine checks \"is the wash still dirty?\" before each cycle. When the answer becomes no, it stops. Someone has to change the level of dirt (the update), or it spins forever.",
        professional:
          "while is right when you do not know how many rounds you need in advance: waiting for a stop command, retrying a network call, or reading input until the user types `quit`.",
      },
      {
        heading: "break and continue",
        body:
          "`break` leaves the loop immediately. `continue` skips the rest of the current round and jumps back to the condition check.\n\nA very common pattern is an **input loop**: `while True:` with an `if` inside that checks for a stop value and calls `break`. The loop is intentionally endless; the break is the exit door.",
        professional:
          "Event loops, menu systems in command-line tools, and retry logic all use break and continue. Clear exit conditions prevent hangs in production.",
      },
    ],
    examples: [
      {
        title: "Countdown: initialize, check, update",
        goal: "See the three required parts of a while loop.",
        code: `count = 3
while count > 0:
    print(count)
    count = count - 1
print("Liftoff!")`,
        walkthrough: [
          { lines: "1", note: "Initialize: `count` starts at 3." },
          { lines: "2", note: "Check: is count > 0? First round: True." },
          { lines: "3", note: "Print the current value: 3." },
          { lines: "4", note: "Update: count becomes 2. The loop jumps back to line 2 and checks again." },
          { lines: "5", note: "After count reaches 0, the check fails and the loop ends. This line runs once." },
        ],
        output: `3
2
1
Liftoff!`,
        mistakes: [
          "Forgetting `count = count - 1`: the condition stays True forever and the page or program hangs.",
          "Updating the count before printing, which shifts the output by one round.",
        ],
        improve: "`count -= 1` is the shorter, idiomatic form of `count = count - 1`.",
        tryIt: "Change count to 5 and run. Then comment out the update line and see how the runner stops the infinite loop with a timeout.",
      },
      {
        title: "Input loop with break",
        goal: "Keep asking until the user sends a stop value.",
        code: `total = 0
while True:
    value = int(input())
    if value == 0:
        break
    total = total + value
print("Total:", total)`,
        walkthrough: [
          { lines: "1", note: "Accumulator starts at 0." },
          { lines: "2", note: "`while True:` repeats forever — until a break runs." },
          { lines: "3", note: "Read the next number from the user." },
          { lines: "4-5", note: "If the number is 0, `break` leaves the loop immediately. The total line below the loop runs next." },
          { lines: "6", note: "Otherwise add the number and check the loop condition again." },
          { lines: "7", note: "Runs once, after the break." },
        ],
        output: `Total: 9
(sample run with inputs 4, 5, 0)`,
        mistakes: [
          "Forgetting `break`: the loop never stops when 0 arrives.",
          "Printing inside the loop, which prints a total after every number instead of once at the end.",
        ],
        improve: "Use a clear prompt in a real program: `int(input(\"Number (0 to stop): \"))` so users know what to do.",
        tryIt: "Run with 10, 20, 0. Then move the print inside the loop and observe the difference.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Read whole numbers, one per line, until the number 0 arrives. Print the sum of all numbers before the 0, as `Sum: N`.\n\nExample run (inputs: 4, 5, 0):\nSum: 9",
      requirements: [
        "Use a while loop.",
        "Stop when the input is 0. Do not add 0 to the sum.",
        "Print `Sum:` and the total once, after the loop.",
      ],
      starter: `total = 0
# Loop until the input is 0
`,
      solution: `total = 0
while True:
    value = int(input())
    if value == 0:
        break
    total = total + value
print("Sum:", total)`,
      hints: [
        "Start with `while True:`.",
        "Read a number with `value = int(input())`. If it is 0, use `break`.",
        "Add `total = total + value` after the check, and print after the loop.",
      ],
      tests: [
        { name: "4, 5, 0", input: "4\n5\n0", expectedOutput: "Sum: 9" },
        { name: "Only 0", input: "0", expectedOutput: "Sum: 0" },
        { name: "Negative numbers", input: "-5\n10\n0", expectedOutput: "Sum: 5" },
        { name: "Hidden check: long list", hidden: true, input: "100\n20\n3\n0", expectedOutput: "Sum: 123" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Build a login prompt with three attempts. Read passwords one per line. The correct password is `opensesame`.\n\n- If the password is correct, print `Access granted` and stop reading.\n- If three attempts are wrong, print `Locked out` and stop.\n\nExample run (inputs: wrong, opensesame):\nAccess granted",
      requirements: [
        "Allow at most 3 attempts.",
        "Use a loop and break when the password is correct.",
        "Print exactly one line: `Access granted` or `Locked out`.",
        "Do not read more lines than needed after access is granted.",
      ],
      starter: `attempts = 0
# Loop while attempts < 3
`,
      solution: `attempts = 0
while attempts < 3:
    password = input()
    if password == "opensesame":
        print("Access granted")
        break
    attempts = attempts + 1
else:
    print("Locked out")`,
      hints: [
        "Count attempts. The loop condition can be `while attempts < 3:`.",
        "Inside the loop, read a password. If it matches, print `Access granted` and `break`. Otherwise increase attempts by 1.",
        "After the loop, print `Locked out` only if access was not granted — a `while ... else:` block runs the else only when the loop ended without a break, or track a boolean flag.",
      ],
      tests: [
        { name: "Correct on first try", input: "opensesame", expectedOutput: "Access granted" },
        { name: "Correct on third try", input: "a\nb\nopensesame", expectedOutput: "Access granted" },
        { name: "Three wrong", input: "a\nb\nc", expectedOutput: "Locked out" },
        { name: "Hidden check: four wrong lines (only 3 read)", hidden: true, input: "a\nb\nc\nopensesame", expectedOutput: "Locked out" },
        { name: "Hidden check: wrong then correct", hidden: true, input: "letmein\nopensesame", expectedOutput: "Access granted" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "How many lines does this program print?",
        code: `n = 5
while n > 0:
    print(n)
    n -= 2`,
        options: ["2 lines", "3 lines", "4 lines", "5 lines"],
        answer: 1,
        explain: "The loop runs for n = 5, 3, and 1, then n becomes -1 and the condition fails. Three prints.",
      },
      {
        id: "q2",
        type: "bug",
        prompt: "Why does this loop never end?",
        code: `count = 0
while count < 5:
    print("Working")`,
        options: [
          "`count` is never increased inside the loop",
          "`print` should be outside the loop",
          "The condition should use `<=`",
          "`while` cannot print text",
        ],
        answer: 0,
        explain: "Nothing changes `count`, so `count < 5` stays True forever. Add `count += 1` inside the loop.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What does `continue` do inside a loop?",
        options: [
          "Ends the loop immediately",
          "Skips the rest of this round and checks the loop condition again",
          "Restarts the whole program",
          "Pauses the loop for one second",
        ],
        answer: 1,
        explain: "`continue` jumps to the next condition check; `break` leaves the loop entirely.",
      },
      {
        id: "q4",
        type: "predict",
        prompt: "What does this program print?",
        code: `n = 0
while n < 5:
    n += 1
    if n == 3:
        continue
    print(n)`,
        options: ["1 2 3 4 5", "1 2 4 5", "1 2 3", "1 2 4"],
        answer: 1,
        explain: "When n reaches 3, `continue` skips the print for that round. 4 and 5 still print, each on its own line.",
      },
    ],
    remediation: {
      signs: ["Infinite loop", "break placed outside the if", "Loop runs one time too many"],
      analogy:
        "A while loop is like walking up stairs while the step counter says you have not reached the top floor. Each round you take one step (update) and look at the counter again (check). `break` is jumping off the stairs; `continue` is skipping one step.",
      steps: [
        "Write the starting value on its own line: `count = 0`.",
        "Write the loop with the condition and the update inside before adding anything else.",
        "Run it, then add the work (print or sum) inside the loop.",
      ],
      explainAgain:
        "`while condition:` repeats its block until the condition becomes False. Always initialize before the loop and update inside it. `break` exits the loop immediately; `continue` skips to the next round. `while True:` with a break is the standard input loop.",
      easier: {
        kind: "io",
        prompt: "Print the numbers 1 to 3, each on its own line, using a while loop.",
        requirements: ["Use a while loop.", "Print 1, 2, 3."],
        starter: `number = 1
while number <= 3:
    # print and update
`,
        solution: `number = 1
while number <= 3:
    print(number)
    number += 1`,
        hints: ["Inside the loop: `print(number)` then `number += 1`."],
        tests: [{ name: "Prints 1 to 3", input: "", expectedOutput: "1\n2\n3" }],
      },
    },
    recap: [
      "A while loop repeats while its condition is True; initialize before and update inside.",
      "Missing updates cause infinite loops; the code runner stops them with a timeout.",
      "`break` leaves the loop; `continue` skips the rest of the current round.",
      "`while True:` plus a break is the standard input-loop pattern.",
    ],
    nextUp:
      "while repeats until something changes. When you know the number of rounds — or want to visit every item — Python's for loop is the better tool. Next lesson.",
    jobContext:
      "Retry loops with a maximum number of attempts, worker loops, and CLI menus all use while. A missing update is a classic production outage cause.",
  },

  // ------------------------------------------------------------------ l2-4
  {
    id: "l2-4",
    level: 2,
    order: 4,
    title: "For Loops, range and Nested Loops",
    tagline: "Repeat for a known number of rounds or over collections.",
    minutes: 22,
    xp: 55,
    concepts: ["for loops", "range", "loop nesting", "accumulation"],
    prerequisites: ["l2-3"],
    objectives: [
      "Use for loops with range() in its three forms.",
      "Use the accumulator pattern to build sums and counts.",
      "Write nested loops and predict their order of execution.",
      "Choose between for and while for a given task.",
    ],
    connectsFrom:
      "while repeats while a condition holds. for loops repeat once for each value in a sequence — perfect for \"do this 5 times\" or \"do this for every item\", which you will also use with lists and dictionaries in Level 3.",
    explain: [
      {
        heading: "for loops and range",
        body:
          "A **for loop** takes each value from a sequence, one at a time, and runs the block with that value in the loop variable: `for number in range(1, 6):` runs for 1, 2, 3, 4, 5.\n\n`range` has three forms:\n- `range(5)` → 0, 1, 2, 3, 4 (starts at 0, stops **before** 5)\n- `range(1, 6)` → 1, 2, 3, 4, 5 (start included, stop excluded)\n- `range(2, 11, 2)` → 2, 4, 6, 8, 10 (step 2)\n\nThe loop variable is a normal variable. After the loop it keeps the last value. The stopping value of range is always excluded — this is the single most common off-by-one mistake.",
        analogy:
          "A for loop is a conveyor belt of numbered boxes. Python takes one box at a time, does the same work, then takes the next. When the belt is empty, the loop ends. `range` decides how many boxes are on the belt.",
        professional:
          "for loops are the default for processing every record in a batch: every row in a CSV file, every user in a report, every item in an order.",
      },
      {
        heading: "Accumulating results",
        body:
          "The **accumulator pattern** combines a running value with a loop: create `total = 0` before the loop, update `total += value` inside, and use `total` after the loop. Counting follows the same shape with `count += 1`. If you create the accumulator *inside* the loop, it resets each round.\n\n`continue` works in for loops too: it skips the rest of the current value.",
        professional:
          "Totals, averages, filtered counts, and grouped statistics all use this pattern. It is the foundation of data processing with plain Python.",
      },
      {
        heading: "Nested loops",
        body:
          "A **nested loop** places one loop inside another. The inner loop runs completely for **each** round of the outer loop. If the outer loop runs 3 times and the inner loop runs 4 times, the inner block runs 12 times.\n\nUse nesting for grids, tables, and pair combinations (products of two sets). Keep inner loops short; if nesting gets three levels deep, look for a clearer approach.",
        professional:
          "Nested loops generate tables, compare records against rules, and combine groups. They are also a common performance hotspot with large data, which you will learn to recognise in Level 10.",
      },
    ],
    examples: [
      {
        title: "Running total with range",
        goal: "Combine range with the accumulator pattern.",
        code: `total = 0
for number in range(1, 6):
    total += number
    print(number, "running total:", total)
print("Sum:", total)`,
        walkthrough: [
          { lines: "1", note: "The accumulator starts at 0, outside the loop." },
          { lines: "2", note: "`range(1, 6)` produces 1, 2, 3, 4, 5. The stop value 6 is not included." },
          { lines: "3", note: "Adds the current number to the running total." },
          { lines: "4", note: "Prints the number and the total so far. Each round prints one line." },
          { lines: "5", note: "After the loop, prints the final sum once." },
        ],
        output: `1 running total: 1
2 running total: 3
3 running total: 6
4 running total: 10
5 running total: 15
Sum: 15`,
        mistakes: [
          "Writing `range(1, 5)`: that stops at 4 and gives 10, not 15.",
          "Putting `total = 0` inside the loop: the total resets to 0 every round.",
        ],
        improve: "In real code you would use `sum(range(1, 6))`. The loop version is how you learn the pattern; built-ins save time later.",
        tryIt: "Change the range to `range(1, 11)` and predict the final sum (the sum of 1 to 10).",
      },
      {
        title: "Nested loops for a multiplication grid",
        goal: "See how the inner loop completes for each outer round.",
        code: `for row in range(1, 4):
    for col in range(1, 4):
        print(row * col, end=" ")
    print()`,
        walkthrough: [
          { lines: "1", note: "Outer loop: row takes 1, then 2, then 3." },
          { lines: "2", note: "Inner loop starts again from the beginning for every row: col takes 1, 2, 3." },
          { lines: "3", note: "Prints the product. `end=\" \"` keeps output on one line with a space instead of a newline." },
          { lines: "4", note: "After the inner loop finishes a row, `print()` with no arguments moves to the next line." },
        ],
        output: `1 2 3 
2 4 6 
3 6 9`,
        mistakes: [
          "Putting `print()` inside the inner loop: every number lands on its own line.",
          "Swapping the loop variables so the table reads transposed.",
        ],
        improve: "For aligned columns use a width in the format string: `print(f\"{row * col:2}\", end=\" \")`.",
        tryIt: "Change the grid to 5 by 5. Count how many numbers print in total (25).",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "Write a times-table printer. Read an integer n, then print 5 lines in the format `n x i = result` for i from 1 to 5.\n\nExample run (input: 3):\n3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15",
      requirements: [
        "Read an integer n.",
        "Use a for loop with range(1, 6).",
        "Print exactly one line per round in the format `n x i = product`.",
      ],
      starter: `n = int(input())
# Use a for loop over range(1, 6)
`,
      solution: `n = int(input())
for i in range(1, 6):
    print(f"{n} x {i} = {n * i}")`,
      hints: [
        "Loop variable `i` goes from 1 to 5: `for i in range(1, 6):`.",
        "Inside the loop, print an f-string with `n`, the letter x, `i`, an equals sign, and `n * i`.",
        "`print(f\"{n} x {i} = {n * i}\")` produces the expected line.",
      ],
      tests: [
        {
          name: "Table for 3",
          input: "3",
          expectedOutput: "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15",
        },
        {
          name: "Table for 7",
          input: "7",
          expectedOutput: "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35",
        },
        {
          name: "Hidden check: table for 0",
          hidden: true,
          input: "0",
          expectedOutput: "0 x 1 = 0\n0 x 2 = 0\n0 x 3 = 0\n0 x 4 = 0\n0 x 5 = 0",
        },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "Write a vowel counter. Read a word as text and count how many vowels (a, e, i, o, u) it has. The count must ignore case: `A` counts as a vowel.\n\nPrint `Vowels: N`.\n\nExample run (input: education):\nVowels: 5",
      requirements: [
        "Read the word with `input()`.",
        "Use a for loop over the word's characters, and `if ... in \"aeiou\"` to test each letter.",
        "Convert to lowercase first with `.lower()` so uppercase vowels count.",
        "Print `Vowels:` followed by the count.",
      ],
      starter: `word = input()
vowels = 0
# Loop over the characters of word.lower()
`,
      solution: `word = input()
vowels = 0
for letter in word.lower():
    if letter in "aeiou":
        vowels += 1
print(f"Vowels: {vowels}")`,
      hints: [
        "A for loop can walk over a string directly: `for letter in word.lower():`.",
        "Test membership: `if letter in \"aeiou\":`. Then add 1 to a counter.",
        "Create `vowels = 0` before the loop and print `f\"Vowels: {vowels}\"` after it.",
      ],
      tests: [
        { name: "education", input: "education", expectedOutput: "Vowels: 5" },
        { name: "rhythm", input: "rhythm", expectedOutput: "Vowels: 0" },
        { name: "PYTHON", input: "PYTHON", expectedOutput: "Vowels: 1" },
        { name: "Hidden check: empty input", hidden: true, input: "\n", expectedOutput: "Vowels: 0" },
        { name: "Hidden check: mixed", hidden: true, input: "Queueing", expectedOutput: "Vowels: 5" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "predict",
        prompt: "How many numbers does `range(2, 10, 2)` produce?",
        options: ["4", "5", "6", "8"],
        answer: 0,
        explain: "It produces 2, 4, 6, 8 — four numbers. The stop value 10 is excluded.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What does this program print?",
        code: `total = 0
for i in range(1, 4):
    total = total + i
print(total)`,
        options: ["3", "4", "6", "10"],
        answer: 2,
        explain: "The loop runs for 1, 2, 3: 1 + 2 + 3 = 6. `range(1, 4)` excludes 4.",
      },
      {
        id: "q3",
        type: "predict",
        prompt: "How many times does the inner print run?",
        code: `for a in range(3):
    for b in range(2):
        print(a, b)`,
        options: ["2", "3", "5", "6"],
        answer: 3,
        explain: "The outer loop runs 3 times; for each of those the inner loop runs 2 times: 3 × 2 = 6.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "When is a while loop a better choice than a for loop?",
        options: [
          "When you process every item in a list",
          "When you know the exact number of rounds in advance",
          "When the number of rounds depends on something you cannot know ahead of time",
          "For loops cannot print output",
        ],
        answer: 2,
        explain: "Use for when you iterate over a sequence or a known count. Use while when repetition depends on a changing condition, like reading input until a stop value.",
      },
    ],
    remediation: {
      signs: ["Off-by-one range", "Accumulator reset inside the loop", "Inner loop not restarting as expected"],
      analogy:
        "range is a fence from start to stop. It includes the starting post but never includes the far fence post. For the numbers 1 to 5 you build the fence from 1 to 6.",
      steps: [
        "Write `for i in range(1, 6): print(i)` and run it to see exactly which values appear.",
        "Add the accumulator before the loop and check the total after.",
        "Only then add print statements inside the loop.",
      ],
      explainAgain:
        "`for variable in range(start, stop, step):` repeats for each number from start up to stop (not including stop). Accumulators start before the loop and update inside. A nested loop runs the inner loop fully for each outer round.",
      easier: {
        kind: "io",
        prompt: "Print the numbers 3, 6, 9 using a for loop with range(3, 10, 3).",
        requirements: ["Use range with a step of 3.", "Print each number on its own line."],
        starter: `for number in range(3, 10, 3):
    print(number)`,
        solution: `for number in range(3, 10, 3):
    print(number)`,
        hints: ["The starter already works. Run it, then change it to print 4, 8, 12."],
        tests: [{ name: "Prints 3, 6, 9", input: "", expectedOutput: "3\n6\n9" }],
      },
    },
    recap: [
      "`for` iterates over a sequence; `range(start, stop, step)` excludes the stop value.",
      "Accumulators are created before the loop, updated inside, used after.",
      "Nested loops run the inner loop completely for each outer round.",
      "Use for for known counts and collections; use while for condition-driven repetition.",
    ],
    nextUp:
      "Your programs now make decisions and repeat work. Before going further, you need a reliable way to find out why a program does something wrong. That is the next lesson: debugging fundamentals.",
    jobContext:
      "Batch jobs, report generators, and data pipelines are built from for loops. The accumulator pattern is the basis of statistics and summaries in every backend.",
  },

  // ------------------------------------------------------------------ l2-5
  {
    id: "l2-5",
    level: 2,
    order: 5,
    title: "Debugging Fundamentals",
    tagline: "Read errors calmly, find bugs systematically, fix them once.",
    minutes: 22,
    xp: 55,
    concepts: ["debugging", "tracebacks", "error types", "logic errors"],
    prerequisites: ["l2-4"],
    objectives: [
      "Read a Python traceback and find the failing line.",
      "Name the common error types and their usual causes.",
      "Use print debugging to compare expected and actual values.",
      "Debug a loop and a type bug step by step.",
    ],
    connectsFrom:
      "You now write decisions and loops. Bugs grow with programs, so you need a method. Everything here uses only what you already know: print, variables, conditions, and loops. In Level 5 you will add tools that catch errors more gracefully.",
    explain: [
      {
        heading: "Errors are information, not failure",
        body:
          "When Python cannot run your code, it prints a **traceback**: a report of what happened. Read it from the **bottom up**. The last line shows the error type and a message, for example `NameError: name 'heigth' is not defined`. The line just above (or in your editor) shows the file and **line number** where it happened.\n\nCommon error types:\n- `SyntaxError`: grammar is broken, like a missing colon or bracket. Check the line in the message and the line just above it.\n- `NameError`: a name is used before it is created, or it is spelled differently.\n- `TypeError`: an operation got the wrong type, like `\"5\" + 3`.\n- `ValueError`: a function got the right type but a bad value, like `int(\"abc\")`.\n- `IndentationError`: a block is not aligned.",
        analogy:
          "A traceback is a car's dashboard warning light plus a diagnostic code. It is not the mechanic scolding you. It tells you which system failed and where to look first.",
        professional:
          "Developers read tracebacks dozens of times a day. Looking at the last line first and the line number second is the fastest professional habit.",
      },
      {
        heading: "Logic errors: no message, wrong result",
        body:
          "A **logic error** runs without any error message but gives the wrong answer. The tool for logic errors is **print debugging**: print the expected value, the actual value, and the intermediate values at the moment just before things go wrong. Compare input → processing → output.\n\nUse this loop: (1) Reproduce the bug with the smallest input you can. (2) Find the first step where actual differs from expected. (3) Form one hypothesis. (4) Change one line and rerun. Never change several lines at once — you will not know which change worked.",
        professional:
          "Senior developers are not people who never write bugs. They are people who shrink a bug quickly. Small reproduction cases and one-change-at-a-time fixes are the core of that skill.",
      },
    ],
    examples: [
      {
        title: "Print debugging on a running total",
        goal: "See intermediate values to locate where a wrong total begins.",
        code: `total = 0
for n in range(1, 4):
    total += n
    print(f"DEBUG: after {n}, total={total}")
print("Final total:", total)`,
        walkthrough: [
          { lines: "1", note: "The accumulator starts at 0." },
          { lines: "2", note: "The loop should run for 1, 2, 3. If the final total were 3 instead of 6, you would check whether the range stopped early." },
          { lines: "3-4", note: "The DEBUG line shows the state after every round. Reading the sequence 1 → 3 → 6 tells you the loop ran for 1, 2, and 3." },
          { lines: "5", note: "The final result matches the last debug line: 6." },
        ],
        output: `DEBUG: after 1, total=1
DEBUG: after 2, total=3
DEBUG: after 3, total=6
Final total: 6`,
        mistakes: [
          "Leaving debug prints in finished code. Remove them, or replace them with proper logging in Level 9.",
          "Printing only the final result, which hides where the calculation first went wrong.",
        ],
        improve: "Prefix debug lines with a marker such as `DEBUG:` so they are easy to find and remove later.",
        tryIt: "Change the range to `range(1, 3)` and predict the new final total before running.",
      },
      {
        title: "The same bug in two places: type and off-by-one",
        goal: "Practise comparing expected and actual output.",
        code: `# Expected: read two numbers and print their sum
a = int(input("First: "))
b = int(input("Second: "))
result = a + b
print("DEBUG a:", a, "type:", type(a).__name__)
print("DEBUG result:", result)
print("Sum:", result)`,
        walkthrough: [
          { lines: "1-2", note: "Both inputs are wrapped in `int()`, so they are whole numbers, not text." },
          { lines: "3", note: "With numbers, `+` adds. With strings, `+` would glue them together (\"53\" instead of 8)." },
          { lines: "4-5", note: "Debug prints confirm the type and the computed result before the final print." },
          { lines: "6", note: "If the output still looks wrong, compare it with the debug line above: the bug is before the print, not in it." },
        ],
        output: `Sum: 8
(sample run with inputs 5 and 3)`,
        mistakes: [
          "Assuming `print` is wrong. Print rarely lies — check the values going into it.",
          "Fixing the symptom in one place without checking whether the same bug exists elsewhere (for example, another `input()` without `int()`).",
        ],
        improve: "Use meaningful prompt text and convert immediately: `a = int(input(\"First: \"))`.",
        tryIt: "Remove `int()` from the second input and run with 5 and 3. Read the error message and note its line number.",
      },
    ],
    guided: {
      kind: "io",
      prompt:
        "This program should print the sum of 5 and 3, which is 8. Instead it prints 53. Find and fix the bug so it prints `8`.\n\nStarter:\na = \"5\"\nb = \"3\"\nprint(a + b)",
      requirements: [
        "Keep the two variables and the print.",
        "Convert the values to numbers so `+` adds instead of joining text.",
        "Output must be exactly `8`.",
      ],
      starter: `a = "5"
b = "3"
print(a + b)`,
      solution: `a = int("5")
b = int("3")
print(a + b)`,
      hints: [
        "The `+` operator on two strings joins them into \"53\". The values are text, not numbers.",
        "Convert each value with `int()`.",
        "`a = int(\"5\")` and `b = int(\"3\")` makes `a + b` equal to 8.",
      ],
      tests: [
        { name: "Prints 8, not 53", input: "", expectedOutput: "8" },
      ],
    },
    independent: {
      kind: "io",
      prompt:
        "This program should print `Sum: 15` (the sum of the numbers 1 to 5). It prints `Sum: 10` instead. Find the bug and fix it without removing the loop.\n\nStarter:\ntotal = 0\nfor n in range(1, 5):\n    total += n\nprint(\"Sum:\", total)",
      requirements: [
        "Keep the loop and the variable names.",
        "Change only what is needed to make the sum correct.",
        "Output must be exactly `Sum: 15`.",
      ],
      starter: `total = 0
for n in range(1, 5):
    total += n
print("Sum:", total)`,
      solution: `total = 0
for n in range(1, 6):
    total += n
print("Sum:", total)`,
      hints: [
        "Test the range first: add `print(n)` inside the loop to see which values it actually visits.",
        "`range(1, 5)` produces 1, 2, 3, 4. The stop value is excluded, so 5 never arrives.",
        "Change the stop value to 6: `range(1, 6)`.",
      ],
      tests: [
        { name: "Prints Sum: 15", input: "", expectedOutput: "Sum: 15" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "A traceback says `NameError: name 'scroe' is not defined` on line 7. What is the most likely cause?",
        options: [
          "Line 7 is indented with spaces instead of tabs",
          "The variable is spelled `scroe` on line 7 but `score` where it was created",
          "The type of the value is wrong",
          "Python ran out of memory",
        ],
        answer: 1,
        explain: "NameError means Python has no variable with that exact name. It is almost always a typo or a variable used before assignment.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which error type is reported when you forget the colon after an `if` condition?",
        options: ["NameError", "TypeError", "SyntaxError", "ValueError"],
        answer: 2,
        explain: "A missing colon breaks Python's grammar, so the interpreter reports a SyntaxError before running anything.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Your program runs with no error message but prints the wrong average. What kind of bug is this?",
        options: ["Syntax error", "Logic error", "Type error", "Import error"],
        answer: 1,
        explain: "No error message but wrong output is a logic error. Use print debugging to compare intermediate values with what you expect.",
      },
      {
        id: "q4",
        type: "predict",
        prompt: "What error does this code raise?",
        code: `age = "20"
print(age + 5)`,
        options: ["NameError", "TypeError", "ValueError", "No error — prints 25"],
        answer: 1,
        explain: "`age` is a string. Adding an int to a string is not allowed, so Python raises a TypeError. Convert first with `int(age)`.",
      },
    ],
    remediation: {
      signs: ["Changed several lines at once", "Ignored line number in error", "Could not find the off-by-one"],
      analogy:
        "Debugging is detective work. The traceback is the witness statement: where the problem was noticed. Print statements are security cameras placed along the route. You check one camera at a time to see where the plan went off course.",
      steps: [
        "Copy the error's last line and line number into a note.",
        "Print the value and type of each variable just before the failing line.",
        "Change one line, rerun, and check whether the output moved closer to expected.",
      ],
      explainAgain:
        "Read tracebacks bottom-up: last line = error type and message, then the line number in your code. SyntaxError means grammar; NameError means a name does not exist; TypeError means wrong type; ValueError means wrong value. For logic errors, print intermediate values and compare with expected results.",
      easier: {
        kind: "io",
        prompt: "Fix this program so it prints `Total: 30`. Starter: `total = \"10\" + \"20\"` then `print(\"Total:\", total)`",
        requirements: ["Convert the text values to numbers.", "Output `Total: 30`."],
        starter: `total = "10" + "20"
print("Total:", total)`,
        solution: `total = int("10") + int("20")
print("Total:", total)`,
        hints: ["`\"10\" + \"20\"` joins text into \"1020\". Wrap both values in `int()`."],
        tests: [{ name: "Prints Total: 30", input: "", expectedOutput: "Total: 30" }],
      },
    },
    recap: [
      "Read tracebacks bottom-up: error message first, then line number.",
      "SyntaxError = grammar, NameError = missing name, TypeError = wrong type, ValueError = bad value.",
      "Logic errors need print debugging: compare intermediate values with expected values.",
      "Change one thing at a time and use the smallest failing input.",
    ],
    nextUp:
      "You can now control logic and fix it when it breaks. You are ready for bigger data. In Level 3 you will store many values in lists, tuples, dictionaries, and sets — and your programs will start to feel powerful.",
    jobContext:
      "Debugging is the skill employers notice fastest in juniors. Reproducing bugs with small inputs and reading tracebacks quickly makes you useful on a real codebase from week one.",
  },
];
