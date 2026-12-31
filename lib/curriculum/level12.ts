import type { Lesson } from "./types";

export const level12Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l12-1
  {
    id: "l12-1",
    level: 12,
    order: 1,
    title: "Job Descriptions, GitHub Portfolio and Resume",
    tagline: "Turn your skills into evidence employers can see.",
    minutes: 22,
    xp: 65,
    concepts: ["job descriptions", "skills gap", "github portfolio", "resume", "project presentation"],
    prerequisites: ["l10-2"],
    objectives: [
      "Read a job description and map its requirements to concrete skills.",
      "Identify your gaps and plan to close them.",
      "Build a GitHub profile and README that present projects professionally.",
      "Write resume bullets that show evidence, not claims.",
    ],
    connectsFrom:
      "You have built skills and projects. Getting interviews depends on showing evidence of those skills in a form employers can find and understand: a clear GitHub profile, strong project READMEs, and a resume that points to them.",
    explain: [
      {
        heading: "Reading job descriptions like a developer",
        body:
          "A job ad mixes must-haves (required skills) with nice-to-haves. Highlight every concrete skill or tool: Python, SQL, REST APIs, Git, testing, Docker, cloud, Pandas. Separate them into: (1) skills you can evidence with a project, (2) skills you know but cannot show yet, (3) real gaps.\\n\\nMost entry-level Python ads repeat the same core: Python fundamentals, Git/GitHub, SQL or a database, an API framework (often FastAPI, Flask, or Django), testing, and debugging. If you can point to a project for each of these, you are competitive. For gaps, decide quickly: build a small project that uses the tool, or note it as a learning goal for the interview.",
        analogy:
          "A job description is a shopping list from a customer. Your portfolio is the pantry. Highlight what you already have, note what is missing, and decide whether to buy it (learn it) or suggest an alternative (related experience).",
        professional:
          "Candidates who map their evidence to the ad get more interviews. Recruiters spend seconds scanning for matches — make them obvious.",
      },
      {
        heading: "GitHub profile, READMEs and presenting projects",
        body:
          "Your GitHub profile is your public work history. Pin 3–4 strong repositories. Each project repository needs a README that answers, in this order: what it does (one paragraph), a screenshot or example output, the tech stack, how to run it (setup commands), how to run tests, and what you learned or would improve. Add a short demo link (deployed API `/docs`, video, or GIF). Use a clear repository name, a licence, and regular commits — not one giant \"initial commit\".\\n\\nWhen presenting a project, follow: problem → approach → decisions and trade-offs → result → what you would change next. Employers care more about why you chose SQLite or FastAPI than about the feature list.",
        analogy:
          "A repository without a README is a shop with a blank sign and a locked door. The code is inside, but nobody knows what it sells or how to get in. The README is the sign, the window display, and the opening-hours note.",
        professional:
          "Reviewers open the README first. A clean README with setup steps, screenshots, tests, and a live link often matters more than adding one more feature.",
      },
      {
        heading: "A resume built on evidence",
        body:
          "Keep a one-page resume: contact details, GitHub link, a short summary, skills grouped honestly by level, projects with bullets, and work history. Each project bullet uses the pattern **built X with Y, achieving Z, measured W**: \"Built a task REST API with FastAPI and SQLite, with JWT auth and pytest suite (42 tests), deployed on Render\".\\n\\nAvoid vague claims (\"passionate about coding\", \"good with computers\"). Use numbers where you can: endpoints, test count, rows processed, response time, users. Tailor the top of the resume to each job ad using its keywords. Never list skills you cannot discuss for five minutes.",
        professional:
          "Hiring managers check every claim in an interview. Evidence-based bullets survive that check; inflated lists do not.",
      },
    ],
    examples: [
      {
        title: "Matching your skills against a job ad",
        goal: "Turn an ad into a gap plan.",
        language: "python",
        code: `job_text = """
Junior Python Developer
Requirements: Python, SQL, REST APIs, Git, pytest, Docker (nice to have)
Build backend services with FastAPI and PostgreSQL. Write tests.
"""

my_skills = ["python", "git", "sql", "rest", "pytest", "fastapi"]

text = job_text.lower()
matched = [skill for skill in my_skills if skill in text]
missing = [skill for skill in my_skills if skill not in text]
print("Matched:", matched)
print("Not mentioned (still worth listing):", missing)
print("Ad mentions docker:", "docker" in text)`,
        walkthrough: [
          { lines: "1-5", note: "The job ad as one string. In a real search you would copy the requirements section." },
          { lines: "7", note: "Your honest skill list. Each skill should map to at least one project or exercise." },
          { lines: "9-11", note: "Lowercase both sides for a fair case-insensitive match. List comprehensions split the skills into mentioned and not mentioned." },
          { lines: "12-14", note: "The output shows which of your skills match the ad, and that Docker is mentioned and is a gap to plan." },
        ],
        output: `Matched: ['python', 'git', 'sql', 'rest', 'pytest', 'fastapi']
Not mentioned (still worth listing): []
Ad mentions docker: True`,
        mistakes: [
          "Listing a tool as a skill after one tutorial. Be able to discuss and demonstrate it.",
          "Ignoring keywords the applicant-tracking system scans for, such as the exact job title and framework names.",
          "Sending the same generic resume to every job without matching the top third to the ad.",
        ],
        improve: "Keep a \"skills evidence\" table: skill → project or link. If a skill has no evidence row, either build a small proof or move it to \"currently learning\".",
        tryIt: "Paste a real job ad into the Code Lab, replace my_skills with your own, and look for gaps.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write `job_match(job_text, skills)` where `job_text` is an ad and `skills` is a list of your skills. Matching is case-insensitive substring matching. Return a dictionary: `matched` (skills found in the ad, in the original order of `skills`), `missing_from_ad` (skills not mentioned), and `coverage` (percentage of your skills matched, rounded to the nearest integer; 0 when skills is empty).",
      requirements: ["Lowercase the job text once.", "Use list comprehensions over the original skill list.", "`coverage` is an int."],
      starter: `def job_match(job_text, skills):
    pass`,
      solution: `def job_match(job_text, skills):
    text = job_text.lower()
    matched = [skill for skill in skills if skill.lower() in text]
    missing = [skill for skill in skills if skill.lower() not in text]
    coverage = round(100 * len(matched) / len(skills)) if skills else 0
    return {"matched": matched, "missing_from_ad": missing, "coverage": coverage}`,
      hints: [
        "`text = job_text.lower()` and compare `skill.lower() in text`.",
        "Build `matched` and `missing` with list comprehensions.",
        "Coverage: `round(100 * len(matched) / len(skills)) if skills else 0`.",
      ],
      tests: [
        { name: "Matches case-insensitively", code: "result = job_match('We need Python, SQL and Git', ['python', 'sql', 'docker'])\nassert result == {'matched': ['python', 'sql'], 'missing_from_ad': ['docker'], 'coverage': 67}, 'unexpected match result'" },
        { name: "Empty skills", code: "assert job_match('Python role', []) == {'matched': [], 'missing_from_ad': [], 'coverage': 0}, 'empty skill list should give coverage 0'" },
        { name: "Hidden check: all matched and ordering", hidden: true, code: "assert job_match('Python, pytest and REST', ['python', 'pytest', 'rest']) == {'matched': ['python', 'pytest', 'rest'], 'missing_from_ad': [], 'coverage': 100}, 'all skills matched should be 100%'\nassert job_match('SQL only', ['python', 'sql'])['missing_from_ad'] == ['python'], 'unmatched skill should be listed'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "You have several portfolio projects. Write `rank_projects(job_text, projects)` where `projects` is a list of dictionaries `{\"name\": str, \"skills\": [str, ...]}`. A project matches when at least one of its skills appears in `job_text` (case-insensitive substring). Return the names of matching projects sorted by how many of their skills match (highest first), then alphabetically by name. Ignore projects with no matching skills.",
      requirements: ["Count matching skills for each project.", "Sort with a key like `(-matches, name)`.", "Return a list of project names."],
      starter: `def rank_projects(job_text, projects):
    pass`,
      solution: `def rank_projects(job_text, projects):
    text = job_text.lower()
    scored = []
    for project in projects:
        matches = sum(1 for skill in project.get("skills", []) if skill.lower() in text)
        if matches > 0:
            scored.append((matches, project["name"]))
    scored.sort(key=lambda item: (-item[0], item[1]))
    return [name for _, name in scored]`,
      hints: [
        "For each project, count `sum(1 for skill in project.get(\"skills\", []) if skill.lower() in text)`.",
        "Keep a list of `(matches, name)` for projects with matches > 0.",
        "Sort with `key=lambda item: (-item[0], item[1])` and return only the names.",
      ],
      tests: [
        { name: "Ranks by number of matching skills", code: "projects = [{'name': 'Todo API', 'skills': ['python', 'fastapi', 'sql']}, {'name': 'Scraper', 'skills': ['python', 'beautifulsoup']}, {'name': 'Game', 'skills': ['pygame']}]\nassert rank_projects('Python, FastAPI and SQL role', projects) == ['Todo API', 'Scraper'], 'Todo API should rank above Scraper'" },
        { name: "Ties sort alphabetically", code: "projects = [{'name': 'Zeta', 'skills': ['python']}, {'name': 'Alpha', 'skills': ['python']}]\nassert rank_projects('python developer', projects) == ['Alpha', 'Zeta'], 'ties should be alphabetical'" },
        { name: "Hidden check: no matches and missing skills key", hidden: true, code: "assert rank_projects('rust developer', [{'name': 'Todo', 'skills': ['python']}]) == [], 'no matches should return an empty list'\nassert rank_projects('python role', [{'name': 'Untitled'}]) == [], 'projects without skills should be ignored safely'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What should a project README explain first?",
        options: ["The author's life story", "What the project does and how to run it", "Every line of code", "The salary expectations"],
        answer: 1,
        explain: "A README starts with what the project does, a demo or screenshot, and clear setup and run instructions, followed by tests and design notes.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Which resume bullet is strongest for an entry-level Python role?",
        options: [
          "Passionate programmer who loves coding",
          "Built a task REST API with FastAPI and SQLite, with JWT auth and 42 pytest tests, deployed on Render",
          "Knows Python, SQL, Docker, Kubernetes, ML, and everything else",
          "Did a Python course once",
        ],
        answer: 1,
        explain: "Concrete technology, a measurable result, and a linkable artifact give a recruiter something to verify and discuss.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "A job ad lists Docker, but you have never used it. What is the best response?",
        options: ["Write Docker on the resume anyway", "Ignore the ad", "Note it as a gap and either build a small proof of concept or state your plan to learn it", "Tell the recruiter Docker is unnecessary"],
        answer: 2,
        explain: "Be honest and proactive. A small project (for example containerising your API) closes the gap fast and gives you something concrete to discuss.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "On GitHub, what feature lets you choose the best repositories to show at the top of your profile? (One word.)",
        accepted: ["pinned", "pins", "pin"],
        explain: "Pinned repositories appear at the top of your GitHub profile. Pin 3–4 strong, documented projects.",
      },
    ],
    remediation: {
      signs: ["No project links", "Resume without numbers", "Applying without reading the ad"],
      analogy:
        "A job application is a short film trailer. The job ad tells you what genre the audience wants. GitHub is the full film, the README is the poster, and the resume is the trailer: short, evidence-based, and pointing to the full thing.",
      steps: [
        "Highlight every skill in one real job ad and tick the ones you can prove with a project.",
        "Write a README for your strongest project with install, run, and test steps.",
        "Rewrite one resume bullet with a number and a link.",
      ],
      explainAgain:
        "Read job ads for concrete skills and map them to your evidence. Your GitHub profile and READMEs should show what each project does and how to run it. A resume lists skills honestly and uses evidence-based bullets with numbers and links.",
      easier: {
        kind: "tests",
        prompt: "Write `resume_bullet(action, tools)` returning `f\"{action} using {tools}\"`.",
        requirements: ["Use an f-string."],
        starter: `def resume_bullet(action, tools):
    pass`,
        solution: `def resume_bullet(action, tools):\n    return f"{action} using {tools}"`,
        hints: ["Return `f\"{action} using {tools}\"`."],
        tests: [
          { name: "Builds a bullet", code: "assert resume_bullet('Built a task API', 'FastAPI and SQLite') == 'Built a task API using FastAPI and SQLite', 'bullet text is wrong'" },
        ],
      },
    },
    recap: [
      "Extract concrete skills from job ads and map them to evidence; treat gaps as a learning plan.",
      "Pin strong repos; READMEs explain what, how to run, tests, and design decisions.",
      "Resume bullets: built X with Y, achieving Z, with numbers and links. Never overclaim.",
    ],
    nextUp:
      "Your applications now point to real evidence. Next: the interview process itself — coding challenges, explaining your code, debugging exercises, and the mock interview with the AI interviewer.",
    jobContext:
      "Recruiters and hiring managers judge candidates by evidence. A clear README, a live demo link, and a specific resume quickly separate you from generic applicants.",
  },

  // ------------------------------------------------------------------ l12-2
  {
    id: "l12-2",
    level: 12,
    order: 2,
    title: "Technical Interviews and Career Readiness",
    tagline: "Solve problems aloud, explain your code, and prove your readiness with evidence.",
    minutes: 24,
    xp: 70,
    concepts: ["technical interviews", "coding challenges", "problem solving", "explaining code", "mock interviews", "career readiness"],
    prerequisites: ["l12-1"],
    objectives: [
      "Describe the stages of a typical Python interview process.",
      "Use a structured approach to coding challenges: clarify, example, plan, code, test, complexity.",
      "Explain existing code and debug it while thinking aloud.",
      "Use the mock interview and the career-readiness report to plan your next steps.",
    ],
    connectsFrom:
      "You have built projects and a portfolio. Interviews test whether you can apply your knowledge under pressure and explain your reasoning. This lesson turns your skills into interview performance and shows how the platform measures your readiness.",
    explain: [
      {
        heading: "How Python interviews work",
        body:
          "A typical process: recruiter screen → technical screening (short coding task or quiz) → deeper technical interview (coding, debugging, questions about your projects and Python internals) → take-home or pair-programming (common for backend roles) → team fit interview.\\n\\nCommon questions cover Python fundamentals (lists vs tuples, dictionaries, mutability, generators, decorators, exceptions), SQL, your projects (why these choices?), testing, and debugging. For take-homes, deliver clean code, a README, tests, and clear commit history — exactly the habits from Levels 6 and 9.",
        analogy:
          "An interview process is a series of gates. Each gate checks a different thing: whether you have the background (recruiter), can build something small (screen), can think aloud (technical), can deliver real work (take-home), and can work with people (team fit).",
        professional:
          "Interviewers are not looking for perfect memory. They look for structured thinking, honesty about what you do not know, and evidence that you can learn.",
      },
      {
        heading: "Coding problems and explaining code",
        body:
          "Use the same method for every coding challenge: (1) **Clarify** — ask about input types, empty inputs, duplicates, and expected output. (2) **Example** — write one small example and trace it. (3) **Plan** — describe the approach in plain words before coding. (4) **Code** — write clear, small functions. (5) **Test** — try normal, edge, and invalid inputs. (6) **Complexity** — state the time and memory cost in Big-O (a loop over n items is O(n); nested loops over the same list are O(n²)).\\n\\nFor debugging interviews: reproduce the bug, read the error, form a hypothesis, inspect values, change one thing. For code reading interviews: summarise what the function does in one sentence, then trace it with a small input. Think aloud — silence hides your reasoning from the interviewer. If you are stuck, say what you know, what you tried, and ask a focused question.",
        professional:
          "Communication is scored as much as correctness. Juniors who narrate their assumptions and test their code get stronger feedback than silent coders.",
      },
      {
        heading: "Mock interviews and evidence-based readiness",
        body:
          "Use the platform's **mock interviews** to practise: an interviewer asks questions across Python fundamentals, code reading, debugging, projects, and behavioural topics, one at a time. You answer in writing; the interviewer scores your answer against key points and gives feedback with a model answer. You can also practise on the interview question bank without starting a timed session.\\n\\nYour **career-readiness report** is calculated only from demonstrated evidence: lesson mastery across the core levels, independent exercises solved without solutions, completed projects (especially capstones), passed boss assessments, quiz accuracy, professional practices (Git, tests), mock interview results, and portfolio links. It never treats lesson clicks as proof. It lists strengths, weaknesses, suggested job titles, and portfolio improvements. Use it as a map: pick the weakest component and improve it before applying.",
        analogy:
          "Readiness is a flight log, not a ticket you buy. Every hour in the log is a real flight: lessons understood, problems solved alone, projects shipped, tests written, interviews rehearsed. The report simply reads the log and shows which hours are still missing.",
        professional:
          "Employers eventually test every claim. Evidence-based preparation means you can demonstrate exactly what your resume says.",
      },
    ],
    examples: [
      {
        title: "Solving a challenge the interview way",
        goal: "See the six-step method on a classic problem.",
        language: "python",
        code: `def two_sum(nums, target):
    """Return indices of the two numbers that add up to target, or None."""
    seen = {}
    for index, number in enumerate(nums):
        needed = target - number
        if needed in seen:
            return [seen[needed], index]
        seen[number] = index
    return None

print(two_sum([2, 7, 11, 15], 9))   # [0, 1]
print(two_sum([3, 2, 4], 6))        # [1, 2]
print(two_sum([1, 2, 3], 10))       # None
print(two_sum([], 5))               # None`,
        walkthrough: [
          { lines: "1-2", note: "Clarify + plan: the function must return indices, not values. A hash map of seen values gives an O(n) single pass instead of nested loops." },
          { lines: "3-4", note: "`seen` maps each number to the index where it appeared." },
          { lines: "5-9", note: "For each number, compute what partner is needed. If the partner was seen earlier, return both indices. Otherwise record the current number." },
          { lines: "10", note: "After the loop, no pair exists: return None." },
          { lines: "12-15", note: "Tests for the normal case, another normal case, no solution, and empty input. Saying the complexity aloud — O(n) time, O(n) memory — completes the answer." },
        ],
        output: `[0, 1]
[1, 2]
None
None`,
        mistakes: [
          "Starting to type before clarifying input assumptions (are duplicates allowed? negative numbers?).",
          "Using nested loops (O(n²)) without noticing a dictionary gives O(n).",
          "Returning values instead of indices because the task was skimmed. Re-read the expected output.",
        ],
        improve: "In an interview, write the brute-force plan first in one sentence, then say: \"I can improve this to O(n) with a dictionary.\" That shows both correctness thinking and optimisation.",
        tryIt: "Add a test with negative numbers, for example two_sum([-3, 4, 3, 90], 0) — which indices should it return?",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Interview coding practice. Write `is_balanced(text)` that returns True when every opening bracket `(`, `[`, `{` has a matching closing bracket in the correct order. Ignore all other characters. Examples: `\"(a[0] + b)\"` → True; `\"([)]\"` → False; `\"\"` → True.",
      requirements: ["Use a stack (a Python list with append and pop).", "Map closing brackets to opening ones in a dictionary.", "Return True when the stack is empty at the end."],
      starter: `def is_balanced(text):
    pass`,
      solution: `def is_balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for char in text:
        if char in "([{":
            stack.append(char)
        elif char in pairs:
            if not stack or stack[-1] != pairs[char]:
                return False
            stack.pop()
    return not stack`,
      hints: [
        "Push opening brackets with `stack.append(char)`.",
        "For a closing bracket: if the stack is empty or `stack[-1] != pairs[char]`, return False; otherwise pop.",
        "At the end, return `not stack` — True only when everything was closed.",
      ],
      tests: [
        { name: "Balanced expressions", code: "assert is_balanced('(a[0] + b)') is True, 'balanced brackets should be True'\nassert is_balanced('') is True, 'empty text is balanced'\nassert is_balanced('no brackets') is True, 'text without brackets is balanced'" },
        { name: "Unbalanced expressions", code: "assert is_balanced('(]') is False, 'wrong bracket type is False'\nassert is_balanced('([)]') is False, 'interleaved brackets are False'\nassert is_balanced('(') is False, 'unclosed bracket is False'" },
        { name: "Hidden check: nested and extra closers", hidden: true, code: "assert is_balanced('{[()()]}') is True, 'deeply nested balanced brackets are True'\nassert is_balanced('())') is False, 'an extra closing bracket makes it False'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Interview coding practice. Write `second_largest(numbers)` that returns the second largest **distinct** value in a list of integers, or `None` if there are fewer than two distinct values. Do it in one pass without sorting if you can (sorting is allowed, but explain the trade-off).",
      requirements: ["Duplicates do not count as separate values: `[5, 5, 3]` → 3.", "Negative numbers and unsorted input must work.", "Return None for `[]`, `[7]`, and `[4, 4]`."],
      starter: `def second_largest(numbers):
    pass`,
      solution: `def second_largest(numbers):
    largest = None
    second = None
    for number in numbers:
        if largest is None or number > largest:
            if number != largest:
                second = largest
            largest = number
        elif number != largest and (second is None or number > second):
            second = number
    return second`,
      hints: [
        "An easy correct solution: `values = sorted(set(numbers))`; return `values[-2]` if `len(values) >= 2` else None.",
        "For a one-pass solution, track `largest` and `second`. Update `second = largest` when a new largest arrives.",
        "Ignore numbers equal to the current largest or second to handle duplicates.",
      ],
      tests: [
        { name: "Normal and duplicate values", code: "assert second_largest([4, 1, 7, 3]) == 4, 'second largest of [4, 1, 7, 3] is 4'\nassert second_largest([5, 5, 3]) == 3, 'duplicates should not count twice'" },
        { name: "Fewer than two distinct values", code: "assert second_largest([]) is None and second_largest([7]) is None and second_largest([4, 4]) is None, 'return None when there is no second distinct value'" },
        { name: "Negatives and order", code: "assert second_largest([-1, -5, -3]) == -3, 'second largest of negatives is -3'\nassert second_largest([2, 9, 9, 5]) == 5, 'second largest distinct value is 5'" },
        { name: "Hidden check: extremes", hidden: true, code: "assert second_largest([-10, 0, 10]) == 0, 'second largest of [-10, 0, 10] is 0'\nassert second_largest([1, 1, 1, 2]) == 1, 'second largest of [1, 1, 1, 2] is 1'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What is the first step when you receive a coding challenge in an interview?",
        options: ["Start typing code immediately", "Clarify requirements and edge cases, then write an example", "Ask for the answer", "Write tests before knowing the problem"],
        answer: 1,
        explain: "Clarifying inputs, outputs, and edge cases prevents solving the wrong problem. A small worked example guides the plan.",
      },
      {
        id: "q2",
        type: "predict",
        prompt: "What is the time complexity of this function?",
        code: `def has_duplicate(numbers):
    seen = set()
    for number in numbers:
        if number in seen:
            return True
        seen.add(number)
    return False`,
        options: ["O(1)", "O(n)", "O(n²)", "O(log n)"],
        answer: 1,
        explain: "The loop runs at most n times, and set membership and insertion are O(1) on average. Total time is O(n); the set uses O(n) memory.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Which answer to \"Tell me about a bug you fixed\" is strongest?",
        options: [
          "\"I never write bugs.\"",
          "\"A payment endpoint double-charged on retries. I reproduced it with a test, found the retry created a new order, added an idempotency key, and verified with tests.\"",
          "\"I restarted the server and it went away.\"",
          "\"My teammate fixed it for me.\"",
        ],
        answer: 1,
        explain: "A concrete situation, action, and result (STAR) shows debugging process and ownership. Interviewers want specifics, not claims.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "What makes the career-readiness report trustworthy?",
        options: [
          "It counts how many lessons were opened",
          "It uses demonstrated evidence such as independent solves, completed projects, test/boss results, and interview scores",
          "It gives everyone 100% after the last lesson",
          "It depends on how long the account has existed",
        ],
        answer: 1,
        explain: "Readiness is based on competency evidence, not clicks or time on site. Completing lessons alone never marks someone as job-ready.",
      },
    ],
    remediation: {
      signs: ["Silent while solving", "No edge-case tests", "Skipping complexity", "Marks oneself ready without evidence"],
      analogy:
        "An interview is a driving test. You narrate what you see (thinking aloud), check mirrors (edge cases), follow a route (plan), and park safely (tests). The examiner cares that you drive safely and can explain your decisions — not that you never touch the brake.",
      steps: [
        "For one easy problem, say the plan aloud in two sentences before writing code.",
        "Write one normal example and one edge-case example, then code.",
        "After it passes, state the time and memory complexity and test with an empty input.",
      ],
      explainAgain:
        "Interviews test structured problem solving and communication. Clarify, example, plan, code, test, complexity. Think aloud, and debug methodically. The mock interview and question bank build practice; the readiness report scores demonstrated evidence only, with concrete next steps.",
      easier: {
        kind: "tests",
        prompt: "Warm-up. Write `contains_duplicate(numbers)` returning True when a list has any repeated value. Use a set.",
        requirements: ["Use a set.", "Return a boolean."],
        starter: `def contains_duplicate(numbers):\n    pass`,
        solution: `def contains_duplicate(numbers):\n    return len(numbers) != len(set(numbers))`,
        hints: ["`return len(numbers) != len(set(numbers))` — or loop with a seen set and return early."],
        tests: [
          { name: "Detects duplicates", code: "assert contains_duplicate([1, 2, 2]) is True, '[1, 2, 2] has a duplicate'" },
          { name: "Distinct lists", code: "assert contains_duplicate([1, 2, 3]) is False and contains_duplicate([]) is False, 'distinct or empty lists have no duplicates'" },
        ],
      },
    },
    recap: [
      "Interviews: clarify → example → plan → code → test → complexity; think aloud and stay honest.",
      "Debugging interviews use reproduce, hypothesise, inspect, change one thing.",
      "Use mock interviews to practise answering and wording feedback.",
      "Career readiness is based on evidence of competency, never lesson clicks alone.",
    ],
    nextUp:
      "This is the end of the core lessons. Complete your Level 11 capstone projects, pass boss assessments and a mock interview, then generate your career-readiness report and follow its improvement plan.",
    jobContext:
      "Entry-level Python interviews focus on fundamentals, structured problem solving, and your projects. Regular mock practice and evidence-based answers dramatically improve outcomes.",
  },
];
