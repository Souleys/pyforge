import type { InterviewQuestion } from "./types";

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: "iq-list-tuple",
    role: "Junior Python Developer",
    category: "python",
    question: "What is the difference between a list and a tuple, and when would you use each?",
    keyPoints: ["mutable", "immutable", "ordered", "fixed record", "performance or hashable", "coordinates or multiple return values"],
    modelAnswer:
      "Both are ordered sequences. A list is mutable — you can add, remove, and change items — so it suits collections that change. A tuple is immutable, so it signals fixed data such as coordinates or a row, can be used as a dictionary key, and is slightly lighter. Use lists for collections and tuples for fixed records.",
  },
  {
    id: "iq-dict-get",
    role: "Junior Python Developer",
    category: "python",
    question: "Why would you use d.get(key, default) instead of d[key]?",
    keyPoints: ["KeyError", "missing key", "default value", "counting", "get returns None"],
    modelAnswer:
      "d[key] raises KeyError when the key is missing. d.get(key, default) returns a fallback instead, which is safer for optional data and for counting, for example counts[word] = counts.get(word, 0) + 1.",
  },
  {
    id: "iq-mutable-default",
    role: "Junior Python Developer",
    category: "python",
    question: "What is wrong with `def add_item(item, items=[]): items.append(item); return items` and how do you fix it?",
    keyPoints: ["default evaluated once", "shared mutable default", "list is reused across calls", "use None", "create new list inside"],
    modelAnswer:
      "The default list is created once when the function is defined, so every call shares and mutates the same list. Use `items=None` as the default and create a new list inside when items is None.",
  },
  {
    id: "iq-generator",
    role: "Junior Python Developer",
    category: "python",
    question: "What is a generator, and why would you use one instead of a list?",
    keyPoints: ["yield", "lazy", "one value at a time", "memory", "huge data", "cannot index"],
    modelAnswer:
      "A generator is a function that yields values one at a time and pauses between them. It produces values lazily, so it uses constant memory and can stream huge datasets. A list holds everything in memory but can be indexed and reused multiple times.",
  },
  {
    id: "iq-decorator",
    role: "Junior Python Developer",
    category: "python",
    question: "Explain decorators. What is one place you have seen or used one?",
    keyPoints: ["function that takes a function", "returns wrapper", "adds behaviour", "wraps", "@ syntax", "logging, auth, routing, caching, fixtures"],
    modelAnswer:
      "A decorator is a function that takes another function and returns a wrapper adding behaviour, applied with @name. It keeps the original function untouched. Examples: FastAPI routes, pytest fixtures, logging or timing wrappers, and caching with lru_cache.",
  },
  {
    id: "iq-predict-code",
    role: "Junior Python Developer",
    category: "code-reading",
    question: "What does this code print and why?",
    code: `def append_to(x, items=[]):
    items.append(x)
    return items

print(append_to(1))
print(append_to(2))`,
    keyPoints: ["[1]", "[1, 2]", "shared default list", "mutable default argument"],
    modelAnswer:
      "It prints [1] then [1, 2]. The default list is created once and reused, so the second call appends to the same list. The fix is items=None and creating the list inside.",
  },
  {
    id: "iq-predict-closures",
    role: "Junior Python Developer",
    category: "code-reading",
    question: "What does this code print? Explain the slice and negative index.",
    code: `values = [10, 20, 30, 40, 50]
print(values[-2:])`,
    keyPoints: ["[40, 50]", "negative index from end", "slice excludes stop", "slice returns new list"],
    modelAnswer:
      "It prints [40, 50]. A negative index counts from the end, so -2 is 40. The slice runs from index -2 to the end and returns a new list without changing the original.",
  },
  {
    id: "iq-debug-code",
    role: "Junior Backend Developer",
    category: "debugging",
    question: "This endpoint crashes with a 500 error when a client sends {}. What is the likely bug and how do you fix it?",
    code: `@app.post("/users")
def create_user(payload: dict):
    name = payload["name"]
    return {"name": name.upper()}`,
    keyPoints: ["KeyError", "missing key", "validate input", "Pydantic model", "422", "payload.get"],
    modelAnswer:
      "payload['name'] raises KeyError when name is missing, which becomes a 500. Validate with a Pydantic model so FastAPI returns 422, or use payload.get with an explicit check and a 400/422 response. Never let malformed client input cause a 500.",
  },
  {
    id: "iq-sql-join",
    role: "Junior Backend Developer",
    category: "python",
    question: "How would you get every customer and the number of orders they placed, including customers with zero orders?",
    keyPoints: ["LEFT JOIN", "GROUP BY", "COUNT", "customers.id", "orders.customer_id", "zero for no orders"],
    modelAnswer:
      "Use SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name. The LEFT JOIN keeps customers with no orders, and COUNT(o.id) returns 0 for them.",
  },
  {
    id: "iq-sql-injection",
    role: "Junior Backend Developer",
    category: "debugging",
    question: "A code review finds `cursor.execute(f\"SELECT * FROM users WHERE email = '{email}'\")`. Why is this rejected?",
    keyPoints: ["SQL injection", "user input becomes SQL", "parameterised query", "? placeholder", "data is not code"],
    modelAnswer:
      "It is SQL injection: user input is concatenated into the query, so a malicious email can change the SQL. Always use parameterised queries: cursor.execute(\"SELECT * FROM users WHERE email = ?\", (email,)), which treats input as data only.",
  },
  {
    id: "iq-testing",
    role: "QA Automation Engineer",
    category: "python",
    question: "How do you test a function that calls an external weather API without making real network calls?",
    keyPoints: ["mock", "unittest.mock.patch", "fake response", "fixture", "deterministic", "simulate timeout or errors"],
    modelAnswer:
      "Mock the dependency, for example patch the function that calls requests.get and return a fake response with the needed status_code and .json(). Then tests are fast and deterministic, and I can simulate timeouts and 500 errors. Saved JSON fixtures are also useful for parsers.",
  },
  {
    id: "iq-concurrency",
    role: "Junior Backend Developer",
    category: "python",
    question: "You need to fetch 100 URLs and also resize 100 images. How do you approach concurrency for each task?",
    keyPoints: ["I/O-bound", "CPU-bound", "threads or asyncio", "processes", "GIL", "blocking event loop"],
    modelAnswer:
      "URL fetching is I/O-bound: use asyncio with an async HTTP client or a thread pool so waits overlap. Image resizing is CPU-bound: use multiprocessing so separate processes use multiple cores, because the GIL limits threads to one bytecode executor at a time.",
  },
  {
    id: "iq-project",
    role: "Any",
    category: "project",
    question: "Describe a project you built. What problem did it solve, which trade-offs did you make, and what would you improve?",
    keyPoints: ["problem", "architecture", "trade-off", "why choice", "tests", "would improve", "what learned"],
    modelAnswer:
      "Use a STAR-style structure: the problem and users, the tech and architecture, one or two real trade-offs (for example SQLite for simplicity, then what changes at scale), how it was tested, and one concrete improvement next. Be ready to open the repository and walk through the code.",
  },
  {
    id: "iq-behavioral",
    role: "Any",
    category: "behavioral",
    question: "Tell me about a time you were stuck on a bug or a deadline. What did you do?",
    keyPoints: ["situation", "reproduced", "isolated", "asked for help timely", "result", "learned"],
    modelAnswer:
      "Pick a real example. Describe how you reproduced and narrowed the problem, what you tried, when and how you asked for help with a specific question, the result, and what you changed in your process afterwards.",
  },
];

export const INTERVIEW_ROLES = [
  "Junior Python Developer",
  "Junior Backend Developer",
  "QA Automation Engineer",
];
