import type { Project } from "./types";
import { capstoneSeeds } from "./projects-capstone";

/** Compact seed format. The factory fills in standard planning/architecture/testing guidance. */
export type ProjectSeed = {
  id: string;
  level: number;
  title: string;
  tagline: string;
  kind: "level" | "capstone";
  hours: number;
  xp: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  skills: string[];
  requires: string[];
  brief: string;
  requirements: string[];
  milestones: string[];
  architecture: string;
  planning?: string[];
  testing?: string[];
  debugging?: string[];
  docs?: string[];
  github?: string[];
  evaluation?: string[];
  starterHint?: string;
};

export function buildProject(seed: ProjectSeed): Project {
  const capstone = seed.kind === "capstone";
  return {
    id: seed.id,
    level: seed.level,
    title: seed.title,
    tagline: seed.tagline,
    kind: seed.kind,
    hours: seed.hours,
    xp: seed.xp,
    difficulty: seed.difficulty,
    skills: seed.skills,
    requires: seed.requires,
    brief: seed.brief,
    requirements: seed.requirements,
    planning: seed.planning ?? [
      "Write down the user stories: who uses it and what they must be able to do.",
      "List the data you need to store (fields and types) and the actions on that data.",
      "Break the work into small milestones and finish them one at a time.",
    ],
    architecture: seed.architecture,
    milestones: seed.milestones.map((title, i) => ({ id: `m${i + 1}`, title, detail: "" })),
    testing: seed.testing ?? [
      "Test one normal case for each feature.",
      "Test edge cases: empty input, invalid values, and limits.",
      "Run your tests after every change.",
    ],
    debugging: seed.debugging ?? [
      "Reproduce the bug with the smallest possible input.",
      "Print or log intermediate values, then change one line at a time.",
    ],
    docs: seed.docs ?? [
      "Write a README: what it does, how to install and run it, example usage.",
      "Explain one important design decision and one thing you would improve.",
    ],
    github: seed.github ?? [
      "Commit in small steps with clear messages.",
      "Push the repository to GitHub and add a .gitignore.",
    ],
    evaluation: (seed.evaluation ?? [
      "Every requirement works when tested manually",
      "Code is split into clear functions or classes with meaningful names",
      "The program follows the README instructions from a clean start",
      "Invalid and edge-case inputs are handled without crashing",
    ]).map((label, i) => ({
      id: `e${i + 1}`,
      label,
      detail: capstone ? "A reviewer should be able to verify this from the repository." : "",
    })),
    starterHint: seed.starterHint,
  };
}

