import type { LevelMeta } from "./types";

export const LEVELS: LevelMeta[] = [
  {
    id: 1,
    slug: "foundations",
    title: "Programming Foundations",
    subtitle: "From zero to your first working programs",
    description:
      "What programming is, how Python runs, variables, data types, strings, numbers, input, and operators.",
    outcomes: [
      "Write and run real Python programs",
      "Use variables, types, strings, and numbers",
      "Read input and format output",
      "Combine conditions with boolean logic",
    ],
    color: "#5eead4",
  },
  {
    id: 2,
    slug: "logic",
    title: "Programming Logic",
    subtitle: "Make decisions and repeat work",
    description:
      "Conditions, if/elif/else, nested decisions, while and for loops, range, break and continue, and debugging fundamentals.",
    outcomes: [
      "Control the flow of a program with conditions",
      "Write loops that repeat work safely",
      "Choose between for and while loops",
      "Debug code systematically",
    ],
    color: "#60a5fa",
  },
  {
    id: 3,
    slug: "data-structures",
    title: "Data Structures",
    subtitle: "Organise many values",
    description:
      "Lists, tuples, dictionaries, sets, slicing, nested data, comprehensions, and choosing the right structure.",
    outcomes: [
      "Store and iterate collections of data",
      "Pick lists, tuples, dicts, or sets with reasons",
      "Work with nested data from real APIs",
      "Write list and dict comprehensions",
    ],
    color: "#a78bfa",
  },
  {
    id: 4,
    slug: "functions",
    title: "Functions and Code Organization",
    subtitle: "Write reusable, well-named code",
    description:
      "Defining functions, parameters, return values, scope, lambda, built-ins, modules, imports, and docstrings.",
    outcomes: [
      "Break problems into small functions",
      "Pass data in and return results out",
      "Understand local and global scope",
      "Organise code into modules with clear docs",
    ],
    color: "#f472b6",
  },
  {
    id: 5,
    slug: "intermediate",
    title: "Intermediate Python",
    subtitle: "Real programs: errors, files, and objects",
    description:
      "Exceptions, files, CSV and JSON, paths, classes and objects, inheritance, iterators, generators, decorators, and context managers.",
    outcomes: [
      "Handle errors without crashing",
      "Read and write files, CSV, and JSON",
      "Model problems with classes and objects",
      "Use generators, decorators, and context managers",
    ],
    color: "#fbbf24",
  },
  {
    id: 6,
    slug: "tools",
    title: "Professional Development Tools",
    subtitle: "Work like a developer on a team",
    description:
      "Git, GitHub, branches, pull requests, virtual environments, pip, project structure, environment variables, PEP 8, linting, type hints, and documentation.",
    outcomes: [
      "Use Git and GitHub with confidence",
      "Manage dependencies with venv and pip",
      "Structure a project like a professional",
      "Format, lint, type-check, and document code",
    ],
    color: "#34d399",
  },
  {
    id: 7,
    slug: "databases",
    title: "Databases and SQL",
    subtitle: "Store data that survives restarts",
    description:
      "Relational databases, SQL CRUD, WHERE, ORDER BY, joins, keys, database design, SQLite from Python, transactions, and security.",
    outcomes: [
      "Design tables with keys and relationships",
      "Write SELECT, INSERT, UPDATE, DELETE and JOIN queries",
      "Use SQLite from Python safely",
      "Use transactions and parameterised queries",
    ],
    color: "#38bdf8",
  },
  {
    id: 8,
    slug: "apis",
    title: "APIs and Web Development",
    subtitle: "Connect services and build backends",
    description:
      "HTTP, requests, JSON APIs, REST principles, authentication, error handling, Flask/FastAPI, routing, validation, and deployment.",
    outcomes: [
      "Consume external APIs with requests",
      "Explain REST and HTTP methods",
      "Build a validated REST API with FastAPI or Flask",
      "Deploy a backend service",
    ],
    color: "#fb923c",
  },
  {
    id: 9,
    slug: "quality",
    title: "Testing and Professional Code Quality",
    subtitle: "Code you can trust and change",
    description:
      "Unit and integration tests, pytest, fixtures, mocking, logging, debugging complex apps, code review, refactoring, security, and performance.",
    outcomes: [
      "Write pytest tests for functions and APIs",
      "Use fixtures and mocks",
      "Add logging and debug complex problems",
      "Review, refactor, and secure code",
    ],
    color: "#f87171",
  },
  {
    id: 10,
    slug: "advanced",
    title: "Advanced and Specialized Python",
    subtitle: "Go deeper and choose a direction",
    description:
      "Concurrency, threading, multiprocessing, asyncio, advanced typing, regex, NumPy/Pandas, visualisation, web scraping, automation, architecture, and design patterns.",
    outcomes: [
      "Choose between threads, processes, and asyncio",
      "Use regex and data tools for real datasets",
      "Apply design patterns and clean architecture",
      "Choose a specialization path",
    ],
    color: "#c084fc",
  },
  {
    id: 11,
    slug: "capstones",
    title: "Real-World Professional Projects",
    subtitle: "Build portfolio evidence",
    description:
      "Substantial projects that combine everything you have learned, with requirements, planning, architecture, milestones, testing, documentation, and evaluation.",
    outcomes: [
      "Plan and build complete applications",
      "Integrate databases, APIs, tests, and docs",
      "Publish professional repositories",
      "Present projects to employers",
    ],
    color: "#facc15",
  },
  {
    id: 12,
    slug: "career",
    title: "Career Preparation",
    subtitle: "Turn skills into offers",
    description:
      "Reading job descriptions, GitHub portfolio, resumes, technical interview practice, mock interviews, and a competency-based career-readiness report.",
    outcomes: [
      "Read job ads and identify skill gaps",
      "Build a portfolio and resume that show evidence",
      "Solve interview problems and explain code aloud",
      "Complete mock interviews and a readiness report",
    ],
    color: "#e879f9",
  },
];

export const LEVEL_MAP: Record<number, LevelMeta> = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
