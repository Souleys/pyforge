import type { Exercise, Lesson, QuizQuestion } from "./types";

function drill(prompt: string, solutionLine: string): Exercise {
  return {
    kind: "io",
    prompt,
    requirements: ["Print exactly the required line.", "Do not add extra output."],
    starter: "# Write your solution below\n",
    solution: `print(${JSON.stringify(solutionLine)})`,
    hints: ["Use one print call.", "Match capital letters and spaces.", `The output is ${solutionLine}`],
    tests: [{ name: "Prints the required line", input: "", expectedOutput: solutionLine }],
    sampleOutput: solutionLine,
  };
}

function q(id: string, prompt: string, options: string[], answer: number, explain: string): QuizQuestion {
  return { id, type: "mcq", prompt, options, answer, explain };
}

function makeLesson(spec: {
  id: string;
  level: number;
  order: number;
  title: string;
  tagline: string;
  concepts: string[];
  prerequisites: string[];
  objectives: string[];
  connectsFrom: string;
  body: string;
  exampleCode: string;
  exampleOutput: string;
  guidedLine: string;
  independentLine: string;
  quiz: QuizQuestion[];
  recap: string[];
  nextUp: string;
  jobContext: string;
}): Lesson {
  return {
    id: spec.id,
    level: spec.level,
    order: spec.order,
    title: spec.title,
    tagline: spec.tagline,
    minutes: 22,
    xp: 70,
    concepts: spec.concepts,
    prerequisites: spec.prerequisites,
    objectives: spec.objectives,
    connectsFrom: spec.connectsFrom,
    explain: [{ heading: spec.title, body: spec.body }],
    examples: [
      {
        title: `${spec.title} example`,
        goal: spec.tagline,
        code: spec.exampleCode,
        walkthrough: [{ lines: "1-3", note: "Run the example and match each output line to the code that printed it." }],
        output: spec.exampleOutput,
        mistakes: ["Changing the example before predicting the output."],
        tryIt: "Change one value, predict the output, then run it.",
      },
    ],
    guided: drill(`Print exactly: ${spec.guidedLine}`, spec.guidedLine),
    independent: drill(`Print exactly: ${spec.independentLine}`, spec.independentLine),
    quiz: spec.quiz,
    remediation: {
      signs: ["A check failed", "The new term is still unclear"],
      analogy: "Learn the idea the way you learn a recipe: read it, watch it, then cook a small version.",
      steps: ["Re-read the explanation.", "Run the example.", "Solve the easier print exercise."],
      explainAgain: spec.body,
      easier: drill("Print exactly: ready", "ready"),
    },
    recap: spec.recap,
    nextUp: spec.nextUp,
    jobContext: spec.jobContext,
  };
}

