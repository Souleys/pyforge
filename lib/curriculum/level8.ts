import type { Lesson } from "./types";

export const level8Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l8-1
  {
    id: "l8-1",
    level: 8,
    order: 1,
    title: "HTTP and APIs with requests",
    tagline: "Request data from web services and handle the answers properly.",
    minutes: 22,
    xp: 65,
    concepts: ["http", "apis", "requests", "json apis", "status codes", "error handling"],
    prerequisites: ["l7-3"],
    objectives: [
      "Explain HTTP request and response parts and common status codes.",
      "Use the requests library to GET and POST JSON data.",
      "Send headers and query parameters correctly.",
      "Handle timeouts and HTTP errors instead of ignoring them.",
    ],
    connectsFrom:
      "You stored data in your own database and converted JSON to Python dictionaries. Most of the world's data lives behind **APIs** — web endpoints that return JSON on request. Now your programs will talk to them.",
    explain: [
      {
        heading: "HTTP: request and response",
        body:
          "An **API** (application programming interface) is a defined way for programs to talk. A web API works over **HTTP**: the client sends a **request**, the server sends a **response**. A request has a method (what you want to do), a URL (where), headers (metadata such as authorization), and sometimes a body (data). A response has a status code, headers, and usually a body — often JSON.\n\nMethods: `GET` read, `POST` create, `PUT` replace, `PATCH` partially update, `DELETE` remove. Status codes: 2xx success (200 OK, 201 Created), 3xx redirect, 4xx your mistake (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests), 5xx server error (500, 503).",
        analogy:
          "An API is a restaurant. You are the client. The menu is the API documentation. Your order is the request (method, item, special instructions in headers). The kitchen returns a plate (response body) or a message like \"we are out of that\" (status code).",
        professional:
          "Integrating external services — payments, maps, email, weather — means consuming APIs. Understanding status codes lets you tell a user problem (401) from your bug (500).",
      },
      {
        heading: "Calling an API with requests",
        body:
          "Install the library with `pip install requests` (in your virtual environment). Basic call:[br]`import requests`[br]`response = requests.get(url, params={\"q\": \"python\"}, headers={\"Authorization\": \"Bearer KEY\"}, timeout=10)`[br]`response.raise_for_status()`[br]`data = response.json()`\n\n- `params` adds the query string safely (`?q=python`).\n- `headers` carries authentication and content type. Never hard-code keys — read them from environment variables.\n- `timeout` stops your program hanging forever when the server is slow. Always set one.\n- `response.status_code` is the numeric code. `raise_for_status()` raises `HTTPError` for 4xx and 5xx responses.\n- `response.json()` parses the body into Python dictionaries and lists.\n\nCatch `requests.RequestException` (or its subclasses `Timeout`, `ConnectionError`, `HTTPError`) so a network problem shows a clear message instead of a traceback.",
        professional:
          "Production integrations include timeouts, retries with backoff, clear error handling, and keys kept in environment variables. Ignoring status codes and timeouts is a common junior mistake.",
      },
    ],
    examples: [
      {
        title: "Fetching a GitHub profile from an API",
        goal: "See a real API call with parameters, headers, timeout, and error handling.",
        language: "code",
        code: `import os
import requests

url = "https://api.github.com/users/octocat"
headers = {"Accept": "application/vnd.github+json"}

try:
    response = requests.get(url, headers=headers, timeout=10)
    response.raise_for_status()
    data = response.json()
    print("Name:", data["name"])
    print("Public repos:", data["public_repos"])
except requests.HTTPError:
    print("The API returned an error status:", response.status_code)
except requests.RequestException:
    print("Network problem: check your connection and try again")`,
        walkthrough: [
          { lines: "4-5", note: "URL of the endpoint and headers with the format the API expects. Real apps read tokens from `os.environ` here." },
          { lines: "7-8", note: "`requests.get` sends a GET request. `timeout=10` gives up after 10 seconds instead of hanging." },
          { lines: "9", note: "`raise_for_status()` turns 4xx/5xx responses into an HTTPError so the except block handles them." },
          { lines: "10-12", note: "`response.json()` parses JSON into a dictionary. Access fields by key." },
          { lines: "13-16", note: "Specific handlers for HTTP errors and network problems produce friendly messages." },
        ],
        output: `Name: The Octocat
Public repos: 8`,
        mistakes: [
          "Calling `response.json()` without checking the status code: error pages return HTML, not JSON, and parsing crashes.",
          "No timeout: your program can hang indefinitely when the remote server stalls.",
          "Committing an API key in the header. Use `os.environ[\"API_KEY\"]` or `os.environ.get`.",
          "Calling `json()` as a property or forgetting the parentheses.",
        ],
        improve: "Use `response.json()` only after `raise_for_status()`. For repeated calls, put the request in a small function with a clear return value and catch errors at the edge of your program.",
        tryIt: "In the Code Lab you can install `requests` with `await micropip.install('requests')` or try the pattern on a local FastAPI server in the next lesson.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Weather APIs return nested JSON. Write `parse_weather(data)` that takes this structure:\n`{\"city\": \"Lagos\", \"current\": {\"temp\": 29.5, \"wind\": 12}, \"alerts\": []}`\nand returns the string `\"Lagos: 29.5°C, wind 12 km/h\"`. If `alerts` is not empty, append `\" | ALERTS: N\"` where N is the number of alerts. Use `.get()` so missing optional parts do not crash.",
      requirements: ["Read `data[\"city\"]` and `data[\"current\"]`.", "Use `.get(\"alerts\", [])` to count alerts safely.", "Return the formatted string."],
      starter: `def parse_weather(data):
    pass`,
      solution: `def parse_weather(data):
    city = data["city"]
    current = data["current"]
    text = f"{city}: {current['temp']}°C, wind {current['wind']} km/h"
    alerts = data.get("alerts", [])
    if alerts:
        text += f" | ALERTS: {len(alerts)}"
    return text`,
      hints: [
        "`current = data[\"current\"]` then read `current['temp']` and `current['wind']`.",
        "Build the text with an f-string: `f\"{city}: {current['temp']}°C, wind {current['wind']} km/h\"`.",
        "Get alerts with `data.get(\"alerts\", [])`; if the list is non-empty append the count.",
      ],
      tests: [
        { name: "Formats a normal payload", code: "data = {'city': 'Lagos', 'current': {'temp': 29.5, 'wind': 12}, 'alerts': []}\nassert parse_weather(data) == 'Lagos: 29.5°C, wind 12 km/h', 'unexpected weather text'" },
        { name: "Appends alerts when present", code: "data = {'city': 'Oslo', 'current': {'temp': -2, 'wind': 5}, 'alerts': ['snow', 'ice']}\nassert parse_weather(data) == 'Oslo: -2°C, wind 5 km/h | ALERTS: 2', 'alerts count should be appended'" },
        { name: "Hidden check: missing alerts key", hidden: true, code: "data = {'city': 'Cairo', 'current': {'temp': 33, 'wind': 8}}\nassert parse_weather(data) == 'Cairo: 33°C, wind 8 km/h', 'missing alerts should be treated as empty'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `build_headers(api_key, extra=None)` that returns a dictionary of HTTP headers for a JSON API. It always includes `\"Authorization\": \"Bearer <api_key>\"` and `\"Accept\": \"application/json\"`. If `extra` is a dictionary, its entries are added (and can override defaults).\n\nAlso write `is_success(status_code)` that returns True for 2xx status codes (200–299) and False otherwise.",
      requirements: ["Use f-strings to build the Bearer value.", "Copy extra headers without changing the caller's dictionary.", "`is_success` works for 200, 201, 299 (True) and 199, 300, 404, 500 (False)."],
      starter: `def build_headers(api_key, extra=None):
    pass

def is_success(status_code):
    pass`,
      solution: `def build_headers(api_key, extra=None):
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
    }
    if extra:
        headers.update(extra)
    return headers

def is_success(status_code):
    return 200 <= status_code <= 299`,
      hints: [
        "Start with the two default headers in a dictionary.",
        "`headers.update(extra)` merges the extra headers. Do not modify `extra` itself.",
        "`return 200 <= status_code <= 299` checks the 2xx range.",
      ],
      tests: [
        { name: "Default headers", code: "assert build_headers('abc123') == {'Authorization': 'Bearer abc123', 'Accept': 'application/json'}, 'default headers are wrong'" },
        { name: "Extra headers merge", code: "assert build_headers('k', {'X-Debug': '1'}) == {'Authorization': 'Bearer k', 'Accept': 'application/json', 'X-Debug': '1'}, 'extra headers should be added'" },
        { name: "2xx status codes", code: "assert is_success(200) is True and is_success(201) is True and is_success(299) is True, '2xx codes are success'\nassert is_success(199) is False and is_success(300) is False and is_success(404) is False and is_success(500) is False, 'other codes are not success'" },
        { name: "Hidden check: override and no mutation", hidden: true, code: "extra = {'Accept': 'text/plain'}\nresult = build_headers('k', extra)\nassert result['Accept'] == 'text/plain', 'extra should be able to override defaults'\nassert extra == {'Accept': 'text/plain'}, 'the caller dictionary must not be changed'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "Which HTTP status code means the resource was not found?",
        options: ["200", "301", "404", "500"],
        answer: 2,
        explain: "404 Not Found is a client-side error: the URL does not match a resource. 401 is unauthorized, 500 is a server error.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What does `response.raise_for_status()` do?",
        options: ["Retries the request three times", "Raises an exception when the status code is 4xx or 5xx", "Converts the body to JSON", "Closes the connection"],
        answer: 1,
        explain: "`raise_for_status()` raises `requests.HTTPError` for error status codes so your code does not treat an error response as valid data.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Why pass `timeout=10` to `requests.get`?",
        options: ["To limit the response size to 10 MB", "To stop waiting after 10 seconds instead of hanging", "To retry 10 times", "To cache the response for 10 minutes"],
        answer: 1,
        explain: "Without a timeout, a stalled server can block your program forever. A timeout raises an exception you can handle.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which response method parses a JSON body into Python objects? (Method name only.)",
        accepted: ["json", "json()", ".json", ".json()"],
        explain: "`response.json()` decodes the JSON body into dictionaries, lists, and basic types.",
      },
    ],
    remediation: {
      signs: ["No status check", "No timeout", "Confused query params with headers", "Hard-coded keys"],
      analogy:
        "Sending an HTTP request is mailing a letter with a form. The URL is the address, the method is the action requested, headers are the envelope notes (\"authorised sender\"), and the body is the enclosed form. The response comes back with a delivery code (status) and the reply (body).",
      steps: [
        "Start with a simple GET and print `response.status_code`.",
        "Call `response.json()` only after checking the status is 2xx.",
        "Add headers and `timeout` one at a time and print the parsed keys.",
      ],
      explainAgain:
        "HTTP uses requests and responses. Methods say what to do (GET read, POST create...). Status codes report the result (2xx success, 4xx client error, 5xx server error). With requests: pass `params`, `headers`, and `timeout`, call `raise_for_status()`, then `response.json()`. Catch `requests.RequestException`.",
      easier: {
        kind: "tests",
        prompt: "Write `status_message(code)` returning `\"OK\"` for 200, `\"Not found\"` for 404, `\"Server error\"` for 500, and `\"Unknown\"` otherwise.",
        requirements: ["Use a dictionary lookup with `.get(code, \"Unknown\")`."],
        starter: `def status_message(code):\n    pass`,
        solution: `def status_message(code):\n    return {200: "OK", 404: "Not found", 500: "Server error"}.get(code, "Unknown")`,
        hints: ["Return a dictionary `.get(code, \"Unknown\")`."],
        tests: [
          { name: "Known codes", code: "assert status_message(200) == 'OK' and status_message(404) == 'Not found' and status_message(500) == 'Server error', 'known status codes have fixed messages'" },
          { name: "Unknown code", code: "assert status_message(418) == 'Unknown', 'unknown codes return Unknown'" },
        ],
      },
    },
    recap: [
      "HTTP requests have a method, URL, headers, and optional body; responses have a status code and body.",
      "Use `requests` with `params`, `headers`, `timeout`, `raise_for_status()`, and `.json()`.",
      "2xx = success, 4xx = client error, 5xx = server error; handle `requests.RequestException`.",
      "Keep API keys in environment variables, never in code.",
    ],
    nextUp:
      "You can consume APIs. Next you will design and build your own: REST resources, routes, validation, and automatic API documentation with FastAPI.",
    jobContext:
      "Almost every Python job integrates with an external API and consumes JSON. Timeouts, status checks, and secret management are review checklist items.",
  },

  // ------------------------------------------------------------------ l8-2
  {
    id: "l8-2",
    level: 8,
    order: 2,
    title: "Building REST APIs with FastAPI",
    tagline: "Design resources, routes, validation, and docs for your own backend.",
    minutes: 26,
    xp: 70,
    concepts: ["rest", "fastapi", "routes", "request validation", "pydantic", "api docs"],
    prerequisites: ["l8-1"],
    objectives: [
      "Explain REST principles and map CRUD to HTTP methods and paths.",
      "Define routes in FastAPI and return JSON.",
      "Validate request bodies with Pydantic models and return proper status codes.",
      "Use FastAPI's interactive documentation to test endpoints.",
    ],
    connectsFrom:
      "You have called APIs with requests. Now you will build the other side: a web service that other programs (and your browser) can call. The CRUD operations from Level 7 map directly onto HTTP methods.",
    explain: [
      {
        heading: "REST: resources, methods, status codes",
        body:
          "**REST** is a set of conventions for designing APIs. Each **resource** has a URL, and HTTP methods do the operations:[br]- `GET /tasks` → list tasks (200)[br]- `GET /tasks/1` → one task (200, or 404 if missing)[br]- `POST /tasks` → create a task (201 Created)[br]- `PUT /tasks/1` → replace a task (200)[br]- `PATCH /tasks/1` → partially update (200)[br]- `DELETE /tasks/1` → remove (204 No Content)\n\nRules that keep APIs predictable: URLs name nouns, not verbs (`/tasks`, not `/getTasks`); methods carry the action; return proper status codes; always return JSON with consistent field names; errors return a JSON body explaining what went wrong.",
        professional:
          "REST APIs are the standard way services talk internally and to clients (web and mobile apps). Teams expect predictable routes, status codes, and error shapes.",
      },
      {
        heading: "FastAPI: routes, models, validation",
        body:
          "**FastAPI** is a modern Python web framework. A minimal app:[br]`from fastapi import FastAPI`[br]`app = FastAPI()`[br]`@app.get(\"/tasks\")`[br]`def list_tasks(): return [{\"id\": 1, \"title\": \"Learn REST\"}]`[br]Run it with `uvicorn main:app --reload`. FastAPI automatically validates input against **Pydantic** models:[br]`class TaskCreate(BaseModel):`[br]`    title: str`[br]`    priority: Literal[\"low\", \"medium\", \"high\"] = \"medium\"`[br]A route `def create_task(task: TaskCreate)` receives a validated `TaskCreate` object. Invalid bodies get an automatic 422 response with details. Use `raise HTTPException(status_code=404, detail=\"Task not found\")` for errors. Add `response_model` or return models to control output.",
        professional:
          "FastAPI's automatic docs at `/docs` let you test endpoints in the browser. Validation errors and clear HTTPException details make your API easy for frontend developers to use.",
      },
      {
        heading: "Automatic documentation and testing",
        body:
          "FastAPI generates interactive OpenAPI documentation at `/docs` (Swagger UI) and raw schema at `/openapi.json`. Use it to try requests without writing a client. Test endpoints with `pytest` and FastAPI's `TestClient` (Level 9): create `client = TestClient(app)` and call `client.get(\"/tasks\")` or `client.post(\"/tasks\", json={...})`. Test happy paths, validation errors (422), not-found cases (404), and authentication failures (401).",
        professional:
          "A documented, tested API is a portfolio-ready backend project. Deploy it on a small cloud host and share the `/docs` link in your README.",
      },
    ],
    examples: [
      {
        title: "A minimal tasks API",
        goal: "See routes, a Pydantic model, status codes, and errors.",
        language: "code",
        code: `from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel
from typing import Literal

app = FastAPI(title="Tasks API")
tasks = {}
next_id = 1

class TaskCreate(BaseModel):
    title: str
    priority: Literal["low", "medium", "high"] = "medium"

class Task(TaskCreate):
    id: int
    done: bool = False

@app.post("/tasks", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_task(task: TaskCreate):
    global next_id
    new_task = Task(id=next_id, title=task.title, priority=task.priority)
    tasks[next_id] = new_task
    next_id += 1
    return new_task

@app.get("/tasks/{task_id}", response_model=Task)
def get_task(task_id: int):
    if task_id not in tasks:
        raise HTTPException(status_code=404, detail="Task not found")
    return tasks[task_id]`,
        walkthrough: [
          { lines: "5-6", note: "In-memory storage for the demo. A real app uses a database (Level 7) in the next lesson." },
          { lines: "8-10", note: "Pydantic model: `title` must be a string; `priority` must be one of three allowed values and defaults to medium." },
          { lines: "12-15", note: "`Task` adds server-side fields: `id` and `done`. The client never sends these." },
          { lines: "17-18", note: "The decorator creates the POST /tasks route. `status_code=201` reports that a resource was created." },
          { lines: "19-24", note: "FastAPI validates the JSON body against `TaskCreate` before calling the function. Invalid input returns 422 automatically." },
          { lines: "26-31", note: "The path parameter `task_id` is converted to int. Missing tasks return 404 with a JSON detail message." },
        ],
        output: `POST /docs → "Try it out" sends:
POST /tasks  {"title": "Learn REST"}
201 Created   {"id": 1, "title": "Learn REST", "priority": "medium", "done": false}

GET /tasks/99 → 404 {"detail": "Task not found"}`,
        mistakes: [
          "Accepting raw dictionaries instead of Pydantic models: you lose validation and good error messages.",
          "Returning 200 for a created resource. Use 201 Created.",
          "Storing mutable state in module globals in production. Use a database and dependency injection.",
          "Not handling missing resources: crashing with KeyError produces a 500 instead of a clear 404.",
        ],
        improve: "Split routes into an `APIRouter` in a separate module as the app grows. Keep request models (`...Create`, `...Update`) separate from response models.",
        tryIt: "Run a FastAPI project locally: `pip install fastapi uvicorn`, save this file as main.py, run `uvicorn main:app --reload`, and open http://127.0.0.1:8000/docs.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "API validation is a function too. Write `validate_task(payload)` where `payload` is a dictionary. Return a list of error strings (empty list means valid). Rules:[br]- `title` must exist, be a string, and have 1–100 characters after stripping.[br]- `priority`, if present, must be `\"low\"`, `\"medium\"`, or `\"high\"`.[br]Error messages: `\"title is required\"`, `\"title must be 1-100 characters\"`, `\"priority must be low, medium, or high\"`.",
      requirements: ["Build an `errors` list and append messages.", "Use `payload.get(\"priority\", \"medium\")` for the default.", "Return the list."],
      starter: `def validate_task(payload):
    pass`,
      solution: `def validate_task(payload):
    errors = []
    title = payload.get("title")
    if title is None:
        errors.append("title is required")
    elif not isinstance(title, str) or not (1 <= len(title.strip()) <= 100):
        errors.append("title must be 1-100 characters")
    priority = payload.get("priority", "medium")
    if priority not in ("low", "medium", "high"):
        errors.append("priority must be low, medium, or high")
    return errors`,
      hints: [
        "Start with `errors = []` and `title = payload.get(\"title\")`.",
        "If title is None append `title is required`; else check `isinstance(title, str)` and the stripped length.",
        "Check priority with `if payload.get(\"priority\", \"medium\") not in (\"low\", \"medium\", \"high\"):`.",
      ],
      tests: [
        { name: "Valid payload", code: "assert validate_task({'title': 'Write tests', 'priority': 'high'}) == [], 'valid payload should have no errors'" },
        { name: "Missing title", code: "assert validate_task({'priority': 'low'}) == ['title is required'], 'missing title should be reported'" },
        { name: "Bad title and priority", code: "assert validate_task({'title': '   ', 'priority': 'urgent'}) == ['title must be 1-100 characters', 'priority must be low, medium, or high'], 'both errors should be reported in order'" },
        { name: "Hidden check: non-string title and default priority", hidden: true, code: "assert validate_task({'title': 123}) == ['title must be 1-100 characters'], 'non-string titles are invalid'\nassert validate_task({'title': 'ok'}) == [], 'priority is optional and defaults to medium'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `paginate(items, page, per_page)` that behaves like a REST list endpoint. Pages start at 1. Return a dictionary:[br]`{\"items\": [...], \"page\": page, \"per_page\": per_page, \"total\": len(items), \"pages\": total_pages}`[br]where `total_pages` is rounded up (and at least 0; an empty list has 0 pages). If `page` is less than 1 or `per_page` is less than 1 or greater than 100, raise ValueError.",
      requirements: ["Slice with `items[start:start + per_page]`.", "Use `//` and `%` or `math.ceil` for total pages.", "Raise ValueError for invalid page or per_page."],
      starter: `def paginate(items, page, per_page):
    pass`,
      solution: `def paginate(items, page, per_page):
    if page < 1 or per_page < 1 or per_page > 100:
        raise ValueError("invalid pagination parameters")
    total = len(items)
    pages = (total + per_page - 1) // per_page
    start = (page - 1) * per_page
    return {
        "items": items[start:start + per_page],
        "page": page,
        "per_page": per_page,
        "total": total,
        "pages": pages,
    }`,
      hints: [
        "Validate first: `if page < 1 or per_page < 1 or per_page > 100: raise ValueError(...)`.",
        "Total pages: `(total + per_page - 1) // per_page` works for empty lists too (gives 0).",
        "The slice for a page starts at `(page - 1) * per_page` and has length `per_page`.",
      ],
      tests: [
        { name: "Returns the requested page", code: "result = paginate(list(range(25)), 2, 10)\nassert result == {'items': list(range(10, 20)), 'page': 2, 'per_page': 10, 'total': 25, 'pages': 3}, 'page 2 of 25 items with size 10'" },
        { name: "Last partial page and empty list", code: "result = paginate([1, 2, 3], 2, 2)\nassert result['items'] == [3] and result['pages'] == 2, 'last page should contain the remaining item'\nempty = paginate([], 1, 10)\nassert empty['items'] == [] and empty['pages'] == 0, 'empty list has zero pages'" },
        { name: "Page beyond the end is empty", code: "result = paginate([1, 2, 3], 5, 2)\nassert result['items'] == [] and result['total'] == 3, 'a page past the end returns no items'" },
        { name: "Hidden check: invalid parameters", hidden: true, code: "for args in [([1], 0, 10), ([1], 1, 0), ([1], 1, 101)]:\n    try:\n        paginate(*args)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('invalid pagination should raise ValueError: ' + str(args))" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "Which REST route and method creates a new task?",
        options: ["`GET /tasks/create`", "`POST /tasks`", "`GET /tasks`", "`DELETE /tasks/1`"],
        answer: 1,
        explain: "POST to the collection URL creates a new resource and should return 201 Created.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What status code should an API return when a requested task id does not exist?",
        options: ["200", "201", "404", "500"],
        answer: 2,
        explain: "404 Not Found. A 500 would suggest a server bug; a missing resource is a normal, expected answer.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What does FastAPI do when a request body fails Pydantic validation?",
        options: ["Crashes the server", "Returns 422 with details about the invalid fields", "Ignores the invalid fields", "Returns 201 anyway"],
        answer: 1,
        explain: "FastAPI validates the body against the model and automatically responds with 422 Unprocessable Entity and field-level error details.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "At which URL path does FastAPI serve interactive API documentation by default? (Path only.)",
        accepted: ["/docs", "docs"],
        explain: "FastAPI serves Swagger UI at `/docs` and the OpenAPI schema at `/openapi.json`.",
      },
    ],
    remediation: {
      signs: ["Verbs in URLs", "Returning 200 for everything", "No input validation"],
      analogy:
        "A REST API is a coat check. The ticket counter URL is `/coats`. Handing over a coat is POST, asking for it is GET, changing the label is PATCH, throwing it away is DELETE. The number on the ticket is the resource id. Missing coat = 404.",
      steps: [
        "Write the resource table: URL, method, action, status code.",
        "Define request models with Pydantic and let FastAPI return 422 for bad bodies.",
        "Return 404 with HTTPException for missing resources and 201 for creations.",
      ],
      explainAgain:
        "REST maps CRUD to HTTP: GET read, POST create (201), PUT replace, PATCH partial update, DELETE remove (204). URLs name resources. FastAPI routes use decorators, Pydantic models validate bodies, HTTPException returns errors, and `/docs` documents everything.",
      easier: {
        kind: "tests",
        prompt: "Write `status_for_action(action)` returning 201 for `\"create\"`, 204 for `\"delete\"`, 404 for `\"missing\"`, and 200 otherwise.",
        requirements: ["Use a dictionary and `.get`."],
        starter: `def status_for_action(action):\n    pass`,
        solution: `def status_for_action(action):\n    return {"create": 201, "delete": 204, "missing": 404}.get(action, 200)`,
        hints: ["Map the actions in a dictionary with a default of 200."],
        tests: [
          { name: "Maps actions to codes", code: "assert status_for_action('create') == 201 and status_for_action('delete') == 204 and status_for_action('missing') == 404, 'status codes are wrong'" },
          { name: "Default is 200", code: "assert status_for_action('read') == 200, 'reading should return 200'" },
        ],
      },
    },
    recap: [
      "REST: noun URLs, HTTP methods for actions, meaningful status codes (200, 201, 204, 404).",
      "FastAPI routes with decorators; Pydantic models validate input and return 422 on errors.",
      "`HTTPException` returns clear error responses; `/docs` provides interactive documentation.",
    ],
    nextUp:
      "Routes and validation work. Next you will connect the API to a real database, add authentication, and deploy the backend so others can use it.",
    jobContext:
      "Building REST APIs is the most common Python backend task. Portfolio-ready: a tested, documented API with a database and auth, deployed with a public /docs link.",
  },

  // ------------------------------------------------------------------ l8-3
  {
    id: "l8-3",
    level: 8,
    order: 3,
    title: "Backend Services: Database, Authentication and Deployment",
    tagline: "Connect your API to persistent storage, protect it, and put it online.",
    minutes: 26,
    xp: 75,
    concepts: ["backend integration", "authentication", "api keys", "deployment", "cors", "environment variables"],
    prerequisites: ["l8-2"],
    objectives: [
      "Connect FastAPI routes to SQLite with parameterised queries.",
      "Protect routes with an API-key dependency and return 401 for bad credentials.",
      "Explain password hashing and token-based authentication basics.",
      "Deploy an API with environment variables, a health check, and logs.",
    ],
    connectsFrom:
      "In Level 7 you stored data in SQLite from Python. In the last lesson you built FastAPI routes with in-memory data. Now you connect the two and add authentication, so the API keeps data across restarts and only authorised clients can change it.",
    explain: [
      {
        heading: "Connecting routes to a database",
        body:
          "A FastAPI app talks to SQLite through the same `sqlite3` API you used in Level 7: open a connection, execute parameterised SQL, commit, close. For each request, get a fresh connection (a dependency function with `yield` closes it automatically after the response), or use a connection pool for larger databases.\n\nCreate tables once at startup (`init_db()` on startup, or with migrations as the project grows). Routes should do three steps: validate input (Pydantic), run parameterised SQL, and return a response model. Errors map to status codes: invalid input → 422 automatically, missing row → 404, conflict (duplicate email) → 409.\n\nFor larger projects use an ORM such as SQLAlchemy, but the ideas stay the same: parameterised queries, transactions, and one place for the database logic.",
        analogy:
          "The API is a waiter and the database is the kitchen. The waiter takes your order in a standard format (validation), passes a precise ticket to the kitchen (parameterised SQL), and brings back the plate (response). The waiter does not cook in the dining room.",
        professional:
          "Separating route logic, validation, and data access keeps backends testable. Interviewers expect you to explain where validation happens and how SQL injection is prevented.",
      },
      {
        heading: "Authentication: who is calling?",
        body:
          "Authentication proves **who** the client is; authorisation decides **what** they may do. Two common patterns:[br]- **API keys**: a long random secret sent in a header such as `X-API-Key`. Simple for service-to-service calls. Check it in a FastAPI dependency and raise `HTTPException(401, 'Invalid or missing API key')` when it is wrong or missing. Use `secrets.compare_digest` to compare keys safely.[br]- **User login with tokens**: users register with email and password. Store passwords only as slow salted hashes (bcrypt, argon2, or `pwdlib`). After login, the server returns a signed token (JWT) that the client sends as `Authorization: Bearer <token>`. The server verifies the signature on each request. Tokens expire.[br]\nNever put secrets in URLs or logs, always use HTTPS, and read the signing key and API keys from environment variables.",
        analogy:
          "An API key is the key card to an office building: whoever holds it gets in. A login token is a visitor badge issued after showing ID at reception; it has your name on it, expires at the end of the day, and security can check it at every door.",
        professional:
          "Broken authentication is a top web security risk. Hashing passwords, comparing secrets safely, using HTTPS, and returning 401 (not 200 with an error message) are baseline expectations.",
      },
      {
        heading: "Deployment: from your laptop to the internet",
        body:
          "A FastAPI app runs in production with an ASGI server: `uvicorn main:app --host 0.0.0.0 --port $PORT`. Platforms such as Render, Railway, Fly.io, or a VPS run that command and give you a public HTTPS URL.\n\nChecklist before deploying:[br]- Configuration from environment variables (`DATABASE_URL`, `API_KEY`, `ENVIRONMENT`).[br]- Add a `GET /health` route returning `{'status': 'ok'}` so the platform and you can check the service.[br]- Enable CORS only for the frontend origins that need it (not `*` with credentials).[br]- Write logs to stdout; never log secrets, passwords, or tokens.[br]- Run the app with debug mode off in production.[br]- Keep a `requirements.txt` with pinned versions.[br]\nTest the deployed URL with `/docs` and with `requests` before sharing it. Put the URL in your README and portfolio.",
        analogy:
          "Deployment is opening your restaurant to the public. The recipe (code) is the same, but the address is public (URL), the kitchen uses supplies from the local market (environment variables), and there is a sign saying 'Open' (health check). You do not leave the kitchen door open with the recipe book on display (debug mode and secrets).",
        professional:
          "A live, documented API link is real evidence for your portfolio. Employers can click it, read /docs, and see your validation and error handling working.",
      },
    ],
    examples: [
      {
        title: "A database-backed tasks API with an API-key check",
        goal: "See routes, SQLite storage, and an authentication dependency together.",
        language: "code",
        code: `import os
import secrets
import sqlite3
from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI(title="Tasks API")
API_KEY = os.environ.get("API_KEY", "dev-key-change-me")

def get_db():
    conn = sqlite3.connect("tasks.db")
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def require_api_key(x_api_key: str | None = Header(default=None)):
    if not x_api_key or not secrets.compare_digest(x_api_key, API_KEY):
        raise HTTPException(status_code=401, detail="Invalid or missing API key")

@app.on_event("startup")
def init_db():
    with sqlite3.connect("tasks.db") as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS tasks "
            "(id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)"
        )

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/tasks")
def list_tasks(conn: sqlite3.Connection = Depends(get_db)):
    rows = conn.execute("SELECT id, title, done FROM tasks ORDER BY id").fetchall()
    return [dict(row) for row in rows]

@app.post("/tasks", status_code=201, dependencies=[Depends(require_api_key)])
def create_task(title: str, conn: sqlite3.Connection = Depends(get_db)):
    cursor = conn.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
    conn.commit()
    return {"id": cursor.lastrowid, "title": title, "done": False}`,
        walkthrough: [
          { lines: "8-10", note: "`API_KEY` comes from the environment with a development fallback. In production the platform sets the real value." },
          { lines: "12-19", note: "`get_db` is a dependency: it opens a connection, yields it to the route, and always closes it in `finally`." },
          { lines: "21-24", note: "`require_api_key` reads the `X-API-Key` header and compares it with the expected key using `secrets.compare_digest`. Bad or missing keys get 401." },
          { lines: "26-33", note: "Startup creates the table if it does not exist. `GET /health` is used by hosting platforms and uptime checks." },
          { lines: "35-38", note: "Listing tasks uses a SELECT with `row_factory` so rows behave like dictionaries." },
          { lines: "40-45", note: "Creating a task requires the API key via `dependencies=[Depends(require_api_key)]`. The INSERT uses a parameter and commits before returning 201." },
        ],
        output: `GET /health → 200 {"status": "ok"}
GET /tasks → 200 []
POST /tasks without X-API-Key → 401 {"detail": "Invalid or missing API key"}
POST /tasks with X-API-Key and title=Learn → 201 {"id": 1, "title": "Learn", "done": false}`,
        mistakes: [
          "Putting the API key in the URL or in source control. Keep it in environment variables and send it in a header.",
          "Returning an error object with status 200 for failed authentication. Use HTTPException with 401.",
          "Opening a database connection without closing it. Use the yield dependency or a context manager.",
          "Using `|` syntax on Python older than 3.10. Use `Optional[str]` if you must support older versions.",
        ],
        improve: "In newer FastAPI versions replace `@app.on_event(\"startup\")` with a lifespan context manager. Split routes into routers as the app grows.",
        tryIt: "Run this locally, open /docs, click Authorize or add the X-API-Key header, and test creating a task with and without the key.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Write `check_api_key(headers, expected_key)` for an HTTP server. `headers` is a dictionary but header names may be in any case (`X-API-Key`, `x-api-key`). Return True only when a non-empty expected key is configured and the header value matches it exactly. Otherwise return False.",
      requirements: ["Look up the header case-insensitively.", "Return False when the header is missing, empty, or different.", "Return False when expected_key is empty."],
      starter: `def check_api_key(headers, expected_key):
    pass`,
      solution: `def check_api_key(headers, expected_key):
    if not expected_key:
        return False
    normalized = {key.lower(): value for key, value in headers.items()}
    provided = normalized.get("x-api-key")
    return provided == expected_key`,
      hints: [
        "Lowercase all header names first: `{k.lower(): v for k, v in headers.items()}`.",
        "Get `normalized.get('x-api-key')` and compare with `expected_key`.",
        "Guard against an empty expected key at the top: `if not expected_key: return False`.",
      ],
      tests: [
        { name: "Accepts a valid key", code: "assert check_api_key({'X-API-Key': 'secret'}, 'secret') is True, 'matching key should pass'" },
        { name: "Case-insensitive header name", code: "assert check_api_key({'x-api-key': 'secret'}, 'secret') is True, 'lowercase header name should work'" },
        { name: "Rejects missing or wrong key", code: "assert check_api_key({}, 'secret') is False, 'missing header must fail'\nassert check_api_key({'X-API-Key': 'wrong'}, 'secret') is False, 'wrong key must fail'" },
        { name: "Hidden check: empty expected key", hidden: true, code: "assert check_api_key({'X-API-Key': ''}, '') is False, 'an unconfigured server must never accept requests'\nassert check_api_key({'X-API-Key': 'secret'}, 'secret ') is False, 'keys must match exactly'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Protect an endpoint from abuse with a simple rate limiter. Write `rate_limit_ok(attempts, now, limit=5, window=60)`: `attempts` is a list of timestamps (numbers) of recent requests. Count the attempts inside the window, meaning `now - window < t <= now`. Return True when that count is less than `limit`, otherwise False.",
      requirements: ["Ignore timestamps older than the window and future timestamps after now.", "Return a boolean.", "Do not change the input list."],
      starter: `def rate_limit_ok(attempts, now, limit=5, window=60):
    pass`,
      solution: `def rate_limit_ok(attempts, now, limit=5, window=60):
    recent = [t for t in attempts if now - window < t <= now]
    return len(recent) < limit`,
      hints: [
        "Use a list comprehension: `[t for t in attempts if now - window < t <= now]`.",
        "Return `len(recent) < limit`.",
      ],
      tests: [
        { name: "Allows requests under the limit", code: "assert rate_limit_ok([100], 130, 5, 60) is True, 'one request in the window is under the limit of 5'" },
        { name: "Blocks at the limit", code: "assert rate_limit_ok([100, 105, 110, 115, 120], 130, 5, 60) is False, 'five requests in the window should block the next one'" },
        { name: "Ignores old timestamps", code: "assert rate_limit_ok([1, 2, 3, 4, 5], 130, 5, 60) is True, 'old attempts outside the window must not count'" },
        { name: "Hidden check: boundaries and future times", hidden: true, code: "attempts = [71, 130]\nassert rate_limit_ok(attempts, 130, 2, 60) is False, 'both boundary attempts should count'\nassert rate_limit_ok([200, 200], 130, 2, 60) is True, 'future timestamps must be ignored'\nassert attempts == [71, 130], 'the input list must not be modified'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "A client calls a protected endpoint without an API key. Which response is correct?",
        options: ["200 OK with `{\"error\": \"unauthorised\"}`", "401 Unauthorized with a JSON detail", "500 Internal Server Error", "302 Redirect to the login page"],
        answer: 1,
        explain: "Missing or invalid credentials are a client error: 401 Unauthorized. The body should explain the problem without leaking secrets.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "How should a backend store user passwords?",
        options: ["Plain text so you can email them to users", "Reversibly encrypted in the database", "As slow salted hashes (bcrypt/argon2) and never logged", "In an environment variable"],
        answer: 2,
        explain: "Passwords are stored as salted hashes from a slow algorithm. The server hashes the login attempt and compares hashes. Plain text and reversible encryption are unacceptable.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "Which environment variable practice is correct for a deployed API?",
        options: ["Hard-code the database URL and API key in main.py", "Commit a .env file to GitHub", "Read secrets from environment variables set by the hosting platform", "Put the key in the URL query string"],
        answer: 2,
        explain: "Configuration belongs in environment variables set by the platform. Secrets are never committed or placed in URLs.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which HTTP endpoint do hosting platforms commonly use to check that your service is alive? (One word.)",
        accepted: ["health", "/health", "healthz", "/healthz"],
        explain: "A `/health` endpoint returns a small success response (for example `{\"status\": \"ok\"}`) so platforms and monitoring can verify the service is running.",
      },
    ],
    remediation: {
      signs: ["Auth returns 200 with error JSON", "Secrets in code", "Opened DB connections without closing", "Debug mode in production"],
      analogy:
        "An API is an office building. The API key or login token is your badge. The database is the records room the receptionist (the API) fetches from — visitors never walk in themselves. The health endpoint is the sign at the door saying the office is open. Environment variables are the building manager's private instructions that visitors never see.",
      steps: [
        "Replace one hard-coded value with `os.environ.get` and a safe dev default.",
        "Write a dependency that rejects requests without a valid key with 401.",
        "Add a `/health` route and test the deployed URL with `/docs`.",
      ],
      explainAgain:
        "Backend services combine validated routes, parameterised database queries, and authentication. API keys are checked per request and compared safely; user auth hashes passwords and issues expiring tokens. Deployment uses environment variables, a health route, CORS limited to your frontend, and logs without secrets.",
      easier: {
        kind: "tests",
        prompt: "Write `unauthorized(response_code)` returning True when the code means the client must authenticate (401 or 403) and False otherwise.",
        requirements: ["Use `in` on a tuple."],
        starter: `def unauthorized(code):\n    pass`,
        solution: `def unauthorized(code):\n    return code in (401, 403)`,
        hints: ["`return code in (401, 403)`"],
        tests: [
          { name: "401 and 403 are auth errors", code: "assert unauthorized(401) is True and unauthorized(403) is True, '401 and 403 mean unauthorised'" },
          { name: "Other codes", code: "assert unauthorized(200) is False and unauthorized(404) is False, 'other codes are not auth errors'" },
        ],
      },
    },
    recap: [
      "FastAPI routes connect to SQLite through dependencies with parameterised SQL and proper status codes.",
      "Authentication: API keys in headers (checked safely) or hashed passwords plus expiring tokens.",
      "Deploy with environment variables, a health route, limited CORS, HTTPS, and logs free of secrets.",
    ],
    nextUp:
      "Your API works and is deployed. How do you know it keeps working after changes? In Level 9 you learn automated testing, logging, code review, and refactoring.",
    jobContext:
      "A deployed API with authentication, validation, persistent storage, and a README is one of the strongest junior portfolio projects. Be ready to explain the request flow in interviews.",
  },
];