const levelSeeds: ProjectSeed[] = [
  {
    id: "p-calculator",
    level: 1,
    title: "Interactive Calculator",
    tagline: "Read two numbers and an operator, then compute and format the result.",
    kind: "level",
    hours: 3,
    xp: 150,
    difficulty: 1,
    skills: ["input", "conversion", "if/else", "f-strings", "validation"],
    requires: ["l1-5"],
    brief:
      "Build a command-line calculator. It asks for two numbers and an operation (+, -, *, /), prints the result, and refuses to divide by zero or to accept unknown operators.",
    requirements: [
      "Read two numbers with float(input()) and an operator as text.",
      "Support +, -, *, / and print the result with two decimals.",
      "Print a clear error for division by zero and unknown operators.",
      "Use functions for reading input, calculating, and printing.",
    ],
    milestones: [
      "Read two numbers and print their sum.",
      "Add all four operators with a calculation function.",
      "Handle division by zero and unknown operators.",
      "Polish the output with two decimals and test five inputs.",
    ],
    architecture:
      "One file: read_number(), calculate(a, op, b), main() that loops until the user types q. Keep all conversion in read_number.",
    starterHint: "`def calculate(a, op, b): ...` and a menu loop in main().",
  },
  {
    id: "p-guessing-game",
    level: 2,
    title: "Number Guessing Game",
    tagline: "The computer picks a number; the player guesses with hints.",
    kind: "level",
    hours: 3,
    xp: 150,
    difficulty: 2,
    skills: ["while loops", "conditions", "random", "break"],
    requires: ["l2-3"],
    brief:
      "The program picks a secret number between 1 and 100. The player guesses repeatedly and receives 'too high' or 'too low' hints. The game counts attempts and offers to play again.",
    requirements: [
      "Use random.randint(1, 100) for the secret number.",
      "Loop until the player guesses correctly, printing Too high or Too low.",
      "Count attempts and print the score when they win.",
      "Ask 'Play again? (y/n)' and restart or exit.",
    ],
    milestones: [
      "Generate a random number and read guesses until correct.",
      "Add high/low hints and the attempt counter.",
      "Add validation for non-numeric guesses (try/except or .isdigit()).",
      "Add the play-again loop and final score.",
    ],
    architecture:
      "Functions: pick_number(), read_guess(), play_round(), main(). Game state lives inside play_round so a new round starts fresh.",
  },
  {
    id: "p-quiz-app",
    level: 2,
    title: "Interactive Quiz",
    tagline: "Ask multiple-choice questions and score the player.",
    kind: "level",
    hours: 4,
    xp: 170,
    difficulty: 2,
    skills: ["loops", "conditions", "lists", "scoring"],
    requires: ["l2-4"],
    brief:
      "Build a quiz with at least five questions stored as a list of dictionaries. For each question show options, read the answer, give immediate feedback, and print a final score with a percentage.",
    requirements: [
      "Store questions as dictionaries with prompt, options, and answer.",
      "Validate that the answer is one of the offered options.",
      "Award one point per correct answer and print feedback after each question.",
      "Print final score and percentage, with a custom message per score range.",
    ],
    milestones: [
      "Hard-code one question and read an answer.",
      "Store five questions in a list and loop over them.",
      "Add validation and immediate feedback.",
      "Add final score, percentage, and an if/elif message.",
    ],
    architecture:
      "questions (data) separated from run_quiz(questions) and ask_question(question). No logic duplicated between questions.",
  },
  {
    id: "p-banking-simulator",
    level: 2,
    title: "Simple Banking Simulator",
    tagline: "Deposit, withdraw, and check a balance through a text menu.",
    kind: "level",
    hours: 5,
    xp: 200,
    difficulty: 2,
    skills: ["while loops", "functions", "validation", "menu systems"],
    requires: ["l2-5"],
    brief:
      "A single-account bank menu: check balance, deposit, withdraw, show the last five transactions, and quit. The balance must never go negative. Invalid amounts and menu choices are rejected with clear messages.",
    requirements: [
      "Menu loop using while True and input; q quits.",
      "Deposit rejects amounts <= 0; withdraw rejects amounts above the balance.",
      "Store transactions in a list and show the last five.",
      "Format money with two decimals and handle non-numeric input.",
    ],
    milestones: [
      "Build the menu loop with balance and quit.",
      "Add deposit and withdraw with validation.",
      "Add a transaction history list.",
      "Handle bad input with try/except and test edge cases.",
    ],
    architecture:
      "Functions for each action (deposit, withdraw, show_history) that take and return the balance or mutate a transactions list. main() only handles the menu.",
  },
  {
    id: "p-contact-manager",
    level: 3,
    title: "Contact Management System",
    tagline: "Add, search, update, and delete contacts stored in dictionaries.",
    kind: "level",
    hours: 5,
    xp: 220,
    difficulty: 3,
    skills: ["dictionaries", "lists", "functions", "menus", "validation"],
    requires: ["l3-3"],
    brief:
      "A menu-driven contact book. Each contact has a name, phone, and email. Users can add, list all, search by name fragment, update a phone, delete, and quit. Contacts are kept in a dictionary keyed by name.",
    requirements: [
      "Dictionary keyed by lowercased name with phone and email.",
      "Add refuses duplicates; list shows contacts sorted by name.",
      "Search matches name fragments case-insensitively.",
      "Update and delete report if the contact does not exist.",
    ],
    milestones: [
      "Create the dictionary and an add/list menu.",
      "Add search by name fragment.",
      "Add update and delete with not-found handling.",
      "Add a JSON save/load step (optional now, required after Level 5).",
    ],
    architecture:
      "A contacts dict plus small functions: add_contact, search_contacts, delete_contact. get_choice() handles the menu input.",
  },
  {
    id: "p-inventory-tracker",
    level: 3,
    title: "Inventory Tracker",
    tagline: "Track stock levels and flag low items.",
    kind: "level",
    hours: 5,
    xp: 220,
    difficulty: 3,
    skills: ["dictionaries", "nested data", "comprehensions", "sorting"],
    requires: ["l3-5"],
    brief:
      "A shop inventory: each product has a price, quantity, and reorder level. Users can receive stock, sell stock, print the full report sorted by value, and list items that need reordering.",
    requirements: [
      "Store products in a dict: name -> {price, quantity, reorder_level}.",
      "Sell refuses quantities larger than stock and reports the error.",
      "Report shows each item's total value and the grand total.",
      "Low-stock list includes items at or below their reorder level.",
    ],
    milestones: [
      "Define the nested inventory data and a report function.",
      "Implement receive and sell with validation.",
      "Add total inventory value and low-stock list.",
      "Test with stock reaching zero and unknown products.",
    ],
    architecture:
      "Functions operate on the inventory dict: add_stock, sell, report, low_stock. Use loops over `.items()` and dict comprehensions for summaries.",
  },
  {
    id: "p-expense-tracker",
    level: 3,
    title: "Personal Expense Tracker",
    tagline: "Record spending, group it by category, and report totals.",
    kind: "level",
    hours: 5,
    xp: 220,
    difficulty: 3,
    skills: ["lists of dicts", "dictionaries", "aggregation", "validation"],
    requires: ["l3-5"],
    brief:
      "Users record expenses (date, category, amount), then view totals by category, the largest expense, and monthly totals. Expenses are stored as a list of dictionaries.",
    requirements: [
      "Add expense validates that amount is a positive number and category is not empty.",
      "Totals by category using a dict accumulation.",
      "Show the single largest expense.",
      "Monthly report groups by the YYYY-MM part of the date.",
    ],
    milestones: [
      "Add and list expenses.",
      "Compute totals per category.",
      "Find the largest expense and the monthly report.",
      "Validate inputs and test empty state.",
    ],
    architecture:
      "expenses list of dicts; helper functions add_expense, totals_by_category, largest_expense, monthly_totals. Use `.get(key, 0) + amount` accumulation.",
  },
  {
    id: "p-task-manager",
    level: 4,
    title: "Modular Task Manager",
    tagline: "A command-line task app split into clean, documented functions and modules.",
    kind: "level",
    hours: 6,
    xp: 250,
    difficulty: 3,
    skills: ["functions", "modules", "docstrings", "defaults", "scope"],
    requires: ["l4-4"],
    brief:
      "Build a task manager with add, list, complete, and delete actions. Split code into at least two modules (storage and cli) and give every public function type hints and a docstring. No global mutable state.",
    requirements: [
      "Tasks are dictionaries with id, title, done, and priority.",
      "storage.py holds pure functions that take and return a task list.",
      "cli.py handles input/output and calls storage functions.",
      "Every public function has a docstring and type hints.",
    ],
    milestones: [
      "Write pure add_task/list_tasks functions and test them interactively.",
      "Add complete_task and delete_task by id.",
      "Split into storage.py and cli.py with imports.",
      "Add docstrings, type hints, and a small self-test script.",
    ],
    architecture:
      "storage.py: add_task(tasks, title, priority='medium') -> dict; complete_task(tasks, task_id) -> bool; delete_task(...). cli.py: parse_menu_choice, show_tasks, main guarded by if __name__ == '__main__'.",
  },
  {
    id: "p-file-organizer",
    level: 5,
    title: "File Organization Automation Tool",
    tagline: "Sort a folder's files into subfolders by type, safely and with a dry run.",
    kind: "level",
    hours: 7,
    xp: 280,
    difficulty: 4,
    skills: ["pathlib", "shutil", "exceptions", "CLI arguments", "file handling"],
    requires: ["l5-2"],
    brief:
      "A script that scans a directory and moves files into subfolders by extension (Images, Documents, Archives, Code, Other). It supports --dry-run to preview moves, never overwrites an existing file, and logs what it did.",
    requirements: [
      "Use pathlib to iterate files and compute destinations.",
      "Map extensions to category folders; unknown extensions go to Other.",
      "Dry-run mode prints planned moves without touching files.",
      "Rename on collision (report.pdf -> report_1.pdf) and log results to a file.",
    ],
    milestones: [
      "List files and classify them by extension.",
      "Implement move with dry-run output.",
      "Add collision-safe renaming and error handling for locked files.",
      "Write a log file and test on a folder with nested edge cases.",
    ],
    architecture:
      "organizer.py with classify(path) -> str, plan_moves(folder, dry_run) -> list[tuple[Path, Path]], safe_destination(path) -> Path, main() using argparse. Keep the planning step separate from the moving step so it is testable.",
  },
  {
    id: "p-finance-oop",
    level: 5,
    title: "Personal Finance App (Objects + JSON)",
    tagline: "Model accounts and transactions with classes and persist them as JSON.",
    kind: "level",
    hours: 7,
    xp: 300,
    difficulty: 4,
    skills: ["OOP", "inheritance", "properties", "JSON persistence", "exceptions"],
    requires: ["l5-4"],
    brief:
      "Design Account, SavingsAccount, and CheckingAccount classes. Transactions are validated and stored per account. The app saves and loads all data as JSON and reports monthly spending by category.",
    requirements: [
      "Account holds _balance behind a read-only property; deposit and withdraw validate.",
      "SavingsAccount adds interest; CheckingAccount allows an overdraft limit.",
      "Every transaction is recorded with date, amount, and category.",
      "Data loads from and saves to a JSON file with error handling for corrupt files.",
    ],
    milestones: [
      "Implement Account with transactions and validation.",
      "Add SavingsAccount and CheckingAccount subclasses.",
      "Add JSON save/load with corrupt-file handling.",
      "Add monthly category report and test edge cases.",
    ],
    architecture:
      "models.py for classes; storage.py for JSON load/save using dataclasses or from_dict classmethods; reports.py for summaries. Keep file I/O outside the classes.",
  },
  {
    id: "p-oop-inventory",
    level: 5,
    title: "Object-Oriented Inventory Management System",
    tagline: "Products, warehouses, and stock movements modelled with classes.",
    kind: "level",
    hours: 7,
    xp: 300,
    difficulty: 4,
    skills: ["OOP", "composition", "exceptions", "CSV persistence", "generators"],
    requires: ["l5-5"],
    brief:
      "Model Product and Warehouse classes. A warehouse holds products and records stock movements. Users can receive, ship, and export a CSV report. Use a generator to stream low-stock items.",
    requirements: [
      "Product(name, price, quantity) rejects negative values.",
      "Warehouse.receive/ship raise ValueError for unknown products or insufficient stock.",
      "A generator low_stock(threshold) yields products below the threshold.",
      "Export the stock report with the csv module.",
    ],
    milestones: [
      "Implement Product and Warehouse with receive/ship.",
      "Add stock movement history.",
      "Add low_stock generator and CSV export.",
      "Test invalid operations and export formatting.",
    ],
    architecture:
      "Product dataclass-like class; Warehouse composes a dict of products; csv export function takes a warehouse. Avoid God classes by keeping file export outside Warehouse.",
  },
  {
    id: "p-github-publish",
    level: 6,
    title: "Publish a Documented Python App on GitHub",
    tagline: "Take one of your projects and make it portfolio-ready.",
    kind: "level",
    hours: 5,
    xp: 260,
    difficulty: 3,
    skills: ["git", "github", "readme", "venv", "requirements", "PEP 8", "type hints"],
    requires: ["l6-3"],
    brief:
      "Choose your strongest project from Levels 1–5. Refactor it into a clean structure with README, requirements.txt, .gitignore, type hints, docstrings, and clear commit history. Publish it as a GitHub repository.",
    requirements: [
      "Repository with src or package folder, README.md, requirements.txt, .gitignore.",
      "README shows what it does, install/run steps, and example output.",
      "At least 8 meaningful commits on a branch merged via pull request.",
      "Code passes a formatter/linter check, with type hints on public functions.",
    ],
    milestones: [
      "Clean the project structure and add .gitignore and requirements.txt.",
      "Initialise Git with small, clear commits.",
      "Write the README and add docstrings and type hints.",
      "Create a branch, open a PR, review your own diff, and merge.",
    ],
    architecture:
      "project/ with app/ (or src/app), tests/, README.md, requirements.txt, .gitignore, .env.example. Run the app from the README instructions on a fresh virtual environment to verify.",
  },
  {
    id: "p-database-app",
    level: 7,
    title: "Persistent Database Application",
    tagline: "Replace file storage with SQLite, joins, and transactions.",
    kind: "level",
    hours: 7,
    xp: 320,
    difficulty: 4,
    skills: ["sqlite3", "SQL", "schema design", "transactions", "parameterised queries"],
    requires: ["l7-3"],
    brief:
      "Build a personal library app with tables for authors, books, and loans. It supports CRUD, search with JOIN, borrowing and returning with transactions, and a report of overdue loans. All queries use parameters.",
    requirements: [
      "Schema with authors, books (author_id foreign key), loans (book_id, borrower, dates).",
      "Add, edit, delete books; list with author names using JOIN.",
      "Borrow fails if a copy is already on loan; transactions wrap every multi-step change.",
      "Report lists overdue loans and counts loans per author using GROUP BY.",
    ],
    milestones: [
      "Design and create the schema with foreign keys.",
      "Implement add/list/search books with JOIN.",
      "Implement borrow and return with transactions.",
      "Add overdue report and test with realistic data.",
    ],
    architecture:
      "db.py creates and connects; repository functions take a connection and run SQL; cli.py handles menus. Enable PRAGMA foreign_keys = ON and use ? placeholders everywhere.",
  },
  {
    id: "p-weather-app",
    level: 8,
    title: "Weather App with an External API",
    tagline: "Fetch live forecasts, handle failures, and cache results.",
    kind: "level",
    hours: 6,
    xp: 280,
    difficulty: 3,
    skills: ["requests", "HTTP", "APIs", "error handling", "caching", "environment variables"],
    requires: ["l8-1"],
    brief:
      "Build a CLI that asks for a city, calls a free weather API (for example Open-Meteo, which needs no key, or a key-based API from env), prints current conditions and a 3-day forecast, and handles network errors gracefully. Cache successful responses for 10 minutes.",
    requirements: [
      "Use requests with params, timeout, raise_for_status, and response.json().",
      "API keys (if any) come from os.environ, never hard-coded.",
      "Network errors, 404 city, and bad input each print a helpful message.",
      "Cache the last response in a JSON file with a timestamp.",
    ],
    milestones: [
      "Call the API and print raw fields for one city.",
      "Parse and format current weather and forecast.",
      "Add error handling and timeouts.",
      "Add a cache layer and test offline behaviour.",
    ],
    architecture:
      "api.py: fetch_weather(city) with requests; cache.py: get/set with expiry; formatting functions pure. CLI in main.py.",
  },
  {
    id: "p-rest-task-api",
    level: 8,
    title: "REST API for Task Management",
    tagline: "A tested FastAPI service with Pydantic validation, auth, and docs.",
    kind: "level",
    hours: 8,
    xp: 340,
    difficulty: 4,
    skills: ["FastAPI", "REST", "Pydantic", "authentication", "SQLite", "OpenAPI"],
    requires: ["l8-3"],
    brief:
      "Build a REST API for tasks with users, authentication, projects, and tasks. Include CRUD, filters, pagination, proper status codes, and interactive docs. ",
    requirements: [
      "Endpoints: POST /auth/register, POST /auth/token, CRUD /projects, CRUD /tasks with filters (done, project_id, limit, offset).",
      "Pydantic models validate input; invalid bodies return 422; missing resources 404; unauthorised 401.",
      "Tasks belong to a user; users can only see and change their own data.",
      "Data persists in SQLite with parameterised queries.",
    ],
    milestones: [
      "Set up FastAPI with schemas and SQLite tables.",
      "Implement projects CRUD with proper status codes.",
      "Add registration and token login, then protect task routes.",
      "Add filters/pagination and test through /docs.",
    ],
    architecture:
      "main.py, models.py (Pydantic), db.py (schema + connection dependency), auth.py (hashing + token), routers/ per resource. Use Depends for db and current_user.",
  },
  {
    id: "p-backend-service",
    level: 8,
    title: "Deployed Backend Service",
    tagline: "Deploy your API with environment config, CORS, health checks, and logs.",
    kind: "level",
    hours: 6,
    xp: 300,
    difficulty: 4,
    skills: ["deployment", "CORS", "environment variables", "logging", "uptime"],
    requires: ["l8-3"],
    brief:
      "Take your Task API and deploy it to a public host. Add a health endpoint, structured logs, CORS limited to allowed origins, environment-based config, and a README with the live /docs link.",
    requirements: [
      "App reads PORT, DATABASE_URL, API_KEY or SECRET_KEY from environment variables.",
      "GET /health returns status ok; logs include method, path, status, and duration.",
      "CORS allows only the configured frontend origins.",
      "Deployed URL documented in README with example curl/requests calls.",
    ],
    milestones: [
      "Add health route, environment config, and logging middleware.",
      "Create requirements.txt and the production start command.",
      "Deploy to a hosting platform and set environment variables.",
      "Verify /docs and endpoints from a clean client and update README.",
    ],
    architecture:
      "Same FastAPI app; add a settings module reading env vars with validation, a middleware for request logging, and a deploy config (Procfile or render.yaml). Never commit .env.",
  },
  {
    id: "p-quality-uplift",
    level: 9,
    title: "Bring an Application to Professional Standards",
    tagline: "Add tests, fixtures, mocks, logging, docs, and safe refactors to an existing app.",
    kind: "level",
    hours: 8,
    xp: 340,
    difficulty: 5,
    skills: ["pytest", "fixtures", "mocking", "logging", "refactoring", "code review", "security"],
    requires: ["l9-2"],
    brief:
      "Pick one of your earlier apps (for example the Task API or the Expense Tracker). Raise it to professional standards: a pytest suite with fixtures and mocks, logging instead of prints, refactored modules, input validation, and a code-review checklist in the README.",
    requirements: [
      "At least 20 meaningful tests covering happy paths, errors, and edge cases; pytest passes.",
      "Fixtures for database/client setup; external calls mocked.",
      "Replace print debugging with logging; no secrets in logs.",
      "Refactor into layers and document the changes and remaining improvements.",
    ],
    milestones: [
      "Add tests for existing behaviour before changing code.",
      "Add fixtures and mock external/network dependencies.",
      "Refactor in small steps with tests green after each step.",
      "Add logging, fix security issues, and document the review checklist.",
    ],
    architecture:
      "tests/ mirrors the package structure (test_services.py, test_repository.py, test_api.py). conftest.py holds fixtures. Use in-memory SQLite for repository tests and TestClient for API tests.",
  },
];

export const PROJECTS: Project[] = [...levelSeeds, ...capstoneSeeds].map(buildProject);
export const PROJECT_MAP: Record<string, Project> = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
