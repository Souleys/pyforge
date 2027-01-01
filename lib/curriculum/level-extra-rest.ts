import type { Lesson } from "./types";

export const extraLessonsRest: Lesson[] = [
  {
    id: "l10-4",
    level: 10,
    order: 4,
    title: "Data Analysis with CSV and Statistics",
    tagline: "Summarise a table with the standard library, and know what NumPy and Pandas add.",
    minutes: 24,
    xp: 75,
    concepts: ["csv", "statistics", "mean", "pandas"],
    prerequisites: ["l10-3"],
    objectives: ["Read CSV rows from text.", "Compute a mean.", "Ignore a header row.", "Explain what Pandas adds."],
    connectsFrom: "You already know files and dictionaries. Data analysis starts by turning rows into numbers.",
    explain: [
      {
        heading: "Rows first, then numbers",
        body: "The `csv` module reads comma-separated rows. `csv.reader` yields lists. `statistics.mean` averages a list of numbers. Convert text to `float` before averaging.\n\nNumPy adds fast numeric arrays. Pandas adds labelled tables and column operations. In this browser runtime those packages are optional downloads. The standard library is enough to practise the ideas.",
        professional: "Analysts and backend developers both summarise CSV exports before they reach for a larger tool.",
      },
    ],
    examples: [
      {
        title: "Average three scores",
        goal: "Use statistics.mean on numbers.",
        code: "import statistics\nprint(statistics.mean([2, 4, 6]))",
        walkthrough: [{ lines: "2", note: "The mean of 2, 4, and 6 is 4." }],
        output: "4",
        mistakes: ["Averaging the strings without converting them to numbers."],
        tryIt: "Add 8 to the list and predict the mean.",
      },
      {
        title: "Read one CSV line",
        goal: "Split a row with the csv module.",
        code: "import csv, io\nrow = next(csv.reader(io.StringIO('ada,3')))\nprint(row[0])\nprint(row[1])",
        walkthrough: [
          { lines: "2", note: "StringIO lets csv read text as if it were a file. next takes the first row." },
          { lines: "3-4", note: "The two fields are ada and 3." },
        ],
        output: "ada\n3",
        mistakes: ["Using split(',') on a field that itself contains a comma."],
        tryIt: "Add a third field and print it.",
      },
    ],
    guided: {
      kind: "tests",
      prompt: "Write `average(values)` that returns the mean of a non-empty list of numbers.",
      requirements: ["Use statistics.mean or an equivalent calculation.", "Return a number."],
      starter: "def average(values):\n    return 0\n",
      solution: "import statistics\n\ndef average(values):\n    return statistics.mean(values)",
      hints: ["Import statistics.", "Return statistics.mean(values)."],
      tests: [
        { name: "Mean of three", code: "assert average([2, 4, 6]) == 4" },
        { name: "Hidden: one value", hidden: true, code: "assert average([5]) == 5" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `column_mean(text, index)` that reads CSV text with a header row and returns the mean of that column as a float.",
      requirements: ["Skip the header.", "Convert the column to float.", "Use the csv module."],
      starter: "def column_mean(text, index):\n    return 0.0\n",
      solution: `import csv, io, statistics

def column_mean(text, index):
    rows = list(csv.reader(io.StringIO(text)))
    values = [float(row[index]) for row in rows[1:]]
    return statistics.mean(values)`,
      hints: ["Read all rows.", "Skip rows[0].", "Convert row[index] to float, then average."],
      tests: [
        { name: "Second column", code: "assert column_mean('name,score\\nada,2\\nlin,4\\n', 1) == 3" },
        { name: "Hidden: one data row", hidden: true, code: "assert column_mean('n,v\\na,8\\n', 1) == 8" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "Which module reads CSV rows?", options: ["json", "csv", "math", "os"], answer: 1, explain: "csv.reader and csv.DictReader read comma-separated rows." },
      { id: "q2", type: "mcq", prompt: "What does statistics.mean compute?", options: ["The longest value", "The average", "The file size", "A random sample"], answer: 1, explain: "mean is the arithmetic average." },
      { id: "q3", type: "predict", prompt: "What does this print?", code: "import statistics\nprint(statistics.mean([1, 2, 3]))", options: ["1", "2", "3", "6"], answer: 1, explain: "The average of 1, 2, and 3 is 2." },
      { id: "q4", type: "mcq", prompt: "What does Pandas add?", options: ["A web server", "Labelled tables and column operations", "A new loop syntax", "Password hashing"], answer: 1, explain: "Pandas is for table-shaped data." },
    ],
    remediation: {
      signs: ["Averaged the header", "Forgot to convert to float", "Used split on quoted commas"],
      analogy: "A spreadsheet average ignores the column title. Skip the header, then average the numbers.",
      steps: ["Read the rows.", "Drop the header.", "Convert and average."],
      explainAgain: "csv.reader turns text into rows. Skip the first row, convert the chosen column to float, and return the mean.",
      easier: {
        kind: "tests",
        prompt: "Write `total(values)` that returns the sum of a list of numbers.",
        requirements: ["Return the sum."],
        starter: "def total(values):\n    return 0\n",
        solution: "def total(values):\n    return sum(values)",
        hints: ["Use sum."],
        tests: [{ name: "Sum", code: "assert total([1, 2, 3]) == 6" }],
      },
    },
    recap: ["Read CSV rows.", "Skip the header.", "Average numbers.", "Use Pandas when tables get large."],
    nextUp: "Next: parse page text carefully and automate repetitive file work.",
    jobContext: "A CSV summary is often the first deliverable in a data task.",
  },
  {
    id: "l10-5",
    level: 10,
    order: 5,
    title: "Scraping and Everyday Automation",
    tagline: "Collect page text carefully and automate repetitive file work.",
    minutes: 24,
    xp: 75,
    concepts: ["html", "automation", "dry run", "polite requests"],
    prerequisites: ["l10-4"],
    objectives: ["Prefer an official API.", "Extract text from simple HTML.", "Plan a dry run before changing files.", "Respect rate limits and site terms."],
    connectsFrom: "You can request HTTP and walk folders. This lesson combines those skills with care.",
    explain: [
      {
        heading: "Prefer an API, then parse carefully",
        body: "A scraper downloads a page and extracts fields. Prefer an official API. If you must parse HTML, request slowly, identify the client, and follow the site terms.\n\n`html.parser.HTMLParser` can collect text. For a lesson exercise, extract the text between simple tags rather than depending on a network.",
        professional: "A polite client does not hammer a server. Cache results and stop when the site says no.",
      },
      {
        heading: "Automation needs a dry run",
        body: "An automation script should be repeatable. Before deleting or moving files, print the planned changes. A dry run shows what would happen.",
      },
    ],
    examples: [
      {
        title: "Text inside a tag",
        goal: "Pull the text between <title> tags.",
        code: `html = "<title>PyForge</title>"
start = html.find("<title>") + len("<title>")
end = html.find("</title>")
print(html[start:end])`,
        walkthrough: [
          { lines: "2-3", note: "find locates the opening and closing tags." },
          { lines: "4", note: "The slice is the title text." },
        ],
        output: "PyForge",
        mistakes: ["Including the tags in the result."],
        tryIt: "Change the title text and run it again.",
      },
      {
        title: "A dry-run plan",
        goal: "Print planned moves without changing files.",
        code: `files = ["a.txt", "b.txt"]
for name in files:
    print("would move", name)`,
        walkthrough: [{ lines: "2-3", note: "The loop reports the plan. No file is moved." }],
        output: "would move a.txt\nwould move b.txt",
        mistakes: ["Moving files before printing the plan."],
        tryIt: "Add a third file name.",
      },
    ],
    guided: {
      kind: "tests",
      prompt: "Write `title_text(html)` that returns the text between `<title>` and `</title>`, or an empty string if either tag is missing.",
      requirements: ["Return only the inner text.", "Return '' when the title is missing."],
      starter: "def title_text(html):\n    return ''\n",
      solution: `def title_text(html):
    start = html.find("<title>")
    end = html.find("</title>")
    if start == -1 or end == -1 or end < start:
        return ""
    return html[start + len("<title>"):end]`,
      hints: ["find returns -1 when the tag is missing.", "Slice after the opening tag.", "Stop at the closing tag."],
      tests: [
        { name: "Reads the title", code: "assert title_text('<title>Hi</title>') == 'Hi'" },
        { name: "Hidden: missing", hidden: true, code: "assert title_text('<p>Hi</p>') == ''" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `plan_moves(names)` that returns `would move <name>` for each file name, in order.",
      requirements: ["Return a list of strings.", "Do not modify any files."],
      starter: "def plan_moves(names):\n    return []\n",
      solution: "def plan_moves(names):\n    return ['would move ' + name for name in names]",
      hints: ["Build one string per name.", "Keep the input order."],
      tests: [
        { name: "Two files", code: "assert plan_moves(['a.txt', 'b.txt']) == ['would move a.txt', 'would move b.txt']" },
        { name: "Hidden: empty", hidden: true, code: "assert plan_moves([]) == []" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "What should you prefer over scraping?", options: ["A screenshot", "An official API", "A random guess", "A spreadsheet only"], answer: 1, explain: "An API is stabler and usually allowed." },
      { id: "q2", type: "mcq", prompt: "Why add a delay between requests?", options: ["To use more CPU", "To avoid overloading the site", "To change the HTML", "To skip HTTPS"], answer: 1, explain: "Polite clients do not hammer a server." },
      { id: "q3", type: "predict", prompt: "What does this print?", code: "html = '<title>A</title>'\nprint(html[7:8])", options: ["A", "<", "t", "title"], answer: 0, explain: "Index 7 is the character A inside the title." },
      { id: "q4", type: "mcq", prompt: "What should an automation script do before deleting files?", options: ["Delete immediately", "Offer a dry run", "Email the files", "Rename Python"], answer: 1, explain: "A dry run shows what would change." },
    ],
    remediation: {
      signs: ["Included the tags", "Moved files during a dry run", "Ignored a missing tag"],
      analogy: "Read the label before opening the box. Find the tags, then take only the text between them.",
      steps: ["Find the opening tag.", "Find the closing tag.", "Slice between them."],
      explainAgain: "find locates a tag. The slice between the tags is the text. A dry run only prints the plan.",
      easier: {
        kind: "tests",
        prompt: "Write `between(text, start, end)` that returns the slice after start and before end, or '' if either marker is missing.",
        requirements: ["Return a string."],
        starter: "def between(text, start, end):\n    return ''\n",
        solution: `def between(text, start, end):
    i = text.find(start)
    j = text.find(end)
    if i == -1 or j == -1:
        return ""
    return text[i + len(start):j]`,
        hints: ["Check for -1.", "Slice after the start marker."],
        tests: [{ name: "Slice", code: "assert between('a[hi]b', '[', ']') == 'hi'" }],
      },
    },
    recap: ["Prefer APIs.", "Extract only the inner text.", "Dry-run destructive automation.", "Request politely."],
    nextUp: "Next: separate input, rules, and output so a program can grow.",
    jobContext: "Internal tools often start as a careful automation script.",
  },
  {
    id: "l10-6",
    level: 10,
    order: 6,
    title: "Design Patterns and Clean Boundaries",
    tagline: "Separate input, rules and output so a program can grow.",
    minutes: 24,
    xp: 75,
    concepts: ["separation of concerns", "strategy", "adapter"],
    prerequisites: ["l10-5"],
    objectives: ["Keep input and output at the edges.", "Swap an algorithm behind one function.", "Wrap a different interface.", "Avoid a pattern that makes a short script harder to read."],
    connectsFrom: "You can write functions and classes. Patterns are names for arrangements you already need.",
    explain: [
      {
        heading: "Edges handle input and output",
        body: "Keep `input` and `print` at the edges. The middle applies the rules and returns values. That split makes the rules testable without typing into the program.\n\nStrategy swaps an algorithm behind one call. Adapter wraps a different interface so the rest of the code stays unchanged.",
        professional: "Code reviews often ask where a rule lives and how it can change.",
      },
    ],
    examples: [
      {
        title: "A discount strategy",
        goal: "Pass the pricing rule into the function.",
        code: `def price(amount, discount):
    return discount(amount)
print(price(100, lambda n: n * 0.9))`,
        walkthrough: [
          { lines: "1-2", note: "price does not know the discount rule. It calls the function it was given." },
          { lines: "3", note: "The lambda keeps 90 percent, so the result is 90.0." },
        ],
        output: "90.0",
        mistakes: ["Hard-coding one discount inside price."],
        tryIt: "Pass a lambda that subtracts 10 instead.",
      },
      {
        title: "Rules return values",
        goal: "Keep printing outside the rule.",
        code: `def label(score):
    return "pass" if score >= 70 else "retry"
print(label(80))`,
        walkthrough: [{ lines: "1-3", note: "label returns a string. print happens at the edge." }],
        output: "pass",
        mistakes: ["Printing inside every helper."],
        tryIt: "Call label(50) and predict the result.",
      },
    ],
    guided: {
      kind: "tests",
      prompt: "Write `apply_all(values, fn)` that returns a new list of `fn(value)` for each item.",
      requirements: ["Do not change the input list.", "Return a list."],
      starter: "def apply_all(values, fn):\n    return []\n",
      solution: "def apply_all(values, fn):\n    return [fn(value) for value in values]",
      hints: ["Use a list comprehension.", "Call fn on each value."],
      tests: [
        { name: "Doubles", code: "assert apply_all([1, 2], lambda n: n * 2) == [2, 4]" },
        { name: "Hidden: empty", hidden: true, code: "assert apply_all([], lambda n: n) == []" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `checkout(amount, strategy)` that returns `strategy(amount)`. Then the caller can swap the pricing rule.",
      requirements: ["Return the strategy result.", "Do not hard-code the discount."],
      starter: "def checkout(amount, strategy):\n    return amount\n",
      solution: "def checkout(amount, strategy):\n    return strategy(amount)",
      hints: ["Call strategy with amount.", "Return that result."],
      tests: [
        { name: "Uses the strategy", code: "assert checkout(50, lambda n: n - 5) == 45" },
        { name: "Hidden: identity", hidden: true, code: "assert checkout(7, lambda n: n) == 7" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "Where should print and input usually live?", options: ["Inside every helper", "At the edges of the program", "In the database", "In the regex"], answer: 1, explain: "Edges handle I/O; the middle applies rules." },
      { id: "q2", type: "mcq", prompt: "What does Strategy swap?", options: ["The language", "An algorithm behind a stable call", "The operating system", "The file encoding"], answer: 1, explain: "Callers keep the same function while the algorithm changes." },
      { id: "q3", type: "predict", prompt: "What does this print?", code: "def checkout(amount, strategy):\n    return strategy(amount)\nprint(checkout(10, lambda n: n + 1))", options: ["10", "11", "1", "None"], answer: 1, explain: "The strategy adds 1, so the result is 11." },
      { id: "q4", type: "mcq", prompt: "When is a pattern a bad idea?", options: ["When it removes duplication", "When a short script becomes harder to read", "When tests exist", "When names are clear"], answer: 1, explain: "A pattern should make the code easier to change." },
    ],
    remediation: {
      signs: ["Hard-coded the rule", "Printed inside the helper", "Changed the input list"],
      analogy: "A power socket stays the same while the appliance changes. The caller keeps one function and swaps the rule.",
      steps: ["Return a value from the rule.", "Pass the rule in.", "Print only at the edge."],
      explainAgain: "A strategy is a function passed in. The outer function calls it and returns the result.",
      easier: {
        kind: "tests",
        prompt: "Write `call_twice(fn, value)` that returns `fn(fn(value))`.",
        requirements: ["Call fn twice."],
        starter: "def call_twice(fn, value):\n    return value\n",
        solution: "def call_twice(fn, value):\n    return fn(fn(value))",
        hints: ["Call fn on the result of fn."],
        tests: [{ name: "Add one twice", code: "assert call_twice(lambda n: n + 1, 3) == 5" }],
      },
    },
    recap: ["Separate I/O from rules.", "Pass the algorithm in.", "Name a pattern only when it helps."],
    nextUp: "Level 10 ends with the specialization overview. Level 11 is capstone projects.",
    jobContext: "A clear boundary is easier to test and easier to change.",
  },
  {
    id: "l12-3",
    level: 12,
    order: 3,
    title: "Interview Coding Practice",
    tagline: "Solve a small problem aloud: clarify, plan, code, then check.",
    minutes: 24,
    xp: 70,
    concepts: ["clarify", "edge cases", "linear scan"],
    prerequisites: ["l12-2"],
    objectives: ["Restate input and output before coding.", "Name an edge case.", "Test the sample and one edge.", "Explain a single pass in plain language."],
    connectsFrom: "You have seen the interview format. This lesson practises the coding loop on a small function.",
    explain: [
      {
        heading: "Clarify, then code",
        body: "Start by restating the input and output. Ask about empty input and duplicates. Write a small plan, then code. Test the sample and one edge.\n\nA single pass over a list grows with the input. Nested loops over the same list grow faster. Say that in plain language.",
        professional: "Interviewers score communication and checks, not only a finished function.",
      },
    ],
    examples: [
      {
        title: "First unique character",
        goal: "Scan once with a count, then scan again for the first unique character.",
        code: `def first_unique(text):
    for ch in text:
        if text.count(ch) == 1:
            return ch
    return ""
print(first_unique("aabbc"))`,
        walkthrough: [
          { lines: "2-4", note: "The loop keeps order. count is simple here because the strings are short." },
          { lines: "6", note: "a and b repeat. c appears once, so the result is c." },
        ],
        output: "c",
        mistakes: ["Returning the first character without checking uniqueness."],
        tryIt: "Try first_unique('aabb') and predict the empty result.",
      },
    ],
    guided: {
      kind: "tests",
      prompt: "Write `first_unique(text)` that returns the first character that appears once, or an empty string if none exists.",
      requirements: ["Keep the original order.", "Return '' when every character repeats or the text is empty."],
      starter: "def first_unique(text):\n    return ''\n",
      solution: `def first_unique(text):
    for ch in text:
        if text.count(ch) == 1:
            return ch
    return ""`,
      hints: ["Loop in order.", "count == 1 means unique.", "Return '' if nothing qualifies."],
      tests: [
        { name: "Finds c", code: "assert first_unique('aabbc') == 'c'" },
        { name: "Hidden: empty", hidden: true, code: "assert first_unique('') == ''" },
        { name: "Hidden: none unique", hidden: true, code: "assert first_unique('aabb') == ''" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `all_unique(text)` that returns True when no character repeats.",
      requirements: ["Return a boolean.", "An empty string is unique."],
      starter: "def all_unique(text):\n    return False\n",
      solution: "def all_unique(text):\n    return len(set(text)) == len(text)",
      hints: ["A set drops duplicates.", "Compare the lengths."],
      tests: [
        { name: "Unique", code: "assert all_unique('abc') is True" },
        { name: "Hidden: repeat", hidden: true, code: "assert all_unique('aba') is False" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "What should you do before writing code?", options: ["Optimise immediately", "Restate the input, output, and constraints", "Memorise a pattern name", "Skip the sample"], answer: 1, explain: "A shared understanding prevents solving the wrong problem." },
      { id: "q2", type: "mcq", prompt: "Which is an edge case for a list function?", options: ["A comment", "An empty list", "A long variable name", "A docstring"], answer: 1, explain: "Empty input often breaks assumptions." },
      { id: "q3", type: "predict", prompt: "What does this print?", code: "print(len(set('aba')))", options: ["1", "2", "3", "aba"], answer: 1, explain: "The set contains a and b." },
      { id: "q4", type: "mcq", prompt: "What does scanning a list once usually mean?", options: ["Nested loops", "Work that grows linearly with the input", "The program cannot fail", "The code uses recursion"], answer: 1, explain: "One pass is linear time." },
    ],
    remediation: {
      signs: ["Skipped the empty case", "Returned the first character", "Could not explain the scan"],
      analogy: "Read the question back before you cook. The sample is the taste test.",
      steps: ["Restate the output.", "Handle empty input.", "Test one repeat."],
      explainAgain: "Walk the text in order and return the first character whose count is 1. Return an empty string if there is none.",
      easier: {
        kind: "tests",
        prompt: "Write `has_repeat(text)` that returns True when any character appears more than once.",
        requirements: ["Return a boolean."],
        starter: "def has_repeat(text):\n    return False\n",
        solution: "def has_repeat(text):\n    return len(set(text)) != len(text)",
        hints: ["Compare set length with text length."],
        tests: [{ name: "Repeat", code: "assert has_repeat('aba') is True" }, { name: "Unique", code: "assert has_repeat('ab') is False" }],
      },
    },
    recap: ["Clarify first.", "Test an edge.", "Explain the cost simply."],
    nextUp: "Next: present a project and talk about what you would do next.",
    jobContext: "A clear explanation of the checks is part of the interview.",
  },
  {
    id: "l12-4",
    level: 12,
    order: 4,
    title: "Presenting Projects and Next Steps",
    tagline: "Tell the story of a project: problem, decision, result, and what you would improve.",
    minutes: 22,
    xp: 70,
    concepts: ["project story", "tradeoffs", "evidence"],
    prerequisites: ["l12-3"],
    objectives: ["Describe a project in a short structure.", "Name one tradeoff.", "Point to a repository and a test.", "Avoid claiming work you did not do."],
    connectsFrom: "Your portfolio and interviews are ready to be shown. This lesson is the spoken version, practised with a small formatting function.",
    explain: [
      {
        heading: "A short story has three parts",
        body: "Cover the problem, the design choice, and the result. Link the repository and mention a test. Name one improvement. Do not claim a feature you did not build.\n\nA function can format that story so the structure stays consistent.",
        professional: "Hiring managers remember a clear project story backed by a repository.",
      },
    ],
    examples: [
      {
        title: "Format a three-line story",
        goal: "Print problem, decision, and result on separate lines.",
        code: `def story(problem, decision, result):
    return problem + "\\n" + decision + "\\n" + result
print(story("slow search", "add an index", "query under 1s"))`,
        walkthrough: [
          { lines: "1-2", note: "The function joins the three parts with newlines." },
          { lines: "3", note: "The output is three lines." },
        ],
        output: "slow search\nadd an index\nquery under 1s",
        mistakes: ["Putting all three parts on one line."],
        tryIt: "Change the result text and run it again.",
      },
    ],
    guided: {
      kind: "tests",
      prompt: "Write `story(problem, decision, result)` that returns the three strings separated by newlines.",
      requirements: ["Return one string.", "Use newline characters between the parts.", "Do not add extra labels."],
      starter: "def story(problem, decision, result):\n    return ''\n",
      solution: "def story(problem, decision, result):\n    return problem + '\\n' + decision + '\\n' + result",
      hints: ["Join with \\n.", "Return the string.", "Do not print inside the function."],
      tests: [
        { name: "Three lines", code: "assert story('p', 'd', 'r') == 'p\\nd\\nr'" },
        { name: "Hidden: keeps text", hidden: true, code: "assert story('a', 'b', 'c').split('\\n') == ['a', 'b', 'c']" },
      ],
    },
    independent: {
      kind: "tests",
      prompt: "Write `with_repo(summary, url)` that returns the summary, a newline, and `Repo: ` followed by the url.",
      requirements: ["Return a string.", "Keep the summary unchanged."],
      starter: "def with_repo(summary, url):\n    return summary\n",
      solution: "def with_repo(summary, url):\n    return summary + '\\nRepo: ' + url",
      hints: ["Add a newline.", "Then add Repo: and the url."],
      tests: [
        { name: "Adds the repo line", code: "assert with_repo('done', 'https://example.com') == 'done\\nRepo: https://example.com'" },
        { name: "Hidden: empty summary", hidden: true, code: "assert with_repo('', 'u') == '\\nRepo: u'" },
      ],
    },
    quiz: [
      { id: "q1", type: "mcq", prompt: "What belongs in a two-minute project story?", options: ["Every line of code", "Problem, decision, result", "Only the framework name", "A list of tutorials"], answer: 1, explain: "Listeners need the problem, the choice, and the outcome." },
      { id: "q2", type: "mcq", prompt: "What should you link?", options: ["A private password", "The repository and how to run it", "An unrelated certificate", "Your raw database"], answer: 1, explain: "Evidence is a repo someone else can run." },
      { id: "q3", type: "predict", prompt: "What does this print?", code: "print('a' + '\\n' + 'b')", options: ["ab", "a b", "a then b on the next line", "an error"], answer: 2, explain: "\\n starts a new line." },
      { id: "q4", type: "mcq", prompt: "What should you avoid?", options: ["Naming a tradeoff", "Claiming a feature you did not build", "Showing a test", "Stating the problem"], answer: 1, explain: "Overclaiming fails as soon as someone opens the code." },
    ],
    remediation: {
      signs: ["Told every line of code", "Forgot the repository", "Claimed an unbuilt feature"],
      analogy: "A map shows the start, the route, and the destination. It does not list every paving stone.",
      steps: ["State the problem.", "State the decision.", "State the result and the link."],
      explainAgain: "Return the three parts separated by newlines. Add a repository line when you have a URL.",
      easier: {
        kind: "tests",
        prompt: "Write `two_lines(a, b)` that returns a, a newline, and b.",
        requirements: ["Return a string."],
        starter: "def two_lines(a, b):\n    return ''\n",
        solution: "def two_lines(a, b):\n    return a + '\\n' + b",
        hints: ["Join with a newline."],
        tests: [{ name: "Two lines", code: "assert two_lines('a', 'b') == 'a\\nb'" }],
      },
    },
    recap: ["Tell problem, decision, result.", "Link runnable evidence.", "Do not overclaim."],
    nextUp: "Keep reviewing, finish remaining projects, and use the career report to pick the next gap.",
    jobContext: "A hiring manager can check a repository. Give them the link and the story.",
  },
];