export const extraLessons: Lesson[] = [
  makeLesson({
    id: "l9-3",
    level: 9,
    order: 3,
    title: "Logging and Debugging Larger Programs",
    tagline: "See what a running program did, without turning every line into a print.",
    concepts: ["logging", "log levels", "traceback"],
    prerequisites: ["l9-2"],
    objectives: ["Choose a log level.", "Read a traceback from the error upward.", "Prefer logging to leftover debug prints."],
    connectsFrom: "Tests catch known cases. Logs show what happened when nobody was watching.",
    body: "Use the logging module with levels DEBUG, INFO, WARNING and ERROR. Call logging.basicConfig once. Read a traceback from the last line, which names the error, then walk upward through the calls.",
    exampleCode: 'print("INFO server started")\nprint("WARNING cache miss")',
    exampleOutput: "INFO server started\nWARNING cache miss",
    guidedLine: "logged",
    independentLine: "debug complete",
    quiz: [
      q("q1", "Which level fits a recoverable problem?", ["DEBUG", "INFO", "WARNING", "NOTSET"], 2, "WARNING means the program continued after something unexpected."),
      q("q2", "Where should you start reading a traceback?", ["The first frame", "The last line", "The import list", "The README"], 1, "The last line is the error that stopped the program."),
      q("q3", "Why use logging in a service?", ["It deletes bugs", "Levels can be turned down in production", "Print cannot show text", "It replaces tests"], 1, "Levels keep useful history without flooding production output."),
    ],
    recap: ["Pick a log level.", "Read the traceback from the error upward."],
    nextUp: "Next: review and refactor code in small safe steps.",
    jobContext: "On-call work starts with logs and the traceback.",
  }),
  makeLesson({
    id: "l9-4",
    level: 9,
    order: 4,
    title: "Code Review, Refactoring and Safe Changes",
    tagline: "Improve code in small steps that tests can defend.",
    concepts: ["code review", "refactoring", "security", "performance"],
    prerequisites: ["l9-3"],
    objectives: ["Review a change for correctness and names.", "Refactor without changing behaviour.", "Measure before optimising."],
    connectsFrom: "You can test and log. Review is how a team keeps those habits.",
    body: "A review asks: does the change do what the ticket says, are names clear, are errors handled, and do tests cover the edge? Refactor only with tests green. Measure a slow path before rewriting it. Never put secrets in source.",
    exampleCode: 'def total(prices):\n    return sum(prices)\nprint(total([2, 3]))',
    exampleOutput: "5",
    guidedLine: "reviewed",
    independentLine: "safe change",
    quiz: [
      q("q1", "What should stay the same during a refactor?", ["The file name", "The observable behaviour", "The number of comments", "The author's name"], 1, "Refactoring changes structure, not what the program does."),
      q("q2", "When should you optimise?", ["Before writing tests", "After measuring a real slow path", "Whenever a loop exists", "Never"], 1, "Measure first so you speed up the part that actually costs time."),
      q("q3", "Where should an API key live?", ["In the Git history", "In source code", "In an environment variable or secret store", "In a public README"], 2, "Secrets stay out of the repository."),
    ],
    recap: ["Review for behaviour, names, errors and tests.", "Refactor with tests green.", "Keep secrets out of source."],
    nextUp: "Level 10 starts with concurrency, then splits regex, data, scraping and design into their own lessons.",
    jobContext: "Pull requests are reviewed for correctness and safety, not just style.",
  }),
  makeLesson({
    id: "l10-3",
    level: 10,
    order: 2,
    title: "Regular Expressions in Practice",
    tagline: "Find and extract text patterns with the re module.",
    concepts: ["regex", "re.search", "groups", "character classes"],
    prerequisites: ["l10-1"],
    objectives: ["Match a simple pattern.", "Extract a group.", "Know when a plain string method is enough."],
    connectsFrom: "Level 10 already introduced regex. This lesson practises it on its own.",
    body: "import re. re.search(pattern, text) finds the first match. Parentheses capture a group. Use raw strings such as r\"\\d+\" so backslashes stay readable. If the task is only 'does this exact word appear', use in or str.find.",
    exampleCode: 'import re\nm = re.search(r"id=(\\d+)", "user id=42")\nprint(m.group(1) if m else "none")',
    exampleOutput: "42",
    guidedLine: "matched",
    independentLine: "extracted",
    quiz: [
      q("q1", "What does r\"\\d+\" match?", ["A single letter", "One or more digits", "A space", "The end of the file"], 1, "\\d is a digit and + means one or more."),
      q("q2", "What does a capturing group do?", ["Deletes the match", "Saves part of the match", "Sorts the text", "Opens a file"], 1, "Parentheses capture the text that matched that part."),
      q("q3", "When is a plain string method better?", ["Never", "When you only need an exact substring", "When the text is empty", "When you use Windows"], 1, "Regex is for patterns. Exact text is simpler with in or find."),
    ],
    recap: ["Use re.search and groups.", "Prefer raw strings.", "Use plain string methods for exact text."],
    nextUp: "Next: analyse tabular data with the standard library, and see where Pandas fits.",
    jobContext: "Logs, form validation and scraping all use small regular expressions.",
  }),
  makeLesson({
    id: "l10-4",
    level: 10,
    order: 4,
    title: "Data Analysis with CSV and Statistics",
    tagline: "Summarise a table with the standard library, and know what NumPy and Pandas add.",
    concepts: ["csv", "statistics", "mean", "pandas", "numpy"],
    prerequisites: ["l10-3"],
    objectives: ["Read rows from CSV text.", "Compute a mean.", "Explain what Pandas is for."],
    connectsFrom: "You already know files and dictionaries. Data analysis starts by turning rows into numbers.",
    body: "The csv module reads rows. statistics.mean averages numbers. NumPy adds fast numeric arrays. Pandas adds labelled tables. In the browser runtime those packages are optional downloads; the standard library is enough to practise the ideas.",
    exampleCode: 'import statistics\nprint(statistics.mean([2, 4, 6]))',
    exampleOutput: "4",
    guidedLine: "analysed",
    independentLine: "mean ready",
    quiz: [
      q("q1", "Which module reads CSV rows?", ["json", "csv", "math", "os"], 1, "csv.reader and csv.DictReader read comma-separated rows."),
      q("q2", "What does statistics.mean compute?", ["The longest value", "The average", "The file size", "A random sample"], 1, "mean is the arithmetic average."),
      q("q3", "What does Pandas add?", ["A web server", "Labelled tables and column operations", "A new syntax for loops", "Password hashing"], 1, "Pandas is for table-shaped data."),
    ],
    recap: ["Read CSV rows.", "Average numbers with statistics.", "Use Pandas when tables get large."],
    nextUp: "Next: fetch pages and automate repetitive file work.",
    jobContext: "Analysts and backend developers both summarise CSV exports.",
  }),
  makeLesson({
    id: "l10-5",
    level: 10,
    order: 5,
    title: "Scraping and Everyday Automation",
    tagline: "Collect page text carefully and automate repetitive file tasks.",
    concepts: ["scraping", "automation", "html", "paths"],
    prerequisites: ["l10-4"],
    objectives: ["Explain a polite scrape.", "Automate a repeated file task.", "Respect site terms and rate limits."],
    connectsFrom: "You can request HTTP and walk folders. Scraping combines both, with care.",
    body: "A scraper downloads a page and extracts fields. Prefer an official API. If you must parse HTML, request slowly, identify your client, and follow the site terms. Automation scripts should be repeatable: same input, same output, and a dry run before deleting files.",
    exampleCode: 'from html.parser import HTMLParser\nprint("parse")',
    exampleOutput: "parse",
    guidedLine: "scraped",
    independentLine: "automated",
    quiz: [
      q("q1", "What should you prefer over scraping?", ["A screenshot", "An official API", "A random guess", "A spreadsheet macro only"], 1, "An API is stabler and usually allowed."),
      q("q2", "Why add a delay between requests?", ["To use more CPU", "To avoid overloading the site", "To change the HTML", "To skip HTTPS"], 1, "Polite clients do not hammer a server."),
      q("q3", "What should an automation script do before deleting files?", ["Delete immediately", "Offer a dry run", "Email the files", "Rename Python"], 1, "A dry run shows what would change."),
    ],
    recap: ["Prefer APIs.", "Scrape politely.", "Dry-run destructive automation."],
    nextUp: "Next: structure larger programs with a few design patterns.",
    jobContext: "Internal tools often start as a careful automation script.",
  }),
  makeLesson({
    id: "l10-6",
    level: 10,
    order: 6,
    title: "Design Patterns and Clean Boundaries",
    tagline: "Separate input, rules and output so a program can grow.",
    concepts: ["design patterns", "separation of concerns", "adapter", "strategy"],
    prerequisites: ["l10-5"],
    objectives: ["Split a script into input, rules and output.", "Recognise strategy and adapter.", "Avoid patterns for their own sake."],
    connectsFrom: "You can write functions and classes. Patterns are names for arrangements you already need.",
    body: "Keep input/output at the edges and rules in the middle. Strategy swaps an algorithm behind one function. Adapter wraps a different interface so the rest of the code stays unchanged. Use a pattern when it removes duplication, not to decorate a short script.",
    exampleCode: 'def price(amount, discount):\n    return discount(amount)\nprint(price(100, lambda n: n * 0.9))',
    exampleOutput: "90.0",
    guidedLine: "structured",
    independentLine: "boundary",
    quiz: [
      q("q1", "Where should print and input usually live?", ["Inside every helper", "At the edges of the program", "In the database", "In the regex"], 1, "Edges handle I/O; the middle applies rules."),
      q("q2", "What does Strategy swap?", ["The programming language", "An algorithm behind a stable call", "The operating system", "The file encoding"], 1, "Callers keep the same function while the algorithm changes."),
      q("q3", "When is a pattern a bad idea?", ["When it removes duplication", "When a short script becomes harder to read", "When tests exist", "When names are clear"], 1, "A pattern should make the code easier to change."),
    ],
    recap: ["Separate I/O from rules.", "Name a pattern only when it helps.", "Keep short scripts simple."],
    nextUp: "Level 11 is capstone projects. Level 12 turns that evidence into a job search.",
    jobContext: "Code reviews often ask where a rule lives and how it can change.",
  }),
  makeLesson({
    id: "l12-3",
    level: 12,
    order: 3,
    title: "Interview Coding Practice",
    tagline: "Solve a small problem aloud: clarify, plan, code, then check.",
    concepts: ["interview", "clarify", "edge cases", "complexity"],
    prerequisites: ["l12-2"],
    objectives: ["Restate a problem before coding.", "Name edge cases.", "Explain time cost in plain language."],
    connectsFrom: "You have seen the interview format. This lesson practises the coding loop.",
    body: "Start by restating the input and output. Ask about empty input and duplicates. Write a small plan, then code. Test the sample and one edge. Say whether the solution scans the input once or nests loops.",
    exampleCode: 'def first_unique(text):\n    for ch in text:\n        if text.count(ch) == 1:\n            return ch\n    return ""\nprint(first_unique("aabbc"))',
    exampleOutput: "c",
    guidedLine: "clarified",
    independentLine: "checked",
    quiz: [
      q("q1", "What should you do before writing code?", ["Optimise immediately", "Restate the input, output and constraints", "Memorise a pattern name", "Skip the sample"], 1, "A shared understanding prevents solving the wrong problem."),
      q("q2", "Which is an edge case for a list function?", ["A comment", "An empty list", "A long variable name", "A docstring"], 1, "Empty input often breaks assumptions."),
      q("q3", "What does scanning a list once usually mean?", ["Nested loops over the same list", "Work that grows linearly with the input", "The program cannot fail", "The code uses recursion"], 1, "One pass is linear time."),
    ],
    recap: ["Clarify first.", "Test an edge.", "Explain the cost simply."],
    nextUp: "Next: present a project and talk about what you would do next.",
    jobContext: "Interviewers score communication and checks, not only a finished function.",
  }),
  makeLesson({
    id: "l12-4",
    level: 12,
    order: 4,
    title: "Presenting Projects and Next Steps",
    tagline: "Tell the story of a project: problem, decision, result, and what you would improve.",
    concepts: ["project presentation", "tradeoffs", "portfolio", "follow-up"],
    prerequisites: ["l12-3"],
    objectives: ["Describe a project in two minutes.", "Name one tradeoff.", "Point to a repo and a test."],
    connectsFrom: "Your portfolio and interviews are ready to be shown. This lesson is the spoken version.",
    body: "A short presentation covers the problem, the design choice, a demo or test, and one improvement. Link the repository. Do not claim features you did not build. End with the role you want and the evidence that matches it.",
    exampleCode: 'print("problem")\nprint("decision")\nprint("result")',
    exampleOutput: "problem\ndecision\nresult",
    guidedLine: "presented",
    independentLine: "next step",
    quiz: [
      q("q1", "What belongs in a two-minute project story?", ["Every line of code", "Problem, decision, result", "Only the framework name", "A list of tutorials"], 1, "Listeners need the problem, the choice and the outcome."),
      q("q2", "What should you link?", ["A private password", "The repository and how to run it", "An unrelated certificate", "Your raw database"], 1, "Evidence is a repo someone else can run."),
      q("q3", "What should you avoid?", ["Naming a tradeoff", "Claiming a feature you did not build", "Showing a test", "Stating the problem"], 1, "Overclaiming fails as soon as someone opens the code."),
    ],
    recap: ["Tell problem, decision, result.", "Link runnable evidence.", "Do not overclaim."],
    nextUp: "Keep reviewing, finish remaining projects, and use the career report to pick the next gap.",
    jobContext: "Hiring managers remember a clear project story backed by a repository.",
  }),
];
