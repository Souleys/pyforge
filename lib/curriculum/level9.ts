import type { Lesson } from "./types";

export const level9Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l9-1
  {
    id: "l9-1",
    level: 9,
    order: 1,
    title: "Automated Testing with pytest",
    tagline: "Prove your code works, and keep it working when you change it.",
    minutes: 24,
    xp: 70,
    concepts: ["unit testing", "integration testing", "pytest", "assertions", "test cases", "coverage"],
    prerequisites: ["l8-3"],
    objectives: [
      "Explain why automated tests matter and what unit vs integration tests cover.",
      "Write pytest test functions with arrange-act-assert.",
      "Choose edge cases: empty input, boundaries, invalid values.",
      "Test a FastAPI endpoint with TestClient.",
    ],
    connectsFrom:
      "You have been checking your code by running it with a few inputs. Automated tests do the same checks, but repeatable, fast, and automatic — and they catch regressions when you change code later.",
    explain: [
      {
        heading: "Why tests, and what to test",
        body:
          "A **test** is code that calls your code and checks the result. Tests let you change code without fear: if all tests still pass, old behaviour still works. **Unit tests** check one function or class in isolation, quickly, with no network or database. **Integration tests** check several parts together, for example an API endpoint with a real (in-memory) database.\\n\\nTest the behaviour that matters: normal inputs, boundaries (0, 1, exactly the limit), empty input, invalid input that should raise errors, and duplicates. Aim for meaningful cases, not 100% coverage for its own sake. A single test for the happy path is not enough — most bugs live at the edges.",
        analogy:
          "Tests are the checklist a pilot runs before takeoff. Nobody expects the plane to fail, but each item is checked quickly and automatically so that surprises happen on the ground, not in the air.",
        professional:
          "Every professional team runs an automated test suite before merging code. A pull request with tests is reviewed faster and breaks less.",
      },
      {
        heading: "pytest: plain functions, plain asserts",
        body:
          "Install with `pip install pytest`, create a `tests/` folder, and name files `test_*.py` with functions `test_*`. pytest finds and runs them with the `pytest` command. A test follows **arrange–act–assert**: set up inputs, call the code, assert the expected result.\\n\\n`assert result == expected` is the main tool. For errors use `with pytest.raises(ValueError):`. `@pytest.mark.parametrize(\"x, expected\", [(1, 2), (2, 4)])` runs the same test on many inputs — a compact table of cases.\\n\\nExample file:[br]`from app.calculator import divide`[br]`def test_divide_normal():`[br]`    assert divide(10, 2) == 5`[br]`def test_divide_by_zero():`[br]`    with pytest.raises(ZeroDivisionError):`[br]`        divide(10, 0)`\\n\\nFor FastAPI, `TestClient(app)` sends real HTTP-like requests (`client.get(\"/tasks\")`) and checks status codes and JSON without starting a server.",
        analogy:
          "pytest is a lab assistant: you hand it a list of experiments (test functions). It runs each one, checks the readout against your expected value (assert), and reports exactly which experiment failed and why.",
        professional:
          "Test names should describe behaviour: `test_withdraw_fails_when_balance_is_too_low` tells a reviewer what broke. Parametrised tables keep edge cases visible.",
      },
    ],
    examples: [
      {
        title: "A complete test file",
        goal: "See unit tests, error tests, and parametrised cases.",
        language: "code",
        code: `# tests/test_calculator.py
import pytest
from calculator import apply_discount, divide

def test_divide_normal():
    assert divide(10, 2) == 5

def test_divide_by_zero_raises():
    with pytest.raises(ZeroDivisionError):
        divide(10, 0)

@pytest.mark.parametrize("price, percent, expected", [
    (100, 10, 90.0),
    (50, 0, 50.0),
    (0, 25, 0.0),
    (19.99, 100, 0.0),
])
def test_apply_discount_valid(price, percent, expected):
    assert apply_discount(price, percent) == expected

@pytest.mark.parametrize("percent", [-1, 101])
def test_apply_discount_invalid_percent(percent):
    with pytest.raises(ValueError):
        apply_discount(100, percent)`,
        walkthrough: [
          { lines: "2-3", note: "Import the functions under test. Tests live in a `tests/` folder and import application code like any other module." },
          { lines: "5-6", note: "Arrange inside the call, act (`divide(10, 2)`), assert (`== 5`). One behaviour per test." },
          { lines: "8-10", note: "For expected errors use `pytest.raises`. The test passes only if that exception is raised." },
          { lines: "12-18", note: "`parametrize` runs the same test body for each tuple. Each row is a separate case in the report." },
          { lines: "20-23", note: "Boundary cases for invalid input: -1 and 101 percent must both be rejected." },
        ],
        output: `$ pytest -q
......                                                                   [100%]
6 passed in 0.03s`,
        mistakes: [
          "Testing only the happy path: divisions, empty lists, and boundaries are where bugs hide.",
          "A test that never fails (for example asserting a truthy value without checking the actual result).",
          "Tests that depend on each other or on the order they run in. Each test should set up its own data.",
          "Calling real external APIs in unit tests: tests become slow and unreliable. Mock them (next lesson).",
        ],
        improve: "Run `pytest -q` before every commit and add tests with every bug fix: first a failing test that reproduces the bug, then the fix.",
        tryIt: "Install pytest in a local project, write tests for a function you built earlier, and add one boundary case you forgot.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Implement `apply_discount(price, percent)` for the tests above. Return the price after removing `percent`% as a float rounded to 2 decimals. Raise `ValueError` when price is negative or percent is outside 0–100. Make every case pass.",
      requirements: ["Formula: `price * (1 - percent / 100)`, rounded with `round(value, 2)`.", "Raise ValueError for price < 0 or percent < 0 or percent > 100.", "Return a number (float)."],
      starter: `def apply_discount(price, percent):
    pass`,
      solution: `def apply_discount(price, percent):
    if price < 0 or percent < 0 or percent > 100:
        raise ValueError("invalid price or percent")
    return round(price * (1 - percent / 100), 2)`,
      hints: [
        "Check the invalid ranges first and raise ValueError.",
        "`price * (1 - percent / 100)` gives the discounted price.",
        "Wrap the result in `round(..., 2)`.",
      ],
      tests: [
        { name: "Normal discount", code: "assert apply_discount(100, 10) == 90.0, '100 with 10% off is 90.0'" },
        { name: "Boundaries 0% and 100%", code: "assert apply_discount(50, 0) == 50.0 and apply_discount(19.99, 100) == 0.0, '0% and 100% should work'" },
        { name: "Rounds to 2 decimals", code: "assert apply_discount(19.99, 10) == 17.99, '19.99 with 10% off should round to 17.99'" },
        { name: "Rejects invalid input", code: "for args in [(-5, 10), (100, -1), (100, 101)]:\n    try:\n        apply_discount(*args)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('invalid input should raise ValueError: ' + str(args))" },
        { name: "Hidden check: zero price and float percent", hidden: true, code: "assert apply_discount(0, 25) == 0.0, 'zero price should stay 0.0'\nassert apply_discount(80, 12.5) == 70.0, 'decimal percentages should work'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Implement `count_words(text)` and think like a tester. It returns a dictionary mapping each word to how many times it appears. A word is a maximal run of letters and digits; treat words case-insensitively (`The` and `the` are the same) and ignore punctuation. An empty or blank string returns `{}`. Your implementation will be checked against edge cases.",
      requirements: [
        "Use `text.lower().split()` as a starting point, then strip punctuation `.,!?;:\"()` from each word with `.strip(...)`.",
        "Skip tokens that become empty after stripping.",
        "Return `{word: count}` with lowercase keys.",
      ],
      starter: `def count_words(text):
    pass`,
      solution: `def count_words(text):
    counts = {}
    for raw in text.lower().split():
        word = raw.strip(".,!?;:\\"()'")
        if not word:
            continue
        counts[word] = counts.get(word, 0) + 1
    return counts`,
      hints: [
        "Loop over `text.lower().split()`.",
        "Clean each token with `raw.strip(\".,!?;:\\\"()'\")`. Skip empty results.",
        "Count with `counts[word] = counts.get(word, 0) + 1`.",
      ],
      tests: [
        { name: "Counts simple words", code: "assert count_words('the cat and the hat') == {'the': 2, 'cat': 1, 'and': 1, 'hat': 1}, 'word counts are wrong'" },
        { name: "Ignores case and punctuation", code: "assert count_words('Hello, hello! World.') == {'hello': 2, 'world': 1}, 'case and punctuation should be ignored'" },
        { name: "Empty input", code: "assert count_words('') == {} and count_words('   ') == {}, 'empty or blank text should return an empty dictionary'" },
        { name: "Hidden check: tricky punctuation", hidden: true, code: "assert count_words('Wait... wait; (wait)') == {'wait': 3}, 'punctuation attached to words should be stripped'\nassert count_words('a1 a1 b2') == {'a1': 2, 'b2': 1}, 'digits inside words should count'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What is the main difference between a unit test and an integration test?",
        options: [
          "Unit tests are written in Python, integration tests are written in SQL",
          "Unit tests check one piece in isolation; integration tests check several pieces working together",
          "Integration tests never use assertions",
          "Unit tests only test the user interface",
        ],
        answer: 1,
        explain: "Unit tests isolate a function or class (no network, no database). Integration tests combine components, for example an API route with a database.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which test name is most useful?",
        options: ["test_1", "test_stuff", "test_withdraw_fails_when_balance_is_too_low", "it_works"],
        answer: 2,
        explain: "Good test names describe the scenario and the expected result. When it fails, the name alone tells you what broke.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "How do you test that `parse_age('abc')` raises ValueError in pytest?",
        options: [
          "`assert parse_age('abc') == ValueError`",
          "`with pytest.raises(ValueError): parse_age('abc')`",
          "`try: parse_age('abc')`",
          "`@pytest.mark.raises(ValueError)`",
        ],
        answer: 1,
        explain: "`pytest.raises` is a context manager that fails the test if the expected exception is not raised inside the block.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which pytest decorator runs one test function with many sets of inputs? (Name only.)",
        accepted: ["parametrize", "@pytest.mark.parametrize", "pytest.mark.parametrize", "mark.parametrize"],
        explain: "`@pytest.mark.parametrize(\"a, b\", [(1, 2), (3, 4)])` repeats the test for each tuple, reporting each row separately.",
      },
    ],
    remediation: {
      signs: ["Tested only the happy path", "Test depends on another test", "Never saw a test fail"],
      analogy:
        "A test suite is a quality checkpoint on a factory line. A unit test inspects one part with a gauge. An integration test runs the assembled product for a few seconds. Edge cases are the extremes: an empty box, a box exactly at the weight limit, a box that is too heavy.",
      steps: [
        "Write the simplest normal test for one function and run pytest.",
        "Add a test for an invalid input using `pytest.raises`.",
        "Add a boundary case (0, the exact limit, empty string) and run again.",
      ],
      explainAgain:
        "Automated tests call your code and compare the result with expectations. Unit tests isolate one function; integration tests combine parts. pytest discovers `test_*.py` files and `test_*` functions, uses plain `assert`, `pytest.raises` for errors, and `parametrize` for tables of cases. Test normal, boundary, empty, and invalid inputs.",
      easier: {
        kind: "tests",
        prompt: "Implement `is_leap_year(year)` so these cases pass: 2024 → True, 1900 → False, 2000 → True, 2023 → False. A year is a leap year when divisible by 4, except centuries, unless divisible by 400.",
        requirements: ["Return a boolean."],
        starter: `def is_leap_year(year):
    pass`,
        solution: `def is_leap_year(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`,
        hints: ["`return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`."],
        tests: [
          { name: "2024 is leap", code: "assert is_leap_year(2024) is True, '2024 should be a leap year'" },
          { name: "Centuries", code: "assert is_leap_year(1900) is False and is_leap_year(2000) is True, 'century rules are wrong'" },
          { name: "Common year", code: "assert is_leap_year(2023) is False, '2023 is not a leap year'" },
        ],
      },
    },
    recap: [
      "Tests protect behaviour and enable safe changes; unit tests isolate code, integration tests combine parts.",
      "pytest finds `test_*.py` and `test_*` functions; use assert, `pytest.raises`, and `parametrize`.",
      "Cover normal inputs, boundaries, empty input, and invalid input.",
      "Use FastAPI TestClient to test endpoints without starting a server.",
    ],
    nextUp:
      "Tests need clean data and isolated dependencies. Next you will use fixtures and mocks, add logging, and practise code review, refactoring, security, and performance habits.",
    jobContext:
      "Almost every Python job interview or take-home asks for tests. A GitHub project with a green pytest suite and clear test names signals professional habits immediately.",
  },

  // ------------------------------------------------------------------ l9-2
  {
    id: "l9-2",
    level: 9,
    order: 2,
    title: "Fixtures, Mocking, Logging and Professional Code Review",
    tagline: "Test real applications, see what your code does in production, and improve it safely.",
    minutes: 24,
    xp: 70,
    concepts: ["fixtures", "mocking", "logging", "debugging", "refactoring", "code review", "security", "performance"],
    prerequisites: ["l9-1"],
    objectives: [
      "Use pytest fixtures to share setup and mocking to isolate external services.",
      "Add structured logging with levels instead of print debugging.",
      "Review and refactor code in small, safe steps.",
      "Apply security and performance basics and measure before optimising.",
    ],
    connectsFrom:
      "Your tests cover single functions. Real endpoints need a database, external APIs must not be called in tests, and production problems need logs. This lesson turns your tests and debugging into professional practice.",
    explain: [
      {
        heading: "Fixtures and mocking",
        body:
          "A **fixture** is a function that prepares data or resources for tests. Decorate it with `@pytest.fixture` and request it by name as a test parameter; pytest runs it before the test and cleans up after `yield`:\\n`@pytest.fixture`\\n`def client():`\\n`    app.state.db = sqlite3.connect(\":memory:\")`\\n`    return TestClient(app)`\\n\\n**Mocking** replaces a real dependency with a controlled fake. Patch a function that calls an external API so tests are fast and deterministic:\\n`from unittest.mock import patch`\\n`@patch(\"app.weather.requests.get\")`\\n`def test_forecast_handles_timeout(mock_get):`\\n`    mock_get.side_effect = requests.Timeout()`\\n`    ...`\\nMocks also test failure paths (timeouts, 500 responses) that are hard to trigger against a real service.",
        analogy:
          "A fixture is a stage crew that sets up the props before each scene and clears them afterwards. A mock is a stunt double: the test scene looks the same, but the dangerous part (a real network call) is performed by a safe professional.",
        professional:
          "Fast, reliable tests depend on fixtures and mocks. Reviewers reject tests that call real external services or share mutable state between tests.",
      },
      {
        heading: "Logging instead of print",
        body:
          "The `logging` module records what your program does with levels: `DEBUG` (detail), `INFO` (normal events), `WARNING` (unexpected but handled), `ERROR` (something failed), `CRITICAL`. Configure once at startup: `logging.basicConfig(level=logging.INFO, format=\"%(asctime)s %(levelname)s %(name)s: %(message)s\")`, then in each module create `logger = logging.getLogger(__name__)` and call `logger.info(\"Task created id=%s\", task_id)`.\\n\\nLogs go to the terminal locally and to a log service in production. They are searchable, timestamped, and can be filtered by level. Never log secrets, passwords, tokens, or full personal data. Use lazy formatting (`%s` with arguments) and include context: ids, counts, durations.",
        professional:
          "When a request fails at 3 a.m., logs are the only evidence. Good logs tell you which request failed, for which user id, and why — without exposing sensitive data.",
      },
      {
        heading: "Review, refactor, secure, and measure",
        body:
          "**Code review**: read for correctness, clarity, naming, tests, and edge cases. Give kind, specific feedback. **Refactoring** improves structure without changing behaviour — and tests let you do it safely. Keep changes small; rename, extract a function, remove duplication, and run the tests after each step.\\n\\n**Security checklist**: validate and escape input at boundaries; parameterised queries only; hash passwords; never commit or log secrets; least-privilege database users; keep dependencies updated; handle errors without exposing stack traces to users.\\n\\n**Performance**: measure first with `time.perf_counter()` or `timeit` and a profiler (`cProfile`) before optimising. Choose the right data structure (set/dict lookups are much faster than `in` on a list), avoid repeated I/O in loops, stream large data with generators, and cache expensive repeated work. Readability usually beats micro-optimisation.",
        professional:
          "Teams value developers who make safe, small changes and back claims with measurements. Reviewing others' code well is a fast way to build trust on a new team.",
      },
    ],
    examples: [
      {
        title: "Logging and measuring performance",
        goal: "Log meaningful events and measure list vs set lookup.",
        code: `import logging
import time

logging.basicConfig(level=logging.INFO, format="%(levelname)s:%(name)s: %(message)s")
logger = logging.getLogger("demo")

numbers = list(range(100_000))
big_set = set(numbers)

start = time.perf_counter()
found_list = 99_999 in numbers
list_time = time.perf_counter() - start

start = time.perf_counter()
found_set = 99_999 in big_set
set_time = time.perf_counter() - start

logger.info("Found in list=%s in set=%s", found_list, found_set)
logger.info("List lookup: %.6f s, set lookup: %.6f s", list_time, set_time)
logger.info("Set lookup is faster: %s", set_time < list_time)`,
        walkthrough: [
          { lines: "4-5", note: "`basicConfig` sets the threshold and format once. `getLogger(__name__)` creates a logger named after the module." },
          { lines: "8-9", note: "A large list and a set with the same numbers." },
          { lines: "11-21", note: "`time.perf_counter()` measures elapsed time precisely around each membership test." },
          { lines: "23-25", note: "`logger.info(\"...%s\", value)` formats lazily and includes the evidence. Never use f-strings for log messages that may be skipped." },
        ],
        output: `INFO:demo: Found in list=True in set=True
INFO:demo: List lookup: 0.000421 s, set lookup: 0.000002 s
INFO:demo: Set lookup is faster: True`,
        mistakes: [
          "Using `print` for application events instead of the logger: prints have no levels, timestamps, or module names.",
          "Logging secrets or entire request bodies with passwords.",
          "Optimising without measuring. Always compare before and after with numbers.",
        ],
        improve: "Log at the boundary of important operations: request received, record saved, external API failed. Include identifiers so you can trace one request across log lines.",
        tryIt: "Change the membership test to a value not in the collection and rerun. Then add a DEBUG log line and see that it stays hidden at INFO level.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write `dedupe_in_order(items)` that removes duplicates from a list while keeping the first occurrence order. Use a `seen` set so each membership check is fast (not `if x not in result`). Return a new list.",
      requirements: ["Return a new list; do not change the input.", "Use a `seen` set for memberships.", "Works for any hashable items."],
      starter: `def dedupe_in_order(items):
    pass`,
      solution: `def dedupe_in_order(items):
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result`,
      hints: [
        "Create `seen = set()` and `result = []`.",
        "For each item: if it is not in `seen`, add it to `seen` and append it to `result`.",
        "Return `result`.",
      ],
      tests: [
        { name: "Keeps first occurrence order", code: "assert dedupe_in_order([3, 1, 3, 2, 1]) == [3, 1, 2], 'duplicates should be removed and order preserved'" },
        { name: "Empty and distinct lists", code: "assert dedupe_in_order([]) == [] and dedupe_in_order(['a', 'b']) == ['a', 'b'], 'edge cases failed'" },
        { name: "Hidden check: input not changed", hidden: true, code: "original = [1, 1, 2]\nresult = dedupe_in_order(original)\nassert result == [1, 2], 'expected [1, 2]'\nassert original == [1, 1, 2], 'do not modify the input list'\nassert dedupe_in_order(['x', 'X', 'x']) == ['x', 'X'], 'comparison should stay case-sensitive'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `password_problems(password)` that returns a list of problems in a fixed order. Problems:[br]- `\"too short\"` if length is less than 8.[br]- `\"add a letter\"` if it has no alphabetic character (use `.isalpha()` on characters).[br]- `\"add a digit\"` if it has no digit (`char.isdigit()`).[br]- `\"too common\"` if the lowercased password is in `[\"password\", \"12345678\", \"qwerty123\", \"letmein1\"]`.[br]Return an empty list for a strong password. Never include the password itself in the messages or logs.",
      requirements: ["Build the list in the given order.", "Return problem strings only.", "Do not echo the password in any message."],
      starter: `COMMON = {"password", "12345678", "qwerty123", "letmein1"}

def password_problems(password):
    pass`,
      solution: `COMMON = {"password", "12345678", "qwerty123", "letmein1"}

def password_problems(password):
    problems = []
    if len(password) < 8:
        problems.append("too short")
    if not any(ch.isalpha() for ch in password):
        problems.append("add a letter")
    if not any(ch.isdigit() for ch in password):
        problems.append("add a digit")
    if password.lower() in COMMON:
        problems.append("too common")
    return problems`,
      hints: [
        "Start with `problems = []` and check `len(password) < 8`.",
        "Use `any(ch.isalpha() for ch in password)` and `any(ch.isdigit() for ch in password)`.",
        "Check `password.lower() in COMMON` last so the order matches the spec.",
      ],
      tests: [
        { name: "Strong password has no problems", code: "assert password_problems('Tr0ub4dor&3') == [], 'a strong password should return an empty list'" },
        { name: "Reports all problems in order", code: "assert password_problems('abc') == ['too short', 'add a digit'], 'abc is short and has no digit'" },
        { name: "Common passwords flagged", code: "assert password_problems('password') == ['add a digit', 'too common'], 'password is a digit-free common password'" },
        { name: "Hidden check: symbols only and case", hidden: true, code: "assert password_problems('!!!!!!!!') == ['add a letter', 'add a digit'], 'symbols only should miss letters and digits'\nassert password_problems('LetMeIn1') == ['too common'], 'common check should ignore case'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What is a pytest fixture?",
        options: ["A fake external service", "A reusable setup (and cleanup) function requested by tests", "A test report format", "A type of assertion"],
        answer: 1,
        explain: "A fixture prepares data or resources for tests and cleans up after `yield`. Tests request it by naming it as a parameter.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Why mock `requests.get` when testing a function that calls a weather API?",
        options: [
          "To make real network calls faster",
          "To make the test fast, deterministic, and able to simulate failures",
          "Because requests cannot be imported in tests",
          "Because mocks increase code coverage automatically",
        ],
        answer: 1,
        explain: "Mocks replace the network call with a controlled response, so the test does not depend on the internet and can simulate timeouts and errors.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Which log level is appropriate for \"User 42 created a task successfully\"?",
        options: ["DEBUG", "INFO", "ERROR", "CRITICAL"],
        answer: 1,
        explain: "Normal successful events are INFO. DEBUG is for detailed diagnostics, WARNING for handled problems, ERROR when an operation failed.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "You want to speed up a slow function. What should you do first?",
        options: ["Rewrite it with recursion", "Measure where time is spent with a profiler or timer", "Add more logging in the inner loop", "Switch to threads"],
        answer: 1,
        explain: "Measure first. Optimising without evidence often wastes effort or makes code slower and harder to read.",
      },
    ],
    remediation: {
      signs: ["Mocking everything by habit", "Print instead of logging", "Big refactor with no tests", "Logging secrets"],
      analogy:
        "Logging is the aircraft black box: it quietly records events with timestamps so you can reconstruct what happened. Fixtures are the pre-flight checklist setup. Mocks are flight simulators: practice dangerous situations safely. Profiling is the fuel gauge: check it before trying to go faster.",
      steps: [
        "Replace one `print` in an app with `logger.info(\"event id=%s\", value)`.",
        "Write a fixture for a sample dictionary or database connection used by two tests.",
        "Measure one operation with `time.perf_counter()` before and after a change.",
      ],
      explainAgain:
        "Fixtures provide reusable setup for tests; mocks replace external dependencies such as APIs so tests stay fast and can simulate errors. Logging has levels (DEBUG, INFO, WARNING, ERROR) and must never include secrets. Refactor in small steps with tests. Measure before optimising, and validate all input at boundaries.",
      easier: {
        kind: "tests",
        prompt: "Write `is_strong_length(password)` returning True when the password has at least 8 characters. This is one security check as a pure function.",
        requirements: ["Return a boolean."],
        starter: `def is_strong_length(password):\n    pass`,
        solution: `def is_strong_length(password):\n    return len(password) >= 8`,
        hints: ["`return len(password) >= 8`."],
        tests: [
          { name: "Long enough", code: "assert is_strong_length('abcdefgh') is True, '8 characters is enough'" },
          { name: "Too short", code: "assert is_strong_length('abc') is False, '3 characters is too short'" },
        ],
      },
    },
    recap: [
      "Fixtures share test setup/cleanup; mocks isolate external services and simulate failures.",
      "Use the logging module with levels and contextual messages; never log secrets.",
      "Refactor in small steps backed by tests; review for correctness, clarity, and edge cases.",
      "Validate input, parameterise queries, hash passwords, and measure performance before optimising.",
    ],
    nextUp:
      "You can test, log, and improve code. In Level 10 you will add advanced tools: concurrency with threads, processes, and asyncio, regex, data analysis, scraping, automation, and design patterns — then choose a specialization.",
    jobContext:
      "Fixtures, mocks, logging, and measured optimisation are exactly what senior reviewers look for in production code. These topics come up often in mid-level interviews.",
  },
];
