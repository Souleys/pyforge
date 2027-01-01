import type { Lesson } from "./types";

export const extraLessons: Lesson[] = [
  {
    id: "l9-3",
    level: 9,
    order: 3,
    title: "Logging and Debugging Larger Programs",
    tagline: "See what a running program did, without turning every line into a print.",
    minutes: 24,
    xp: 70,
    concepts: ["logging", "log levels", "traceback", "debugging"],
    prerequisites: ["l9-2"],
    objectives: [
      "Choose DEBUG, INFO, WARNING, or ERROR for a message.",
      "Read a traceback from the error upward.",
      "Replace leftover debug prints with logging.",
      "Keep secrets out of log messages.",
    ],
    connectsFrom:
      "Tests catch cases you already thought of. Logs show what the program did when nobody was watching. This lesson turns print debugging into a timeline you can read later.",
    explain: [
      {
        heading: "Logs are a timeline with levels",
        body:
          "The `logging` module writes messages with a level. `DEBUG` is detail for development. `INFO` is a normal milestone, such as a server starting. `WARNING` means something unexpected happened and the program continued. `ERROR` means an operation failed.\n\nConfigure logging once, near the start of the program: `logging.basicConfig(level=logging.INFO)`. Then call `logging.info(\"started\")` instead of `print`. In production you can raise the level so debug detail stays quiet.",
        analogy:
          "A log is a ship's logbook. Each line has a time and a severity. You do not shout every small event at the same volume as a fire.",
        professional:
          "On-call engineers start with logs and the traceback. A clear INFO line and a useful ERROR line save more time than a pile of leftover prints.",
      },
      {
        heading: "Read the traceback from the bottom",
        body:
          "When Python stops with an error, the last line names the exception, such as `ValueError: invalid literal`. The lines above show the call stack. Start at the error, then walk upward until you reach your own file.\n\nDo not log passwords, API keys, or full payment details. Log the user id and the operation, not the secret.",
        professional:
          "A traceback is evidence. Copy it into the bug report before you change code, so the next person can see the original failure.",
      },
    ],
    examples: [
      {
        title: "Count only the error lines",
        goal: "Treat log lines as data: keep the ones that start with ERROR.",
        code: `lines = ["INFO started", "WARNING cache miss", "ERROR disk full", "INFO stopped"]
errors = [line for line in lines if line.startswith("ERROR")]
print(len(errors))
print(errors[0])`,
        walkthrough: [
          { lines: "1", note: "Each string is one log line. The first word is the level." },
          { lines: "2", note: "The list comprehension keeps a line only when it starts with ERROR." },
          { lines: "3-4", note: "One error was found, and that line is printed." },
        ],
        output: "1\nERROR disk full",
        mistakes: ["Checking `in` instead of `startswith`, which would also match a line that only mentions the word ERROR later."],
        improve: "In a real program, `logging.error(\"disk full\")` writes the level for you.",
        tryIt: "Also count WARNING lines and print that count.",
      },
      {
        title: "Find the failing function name",
        goal: "Pull the function name out of a one-line traceback summary.",
        code: `trace = "File app.py, line 12, in withdraw"
name = trace.split(" in ")[-1]
print(name)`,
        walkthrough: [
          { lines: "1", note: "This is a shortened traceback frame: file, line, and function." },
          { lines: "2", note: "`split(\" in \")` breaks the text at the word in. The last piece is the function name." },
          { lines: "3", note: "The program prints withdraw." },
        ],
        output: "withdraw",
        mistakes: ["Splitting on spaces alone, which also splits the file name."],
        tryIt: "Change the function name in the trace and predict the output.",
      },
    ],
    guided: {
      kind: "io",
      prompt: "Read log lines until a blank line. Print how many lines start with ERROR.",
      requirements: ["Stop reading when input() returns an empty line.", "Count only lines that start with ERROR.", "Print the count as a single integer."],
      starter: "# Count ERROR lines\n",
      solution: `count = 0
while True:
    try:
        line = input()
    except EOFError:
        break
    if line == "":
        break
    if line.startswith("ERROR"):
        count += 1
print(count)`,
      hints: ["Use a while loop and stop on an empty line.", "startswith(\"ERROR\") checks the level.", "Print only the number."],
      tests: [
        { name: "Two errors", input: "INFO ok\nERROR one\nWARNING x\nERROR two\n\n", expectedOutput: "2" },
        { name: "Hidden: no errors", hidden: true, input: "INFO ok\n\n", expectedOutput: "0" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `error_messages(lines)` that returns the text after `ERROR ` for each line that starts with `ERROR `. Keep the original order.",
      requirements: ["Return a list of strings.", "Ignore lines that are not errors.", "Do not include the ERROR prefix."],
      starter: "def error_messages(lines):\n    return []\n",
      solution: `def error_messages(lines):
    out = []
    for line in lines:
        if line.startswith("ERROR "):
            out.append(line[6:])
    return out`,
      hints: ["Loop over the lines.", "startswith(\"ERROR \") includes the space.", "Slice from index 6 to drop `ERROR `."],
      tests: [
        { name: "Keeps error text", code: "assert error_messages(['INFO a', 'ERROR disk', 'ERROR net']) == ['disk', 'net']" },
        { name: "Hidden: empty", hidden: true, code: "assert error_messages([]) == []" },
        { name: "Hidden: prefix only", hidden: true, code: "assert error_messages(['ERROR']) == []" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "Which level fits a recoverable problem?", options: ["DEBUG", "INFO", "WARNING", "NOTSET"], answer: 2, explain: "WARNING means the program continued after something unexpected." },
      { id: "q2", type: "mcq", prompt: "Where should you start reading a traceback?", options: ["The first frame", "The last line", "The import list", "The README"], answer: 1, explain: "The last line is the error that stopped the program." },
      { id: "q3", type: "predict", prompt: "What does this print?", code: "print('ERROR disk'.startswith('ERROR'))", options: ["False", "True", "ERROR", "An error"], answer: 1, explain: "The string starts with ERROR, so startswith returns True." },
      { id: "q4", type: "bug", prompt: "This should count errors, but it counts every line. What is wrong?", code: "count = 0\nfor line in lines:\n    count += 1\nprint(count)", options: ["count starts at 0", "The loop never checks startswith('ERROR')", "print cannot show a number", "lines must be a tuple"], answer: 1, explain: "Every line increments count. The level check is missing." },
    ],
    remediation: {
      signs: ["Counted every line", "Missed the blank-line stop", "Confused WARNING with ERROR"],
      analogy: "A log level is a label on a folder. You only open the ERROR folder when you want failures.",
      steps: ["Print each line first.", "Add the startswith check.", "Then count."],
      explainAgain: "Read lines until a blank line. Increase the count only when the line starts with ERROR. Print the count once at the end.",
      easier: {
        kind: "io",
        prompt: "Print 1 if the input line starts with ERROR, otherwise print 0.",
        requirements: ["Read one line.", "Print 1 or 0."],
        starter: "line = input()\n",
        solution: "line = input()\nprint(1 if line.startswith('ERROR') else 0)",
        hints: ["Use startswith.", "Print 1 or 0."],
        tests: [
          { name: "Error line", input: "ERROR x", expectedOutput: "1" },
          { name: "Info line", input: "INFO x", expectedOutput: "0" },
        ],
      },
    },
    recap: ["Pick a log level for the message.", "Read a traceback from the error upward.", "Count or filter log lines by their prefix.", "Do not log secrets."],
    nextUp: "Next you will review and refactor code in small steps that tests can defend.",
    jobContext: "On-call work starts with logs and the traceback, not with a guess.",
  },
];
