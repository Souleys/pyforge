import type { Lesson } from "./types";

export const level7Lessons: Lesson[] = [
  // ------------------------------------------------------------------ l7-1
  {
    id: "l7-1",
    level: 7,
    order: 1,
    title: "SQL Fundamentals: Tables, SELECT and Changing Data",
    tagline: "Store rows, query them, and update them safely.",
    minutes: 24,
    xp: 65,
    concepts: ["sql", "select", "where", "order by", "primary key", "insert update delete"],
    prerequisites: ["l6-3"],
    objectives: [
      "Explain tables, rows, columns, and primary keys.",
      "Write SELECT queries with WHERE, ORDER BY, and LIMIT.",
      "Insert, update, and delete rows safely.",
      "Explain why WHERE matters for UPDATE and DELETE.",
    ],
    connectsFrom:
      "CSV and JSON files store data, but searching, filtering, and updating them gets slow and messy. A **database** stores data in tables and answers questions with SQL. SQLite is a complete database in a single file, and Python ships with support for it.",
    explain: [
      {
        heading: "Tables, rows, and keys",
        body:
          "A **relational database** stores data in **tables**. Each table has **columns** (fields with a type) and **rows** (records). For example, a `products` table has columns `id`, `name`, `price` and one row per product.\n\nA **primary key** is a column that uniquely identifies each row, usually an integer `id` that the database fills automatically (`INTEGER PRIMARY KEY`). No two rows share a primary key, and a row can be referenced by it from other tables (foreign keys, next lessons).\n\nSQL (Structured Query Language) is the language for asking questions and changing data. Keywords are not case-sensitive, but the convention is uppercase SQL keywords and lowercase table and column names.",
        analogy:
          "A database is a filing cabinet full of spreadsheets. A table is one spreadsheet with labelled columns. A row is one record. The primary key is the unique reference number on each folder so two folders can never be confused.",
        professional:
          "Nearly every application stores its data in a relational database: users, orders, payments, messages. SQL is one of the most durable skills in software.",
      },
      {
        heading: "Querying with SELECT, filtering and sorting",
        body:
          "The basic query:[br]`SELECT name, price FROM products WHERE price < 20 ORDER BY price ASC LIMIT 5;`[br]`SELECT` lists columns (`*` means all). `FROM` names the table. `WHERE` keeps only rows that match a condition (`=`, `!=`, `<`, `>`, `AND`, `OR`, `LIKE`, `IN`, `IS NULL`). `ORDER BY column ASC|DESC` sorts. `LIMIT n` returns only the first n rows. Aggregate functions summarize: `COUNT(*)`, `SUM(price)`, `AVG(price)`.\n\nString matching uses single quotes: `WHERE name = 'Ada'`. `LIKE` does wildcard matching: `WHERE name LIKE 'A%'` matches names starting with A.",
        analogy:
          "A SELECT query is a request at a library: give me the titles (SELECT) of all books (FROM) published after 2015 (WHERE), newest first (ORDER BY), and show me only the first five (LIMIT).",
        professional:
          "Reports, dashboards, search, and pagination are built from SELECT queries. Knowing WHERE, ORDER BY, and LIMIT well is the core of reading data.",
      },
      {
        heading: "INSERT, UPDATE, DELETE and the WHERE warning",
        body:
          "`INSERT INTO products (name, price) VALUES ('Notebook', 4.5);` adds a row. `UPDATE products SET price = 5.0 WHERE name = 'Notebook';` changes the matching rows. `DELETE FROM products WHERE name = 'Old';` removes them.\n\n**Always write the WHERE clause for UPDATE and DELETE first.** Without it, the statement affects every row in the table. Nothing asks for confirmation in SQL. Run the same WHERE in a `SELECT COUNT(*)` first to check how many rows you are about to change.",
        professional:
          "A missing WHERE in production has erased real customer data. Professionals check with SELECT first, wrap changes in transactions, and require WHERE clauses in code review.",
      },
    ],
    examples: [
      {
        title: "Reading and changing rows",
        goal: "See the main SQL statements in action.",
        language: "sql",
        code: `-- Read: products cheaper than 20, cheapest first
SELECT name, price FROM products
WHERE price < 20
ORDER BY price ASC
LIMIT 5;

-- Create a row
INSERT INTO products (name, price) VALUES ('Notebook', 4.5);

-- Change one row
UPDATE products SET price = 5.0 WHERE name = 'Notebook';

-- Remove one row
DELETE FROM products WHERE name = 'Old product';

-- Count rows
SELECT COUNT(*) AS total_products FROM products;`,
        walkthrough: [
          { lines: "2-5", note: "SELECT chooses columns, WHERE filters rows, ORDER BY sorts ascending, LIMIT caps the result at 5 rows." },
          { lines: "8", note: "INSERT adds a new row. Columns are listed, then the values in the same order." },
          { lines: "11", note: "UPDATE changes the price of the matching row only because WHERE identifies it." },
          { lines: "14", note: "DELETE removes only rows that match the WHERE condition." },
          { lines: "17", note: "COUNT(*) counts rows; `AS total_products` names the result column." },
        ],
        output: `name       | price
-----------+------
Pen        |  2.50
Paper      |  3.00
Notebook   |  5.00

total_products
--------------
2`,
        mistakes: [
          "Forgetting the WHERE clause in UPDATE or DELETE: every row is affected.",
          "Using double quotes for text values: SQL strings use single quotes. Double quotes are for identifiers.",
          "Writing `SELECT *` in application code. List the columns you need so changes to the table do not break your code unexpectedly.",
        ],
        improve: "Use `SELECT COUNT(*) FROM products WHERE ...` before an UPDATE or DELETE to preview how many rows match.",
        tryIt: "Write a query that returns the names of products with price 10 or more, most expensive first.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Python's `sqlite3` lets you run SQL from Python. Write `get_expensive_products(conn, min_price)` that executes a query on the `products(id, name, price)` table and returns a list of product names with price greater than or equal to `min_price`, most expensive first. Use a parameter (`?`) for `min_price`, not string formatting.",
      requirements: [
        "Write a `SELECT name FROM products WHERE price >= ? ORDER BY price DESC` query.",
        "Pass `min_price` as a parameter in a tuple.",
        "Return a list of name strings using `.fetchall()` and a list comprehension.",
      ],
      starter: `def get_expensive_products(conn, min_price):
    rows = conn.execute(
        # SQL query here
        , (min_price,)
    ).fetchall()
    return [row[0] for row in rows]`,
      solution: `def get_expensive_products(conn, min_price):
    rows = conn.execute(
        "SELECT name FROM products WHERE price >= ? ORDER BY price DESC",
        (min_price,),
    ).fetchall()
    return [row[0] for row in rows]`,
      hints: [
        "The query goes inside `conn.execute(\"...\", (min_price,))`.",
        "`WHERE price >= ?` filters; `ORDER BY price DESC` puts the most expensive first.",
        "Replace the comment with the SQL string. The rest of the starter already extracts the names.",
      ],
      tests: [
        { name: "Filters and sorts", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)')\nconn.executemany('INSERT INTO products (name, price) VALUES (?, ?)', [('Pen', 2.5), ('Laptop', 900.0), ('Book', 20.0), ('Mouse', 25.0)])\nassert get_expensive_products(conn, 20) == ['Laptop', 'Mouse', 'Book'], 'expected Laptop, Mouse, Book in that order'" },
        { name: "No matches", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)')\nconn.execute('INSERT INTO products (name, price) VALUES (?, ?)', ('Pen', 2.5))\nassert get_expensive_products(conn, 100) == [], 'no matching products should give an empty list'" },
        { name: "Hidden check: boundary is inclusive", hidden: true, code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)')\nconn.executemany('INSERT INTO products (name, price) VALUES (?, ?)', [('A', 10.0), ('B', 9.99)])\nassert get_expensive_products(conn, 10) == ['A'], 'price equal to min_price should be included'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Write `update_price(conn, name, new_price)` that updates the price of the product with the given name and returns the number of rows changed. Commit the change. Use parameters, not f-strings.",
      requirements: [
        "Execute `UPDATE products SET price = ? WHERE name = ?` with `(new_price, name)`.",
        "Commit with `conn.commit()`.",
        "Return `cursor.rowcount`.",
      ],
      starter: `def update_price(conn, name, new_price):
    pass`,
      solution: `def update_price(conn, name, new_price):
    cursor = conn.execute(
        "UPDATE products SET price = ? WHERE name = ?",
        (new_price, name),
    )
    conn.commit()
    return cursor.rowcount`,
      hints: [
        "`cursor = conn.execute(\"UPDATE products SET price = ? WHERE name = ?\", (new_price, name))`.",
        "Call `conn.commit()` so the change is saved.",
        "`return cursor.rowcount` gives the number of rows that changed.",
      ],
      tests: [
        { name: "Updates an existing product", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)')\nconn.executemany('INSERT INTO products (name, price) VALUES (?, ?)', [('Pen', 2.5), ('Book', 20.0)])\nchanged = update_price(conn, 'Pen', 3.0)\nassert changed == 1, 'one row should change'\nassert conn.execute('SELECT price FROM products WHERE name = ?', ('Pen',)).fetchone()[0] == 3.0, 'price should be committed'" },
        { name: "Unknown product changes nothing", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)')\nconn.execute('INSERT INTO products (name, price) VALUES (?, ?)', ('Pen', 2.5))\nassert update_price(conn, 'Missing', 9.0) == 0, 'no rows should change for an unknown name'\nassert conn.execute('SELECT price FROM products').fetchone()[0] == 2.5, 'other rows must stay unchanged'" },
        { name: "Hidden check: SQL injection attempt is harmless", hidden: true, code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)')\nconn.execute('INSERT INTO products (name, price) VALUES (?, ?)', ('Pen', 2.5))\nchanged = update_price(conn, \"Pen' OR '1'='1\", 0.01)\nassert changed == 0, 'the malicious name should match no rows'\nassert conn.execute('SELECT price FROM products').fetchone()[0] == 2.5, 'parameters must prevent SQL injection'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "Which clause filters rows in a SELECT query?",
        options: ["ORDER BY", "WHERE", "LIMIT", "FROM"],
        answer: 1,
        explain: "WHERE keeps only rows that satisfy a condition. ORDER BY sorts and LIMIT caps the number of rows.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "What does a primary key do?",
        options: ["Encrypts the table", "Uniquely identifies each row", "Sorts the table automatically", "Stores the table's password"],
        answer: 1,
        explain: "A primary key is a column (often an auto-incrementing id) whose value is unique for every row and never null.",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What happens if you run `DELETE FROM orders;` with no WHERE clause?",
        options: ["Only the first row is deleted", "Nothing happens until you commit", "Every row in orders is deleted", "The table itself is removed"],
        answer: 2,
        explain: "Without WHERE, DELETE affects all rows. The table remains, but it becomes empty. Preview with SELECT COUNT(*) first.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which keyword adds a new row to a table? (One word.)",
        accepted: ["insert", "insert into"],
        explain: "`INSERT INTO table (columns) VALUES (values);` creates a new row.",
      },
    ],
    remediation: {
      signs: ["Forgot WHERE", "Quoted text with double quotes", "Confused table and database"],
      analogy:
        "A table is a sheet in a spreadsheet: columns are labelled headers and rows are records. SELECT is using filters in the spreadsheet toolbar. UPDATE and DELETE are find-and-replace across rows — and without a filter, they hit the whole sheet.",
      steps: [
        "Write a SELECT * on the table to see the data and column names.",
        "Write the WHERE condition in a SELECT first and check which rows match.",
        "Use the same condition in UPDATE or DELETE.",
      ],
      explainAgain:
        "Tables hold rows in columns; a primary key uniquely identifies each row. `SELECT columns FROM table WHERE condition ORDER BY column LIMIT n` reads data. `INSERT`, `UPDATE`, and `DELETE` change it, and UPDATE/DELETE always need WHERE.",
      easier: {
        kind: "tests",
        prompt: "Using the `products(id, name, price)` table, write `all_names(conn)` that returns the names of all products sorted alphabetically.",
        requirements: ["Execute `SELECT name FROM products ORDER BY name ASC`.", "Return a list of strings."],
        starter: `def all_names(conn):\n    rows = conn.execute("SELECT name FROM products ORDER BY name ASC").fetchall()\n    return [row[0] for row in rows]`,
        solution: `def all_names(conn):\n    rows = conn.execute("SELECT name FROM products ORDER BY name ASC").fetchall()\n    return [row[0] for row in rows]`,
        hints: ["The starter already works. Run it, then change the query to sort descending."],
        tests: [
          { name: "Returns sorted names", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL)')\nconn.executemany('INSERT INTO products (name, price) VALUES (?, ?)', [('Pen', 2.0), ('Book', 20.0), ('Hat', 12.0)])\nassert all_names(conn) == ['Book', 'Hat', 'Pen'], 'names should be sorted alphabetically'" },
        ],
      },
    },
    recap: [
      "Tables hold rows and columns; primary keys uniquely identify rows.",
      "`SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT ...` reads data; COUNT/SUM/AVG summarize it.",
      "`INSERT`, `UPDATE`, and `DELETE` change data; UPDATE and DELETE always need a WHERE clause.",
      "Preview changes with a SELECT before running UPDATE or DELETE.",
    ],
    nextUp:
      "You can write SQL. Next you will connect it to Python, run queries safely with parameters, and build real create-read-update-delete operations.",
    jobContext:
      "SQL appears in backend roles, data analysis, QA database checks, and technical interviews. Every production bug involving data usually starts with reading or changing rows.",
  },

  // ------------------------------------------------------------------ l7-2
  {
    id: "l7-2",
    level: 7,
    order: 2,
    title: "SQLite from Python: CRUD, Parameters and Context Managers",
    tagline: "Build persistent storage into your Python applications.",
    minutes: 22,
    xp: 65,
    concepts: ["sqlite3", "crud", "parameterised queries", "sql injection", "commit"],
    prerequisites: ["l7-1"],
    objectives: [
      "Connect to a SQLite database from Python and run statements.",
      "Implement create, read, update, and delete operations.",
      "Use `?` placeholders to prevent SQL injection.",
      "Use context managers for connections and transactions.",
    ],
    connectsFrom:
      "You can write SQL by hand. Python's standard library `sqlite3` module connects your programs to a SQLite database file, so your applications can remember data between runs.",
    explain: [
      {
        heading: "Connecting and running statements",
        body:
          "`import sqlite3` then `conn = sqlite3.connect(\"app.db\")` opens the database file (it is created if missing). `conn.execute(sql, params)` runs one statement and returns a **cursor**. Use `cursor.fetchone()` for one row, `cursor.fetchall()` for all rows, `cursor.lastrowid` for the id of the last inserted row, and `cursor.rowcount` for how many rows changed.\n\nChanges must be saved with `conn.commit()`; if you forget, they are lost when the connection closes. `conn.close()` releases the file. Set `conn.row_factory = sqlite3.Row` to access columns by name (`row[\"name\"]`) instead of index.\n\nFor `:memory:` the database lives only in RAM — perfect for tests and learning.",
        professional:
          "SQLite powers mobile apps, desktop tools, browsers, and small web services. The same connection pattern applies to PostgreSQL and MySQL drivers.",
      },
      {
        heading: "Parameters stop SQL injection",
        body:
          "Never build SQL by gluing strings: `f\"SELECT * FROM users WHERE name = '{name}'\"` lets a malicious value like `' OR '1'='1` change your query. An attacker can read or destroy data — this is **SQL injection**, one of the most common web vulnerabilities.\n\nUse **parameterised queries** instead: `conn.execute(\"SELECT * FROM users WHERE name = ?\", (name,))`. The database treats the parameter as data, never as SQL code. Use `?` for SQLite, `%s` for PostgreSQL. One value needs a comma in the tuple: `(name,)`.\n\nA connection or cursor can be used as a context manager: `with conn:` commits on success and rolls back on an exception. Close the connection with `conn.close()` or `contextlib.closing`.",
        analogy:
          "String-built SQL is like letting a stranger write lines in your official form. Parameterised queries are a form with boxes: whatever the stranger writes stays inside the box and is never read as an instruction.",
        professional:
          "Parameterised queries are a strict rule in every professional code review and security audit, along with hashing passwords and limiting database permissions.",
      },
    ],
    examples: [
      {
        title: "Full CRUD in one script",
        goal: "Create a table, insert, read, update, and delete with parameters.",
        code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE notes (id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)")

cursor = conn.execute("INSERT INTO notes (title) VALUES (?)", ("Learn SQL",))
new_id = cursor.lastrowid
conn.execute("INSERT INTO notes (title, done) VALUES (?, ?)", ("Practise joins", 1))
conn.commit()

rows = conn.execute("SELECT id, title FROM notes WHERE done = ? ORDER BY id", (0,)).fetchall()
print(rows)

conn.execute("UPDATE notes SET done = 1 WHERE id = ?", (new_id,))
conn.execute("DELETE FROM notes WHERE title = ?", ("Practise joins",))
conn.commit()

print(conn.execute("SELECT COUNT(*) FROM notes").fetchone()[0])
print(conn.execute("SELECT title FROM notes").fetchall())
conn.close()`,
        walkthrough: [
          { lines: "3", note: "`sqlite3.connect(\":memory:\")` creates a temporary database in RAM for this run." },
          { lines: "4", note: "Create the notes table. `id` is auto-filled; `done` defaults to 0." },
          { lines: "6-7", note: "Insert with a parameter. `cursor.lastrowid` returns the new row's id." },
          { lines: "8-9", note: "A second insert with two parameters, then `commit()` saves both." },
          { lines: "11-12", note: "Read only undone notes. `fetchall()` returns a list of tuples: `[(1, 'Learn SQL')]`." },
          { lines: "14-17", note: "Update by id, delete by title, then commit again." },
          { lines: "19-21", note: "`fetchone()[0]` reads the single count value; the final select shows one remaining note." },
        ],
        output: `[(1, 'Learn SQL')]
1
[('Learn SQL',)]`,
        mistakes: [
          "Forgetting `conn.commit()`: inserts and updates disappear when the program ends.",
          "Passing parameters as a plain string instead of a tuple: `(\"Learn SQL\")` is just a string in parentheses; write `(\"Learn SQL\",)`.",
          "Building SQL with f-strings and user input: SQL injection risk.",
        ],
        improve: "Wrap a group of changes in `with conn:` so they commit together or roll back on error. Use `sqlite3.Row` as `row_factory` for readable column access.",
        tryIt: "Set `conn.row_factory = sqlite3.Row` right after connecting and print `row[\"title\"]` instead of `row[0]`.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "The table `tasks(id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)` already exists in `conn`. Write `add_task(conn, title)` that inserts a new task with `done = 0`, commits, and returns the new task's id.",
      requirements: ["Use a parameterised INSERT.", "Return `cursor.lastrowid`.", "Commit the change."],
      starter: `def add_task(conn, title):
    pass`,
      solution: `def add_task(conn, title):
    cursor = conn.execute("INSERT INTO tasks (title, done) VALUES (?, 0)", (title,))
    conn.commit()
    return cursor.lastrowid`,
      hints: [
        "`cursor = conn.execute(\"INSERT INTO tasks (title, done) VALUES (?, 0)\", (title,))`.",
        "Commit, then return `cursor.lastrowid`.",
      ],
      tests: [
        { name: "Inserts and returns id", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)')\nnew_id = add_task(conn, 'Write tests')\nassert new_id == 1, 'the first inserted task should have id 1'\nrow = conn.execute('SELECT title, done FROM tasks WHERE id = ?', (new_id,)).fetchone()\nassert row == ('Write tests', 0), 'the task should be stored with done = 0'" },
        { name: "Ids increase and commit persists", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)')\nfirst = add_task(conn, 'One')\nsecond = add_task(conn, 'Two')\nassert first == 1 and second == 2, 'ids should auto-increment'\nassert conn.execute('SELECT COUNT(*) FROM tasks').fetchone()[0] == 2, 'both tasks should be saved'" },
        { name: "Hidden check: quotes in title are safe", hidden: true, code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)')\nweird = \"Fix O'Brien's bug\"\nnew_id = add_task(conn, weird)\nassert conn.execute('SELECT title FROM tasks WHERE id = ?', (new_id,)).fetchone()[0] == weird, 'parameter queries must handle apostrophes'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "The table `tasks(id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)` exists in `conn`. Write `search_tasks(conn, keyword)` that returns the titles of tasks whose title contains `keyword` (case-insensitive for ASCII), sorted alphabetically. Use a parameterised `LIKE` query.",
      requirements: [
        "Use `WHERE title LIKE ?` with a parameter built as `f\"%{keyword}%\"`.",
        "`LIKE` is case-insensitive for ASCII letters in SQLite by default.",
        "Return a list of title strings sorted with `ORDER BY title ASC`.",
      ],
      starter: `def search_tasks(conn, keyword):
    pass`,
      solution: `def search_tasks(conn, keyword):
    pattern = f"%{keyword}%"
    rows = conn.execute(
        "SELECT title FROM tasks WHERE title LIKE ? ORDER BY title ASC",
        (pattern,),
    ).fetchall()
    return [row[0] for row in rows]`,
      hints: [
        "Build the pattern separately: `pattern = f\"%{keyword}%\"` and pass it as the parameter.",
        "`conn.execute(\"SELECT title FROM tasks WHERE title LIKE ? ORDER BY title ASC\", (pattern,)).fetchall()`.",
        "Return `[row[0] for row in rows]`.",
      ],
      tests: [
        { name: "Finds matching titles sorted", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)')\nconn.executemany('INSERT INTO tasks (title) VALUES (?)', [('Write tests',), ('Write docs',), ('Fix bug',)])\nassert search_tasks(conn, 'write') == ['Write docs', 'Write tests'], 'should match case-insensitively and sort alphabetically'" },
        { name: "No matches returns empty list", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)')\nconn.execute('INSERT INTO tasks (title) VALUES (?)', ('Write tests',))\nassert search_tasks(conn, 'deploy') == [], 'unmatched keywords should return an empty list'" },
        { name: "Hidden check: injection attempt is data only", hidden: true, code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, done INTEGER DEFAULT 0)')\nconn.executemany('INSERT INTO tasks (title) VALUES (?)', [('One',), ('Two',)])\nresult = search_tasks(conn, \"%' OR '1'='1\")\nassert conn.execute('SELECT COUNT(*) FROM tasks').fetchone()[0] == 2, 'table must still contain both tasks'\nassert 'One' not in result and 'Two' not in result, 'the malicious keyword should match nothing'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What does `cursor.lastrowid` contain after an INSERT?",
        options: ["The number of rows in the table", "The primary key value of the row just inserted", "The last SQL query you wrote", "The column names"],
        answer: 1,
        explain: "`lastrowid` holds the auto-generated primary key of the inserted row. Use it to link related records.",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "Why use `?` placeholders instead of f-strings in SQL?",
        options: ["They are shorter to type", "They make queries run faster on all databases", "They prevent SQL injection by separating data from code", "They are required by Python's syntax"],
        answer: 2,
        explain: "The database parses the query first and treats parameters as data only. An attacker cannot inject extra SQL statements.",
      },
      {
        id: "q3",
        type: "bug",
        prompt: "This function inserts a task but the task disappears when the program ends. Why?",
        code: `def add_task(conn, title):
    conn.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
    return True`,
        options: [
          "The parameter tuple needs a comma",
          "The change was never committed with conn.commit()",
          "INSERT cannot be called inside a function",
          "The table must be recreated after every insert",
        ],
        answer: 1,
        explain: "SQLite needs `conn.commit()` to save changes to the database file. Without it the transaction is rolled back when the connection closes.",
      },
      {
        id: "q4",
        type: "short",
        prompt: "Which SQLite connection method permanently saves pending changes? (Method name only.)",
        accepted: ["commit", "commit()", ".commit", ".commit()"],
        explain: "`conn.commit()` ends the current transaction and saves all pending changes.",
      },
    ],
    remediation: {
      signs: ["Forgot commit", "Built SQL with f-strings", "Params not in a tuple", "Index versus column confusion"],
      analogy:
        "The connection is a phone line to the database. `execute` speaks a sentence. Parameters are blanks you fill in after the sentence is fixed. `commit` presses Save on the call, and `close` hangs up.",
      steps: [
        "Connect to `:memory:` and create a one-column table.",
        "Insert one row with a `?` parameter, commit, and select it back.",
        "Add `row_factory = sqlite3.Row` and read the value by column name.",
      ],
      explainAgain:
        "`sqlite3.connect` opens a database. `conn.execute(sql, params)` runs a statement safely with `?` placeholders. `fetchone`/`fetchall` read results, `lastrowid` gives new ids, `rowcount` counts changes, and `commit()` saves them. Closing releases the connection.",
      easier: {
        kind: "tests",
        prompt: "Write `count_tasks(conn)` that returns the number of rows in the `tasks` table.",
        requirements: ["Query `SELECT COUNT(*) FROM tasks`.", "Return the number as an int."],
        starter: `def count_tasks(conn):\n    pass`,
        solution: `def count_tasks(conn):\n    return conn.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]`,
        hints: ["`fetchone()[0]` gives the count value."],
        tests: [
          { name: "Counts rows", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)')\nconn.executemany('INSERT INTO tasks (title) VALUES (?)', [('a',), ('b',)])\nassert count_tasks(conn) == 2, 'expected 2 tasks'" },
        ],
      },
    },
    recap: [
      "`sqlite3.connect` opens a database; `:memory:` is a temporary in-memory database.",
      "`conn.execute(sql, params)` runs statements; `?` placeholders prevent SQL injection.",
      "`fetchone`/`fetchall` read rows; `lastrowid` gives new ids; `rowcount` counts changes.",
      "`conn.commit()` saves; `with conn:` commits or rolls back automatically.",
    ],
    nextUp:
      "Single tables are rarely enough: customers place orders, students take courses. Next you will design relationships, join tables, use transactions, and apply database security.",
    jobContext:
      "Every CRUD feature in a backend — users, tasks, posts, invoices — follows this exact pattern. Parameterised queries and commits are the basics of safe data handling.",
  },

  // ------------------------------------------------------------------ l7-3
  {
    id: "l7-3",
    level: 7,
    order: 3,
    title: "Relationships, JOINs, Transactions and Database Security",
    tagline: "Design connected tables and keep data consistent and safe.",
    minutes: 24,
    xp: 70,
    concepts: ["joins", "foreign keys", "database design", "transactions", "security"],
    prerequisites: ["l7-2"],
    objectives: [
      "Explain primary and foreign keys and one-to-many relationships.",
      "Write INNER JOIN and LEFT JOIN queries with GROUP BY.",
      "Use transactions to make multi-step changes atomic.",
      "Apply basic database security: parameterised queries, hashed passwords, least privilege.",
    ],
    connectsFrom:
      "You can build one table and run CRUD on it. Real data has relationships: one customer has many orders. Keys link tables, JOIN brings them together, and transactions keep changes consistent.",
    explain: [
      {
        heading: "Relationships, foreign keys, and JOIN",
        body:
          "Instead of repeating customer details in every order, store customers once and orders with a `customer_id` column. That column is a **foreign key**: it references the primary key of another table. This one-to-many relationship is the heart of relational design, and it avoids duplicated, inconsistent data.\n\nA **JOIN** combines rows from two tables using a matching column:[br]`SELECT c.name, o.total FROM customers c JOIN orders o ON o.customer_id = c.id;`[br]`JOIN` (inner join) returns only matching rows. `LEFT JOIN` keeps every row from the left table and fills NULL where there is no match — useful for \"list all customers, even those with no orders\". Add `GROUP BY c.id` with `COUNT(o.id)` or `SUM(o.total)` to summarize per customer. Use `COALESCE(SUM(...), 0)` to replace NULL with 0.",
        analogy:
          "Tables are separate contact lists: one for people, one for phone calls. The foreign key is the person's id written next to each call. A JOIN reads the call list, looks up the person by id, and produces one combined list.",
        professional:
          "Joins power reports, dashboards, and nearly every query behind a web application. Understanding one-to-many and many-to-many relationships is essential for backend and data interviews.",
      },
      {
        heading: "Transactions and security",
        body:
          "A **transaction** groups several statements into one all-or-nothing unit. If you transfer money between two accounts, both the withdrawal and the deposit must happen, or neither. In `sqlite3`, use `with conn:` around the statements: it commits if the block finishes and rolls back if an exception occurs. This property is called **atomicity**.\n\nSecurity fundamentals: use parameterised queries everywhere; never store passwords in plain text — store a slow salted hash (bcrypt or argon2); grant the application only the database permissions it needs (no admin account for the app); keep credentials in environment variables; back up the database and test restores. Treat every value from a user as untrusted.",
        analogy:
          "A transaction is a bank transfer form: the clerk moves the money out and into the other account before marking the form complete. If anything goes wrong, the form is torn up and nothing changes. Security is locking the vault: no passwords written on the counter, and the cashier only gets the keys they need.",
        professional:
          "Money, inventory, and bookings require transactions; partial updates cause double bookings and lost money. Database mistakes are among the costliest security incidents, so reviews check queries and password storage carefully.",
      },
    ],
    examples: [
      {
        title: "Joining customers and orders",
        goal: "Summarize related rows with JOIN and GROUP BY.",
        language: "sql",
        code: `SELECT c.name,
       COUNT(o.id) AS order_count,
       COALESCE(SUM(o.total), 0) AS spent
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY spent DESC;`,
        walkthrough: [
          { lines: "1-3", note: "Select the customer name, count their orders, and total their spending. `COALESCE(..., 0)` turns NULL into 0 for customers with no orders." },
          { lines: "4-5", note: "`LEFT JOIN` keeps every customer; `ON` matches each order to its customer by foreign key. Customers without orders get NULL order columns." },
          { lines: "6", note: "`GROUP BY` collapses rows per customer so COUNT and SUM apply per customer." },
          { lines: "7", note: "Sort by amount spent, highest first." },
        ],
        output: `name  | order_count | spent
------+-------------+------
Ada   |           2 | 120.0
Grace |           1 |  50.0
Linus |           0 |   0`,
        mistakes: [
          "Using `JOIN` instead of `LEFT JOIN` when you must include customers with zero orders — the inner join would hide them.",
          "Forgetting `GROUP BY` when mixing aggregates with normal columns.",
          "Joining on the wrong columns, for example `o.id = c.id`, which produces nonsense matches.",
        ],
        improve: "Always name tables with short aliases (`c`, `o`) in joins and prefix columns so the query stays readable as tables grow.",
        tryIt: "Change `LEFT JOIN` to `JOIN` and predict which customer disappears.",
      },
    ],
    guided: {
      kind: "tests",
      prompt:
        "Tables: `customers(id, name)`, `orders(id, customer_id, total)`. Write `customer_totals(conn)` that returns a list of `(name, total)` tuples for every customer, where `total` is the sum of their order totals (0 when they have no orders). Sort by customer name A–Z. Use a LEFT JOIN with GROUP BY.",
      requirements: [
        "Use `LEFT JOIN orders o ON o.customer_id = c.id`.",
        "`COALESCE(SUM(o.total), 0)` for the total.",
        "`GROUP BY c.id, c.name ORDER BY c.name ASC`.",
      ],
      starter: `def customer_totals(conn):
    rows = conn.execute(
        """
        SELECT c.name, COALESCE(SUM(o.total), 0)
        FROM customers c
        LEFT JOIN orders o ON ...
        GROUP BY ...
        ORDER BY ...
        """
    ).fetchall()
    return [(name, total) for name, total in rows]`,
      solution: `def customer_totals(conn):
    rows = conn.execute(
        """
        SELECT c.name, COALESCE(SUM(o.total), 0)
        FROM customers c
        LEFT JOIN orders o ON o.customer_id = c.id
        GROUP BY c.id, c.name
        ORDER BY c.name ASC
        """
    ).fetchall()
    return [(name, total) for name, total in rows]`,
      hints: [
        "The join condition is `ON o.customer_id = c.id`.",
        "Group by `c.id, c.name` and order by `c.name ASC`.",
        "Replace the three `...` placeholders in the query.",
      ],
      tests: [
        { name: "Includes customers without orders", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT)')\nconn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL)')\nconn.executemany('INSERT INTO customers (name) VALUES (?)', [('Ada',), ('Grace',), ('Linus',)])\nconn.executemany('INSERT INTO orders (customer_id, total) VALUES (?, ?)', [(1, 50.0), (1, 70.0), (2, 30.0)])\nassert customer_totals(conn) == [('Ada', 120.0), ('Grace', 30.0), ('Linus', 0)], 'expected totals for all three customers, sorted by name'" },
        { name: "Empty orders table", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT)')\nconn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL)')\nconn.execute('INSERT INTO customers (name) VALUES (?)', ('Ada',))\nassert customer_totals(conn) == [('Ada', 0)], 'customer with no orders should have total 0'" },
        { name: "Hidden check: decimal totals", hidden: true, code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT)')\nconn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL)')\nconn.execute('INSERT INTO customers (name) VALUES (?)', ('Ada',))\nconn.executemany('INSERT INTO orders (customer_id, total) VALUES (?, ?)', [(1, 9.5), (1, 0.5)])\nassert customer_totals(conn) == [('Ada', 10.0)], 'decimal totals should sum correctly'" },
      ],
    },
    independent: {
      kind: "tests",
      prompt:
        "Table `accounts(id INTEGER PRIMARY KEY, balance REAL)`. Write `transfer(conn, from_id, to_id, amount)` that moves money between accounts atomically:[br]- If `amount <= 0`, `from_id == to_id`, the source account does not exist, or its balance is less than `amount`, raise `ValueError` and change nothing.[br]- Otherwise subtract from the source, add to the destination, commit, and return True.[br]Use a transaction so a failure at any step rolls back.",
      requirements: ["Use `with conn:` around the changes so they commit or roll back together.", "Check the balance inside the transaction before updating.", "Raise ValueError with a clear message on invalid transfers."],
      starter: `def transfer(conn, from_id, to_id, amount):
    pass`,
      solution: `def transfer(conn, from_id, to_id, amount):
    if amount <= 0 or from_id == to_id:
        raise ValueError("invalid transfer")
    with conn:
        source = conn.execute("SELECT balance FROM accounts WHERE id = ?", (from_id,)).fetchone()
        target = conn.execute("SELECT id FROM accounts WHERE id = ?", (to_id,)).fetchone()
        if source is None or source[0] < amount:
            raise ValueError("insufficient funds")
        if target is None:
            raise ValueError("destination account not found")
        conn.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, from_id))
        conn.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, to_id))
    return True`,
      hints: [
        "Validate `amount <= 0 or from_id == to_id` first and raise ValueError.",
        "Inside `with conn:`, read the source balance and check that both accounts exist before updating.",
        "Then run two UPDATE statements with parameters. The `with conn:` block commits on success and rolls back on an exception.",
      ],
      tests: [
        { name: "Moves money between accounts", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL)')\nconn.executemany('INSERT INTO accounts (id, balance) VALUES (?, ?)', [(1, 100.0), (2, 20.0)])\nconn.commit()\nassert transfer(conn, 1, 2, 30.0) is True, 'valid transfer should return True'\nassert conn.execute('SELECT balance FROM accounts WHERE id = 1').fetchone()[0] == 70.0, 'source balance should decrease'\nassert conn.execute('SELECT balance FROM accounts WHERE id = 2').fetchone()[0] == 50.0, 'destination balance should increase'" },
        { name: "Overdraft leaves everything unchanged", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL)')\nconn.executemany('INSERT INTO accounts (id, balance) VALUES (?, ?)', [(1, 50.0), (2, 10.0)])\nconn.commit()\ntry:\n    transfer(conn, 1, 2, 80.0)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('overdraft should raise ValueError')\nassert conn.execute('SELECT balance FROM accounts WHERE id = 1').fetchone()[0] == 50.0, 'source must be unchanged'\nassert conn.execute('SELECT balance FROM accounts WHERE id = 2').fetchone()[0] == 10.0, 'destination must be unchanged'" },
        { name: "Rejects invalid amounts and destinations", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL)')\nconn.execute('INSERT INTO accounts (id, balance) VALUES (?, ?)', (1, 50.0))\nconn.commit()\nfor args in [(1, 1, 10.0), (1, 2, 0.0), (1, 2, -5.0), (99, 1, 1.0)]:\n    try:\n        transfer(conn, *args)\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('invalid transfer should raise ValueError: ' + str(args))\nassert conn.execute('SELECT balance FROM accounts WHERE id = 1').fetchone()[0] == 50.0, 'balance must not change on failed transfers'" },
        { name: "Hidden check: missing destination rolls back", hidden: true, code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance REAL)')\nconn.execute('INSERT INTO accounts (id, balance) VALUES (?, ?)', (1, 50.0))\nconn.commit()\ntry:\n    transfer(conn, 1, 2, 20.0)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError('transfer to a missing account should raise ValueError')\nassert conn.execute('SELECT balance FROM accounts WHERE id = 1').fetchone()[0] == 50.0, 'source balance must be unchanged after rollback'" },
      ],
    },
    quiz: [
      {
        id: "q1",
        type: "mcq",
        prompt: "What does a foreign key do?",
        options: ["Encrypts the primary key", "References the primary key of another table to create a relationship", "Makes a column unique in its own table", "Deletes related rows automatically"],
        answer: 1,
        explain: "A foreign key holds the primary key value of a row in another table, linking the two records (for example orders.customer_id → customers.id).",
      },
      {
        id: "q2",
        type: "mcq",
        prompt: "You need every customer, including those with no orders. Which join do you use?",
        options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "No join can do this"],
        answer: 1,
        explain: "LEFT JOIN keeps all rows from the left table (customers) and fills NULL for missing matches on the right (orders).",
      },
      {
        id: "q3",
        type: "mcq",
        prompt: "What does a transaction guarantee?",
        options: ["Queries run faster", "Either all statements take effect, or none do", "Passwords are encrypted", "Tables are joined automatically"],
        answer: 1,
        explain: "Atomicity: a transaction commits all changes together, or rolls them all back if an error occurs.",
      },
      {
        id: "q4",
        type: "mcq",
        prompt: "How should an application store user passwords?",
        options: ["Plain text in the users table", "Encrypted with a fixed key stored in the code", "As a salted hash from a slow algorithm such as bcrypt or argon2", "In a CSV file"],
        answer: 2,
        explain: "Passwords must be hashed with a slow, salted algorithm (bcrypt, argon2, scrypt). Never store plain text or reversible encryption.",
      },
    ],
    remediation: {
      signs: ["INNER vs LEFT confusion", "Forgot GROUP BY", "No rollback on failure"],
      analogy:
        "A LEFT JOIN starts with the full list of customers and tries to attach orders to each. Customers without orders stay on the list with an empty space. A transaction is an undo button: if any step fails, every earlier change in the same block is undone.",
      steps: [
        "Draw two tables side by side with one shared id column.",
        "Write a SELECT of the shared columns with `LEFT JOIN ... ON ...` and look at the NULL rows.",
        "Add GROUP BY and COUNT/SUM only after the join is correct.",
      ],
      explainAgain:
        "Foreign keys link tables. JOIN combines matching rows; LEFT JOIN keeps all left rows. GROUP BY with COUNT/SUM/AVG summarizes per group. Transactions make several statements atomic with commit or rollback. Security means parameterised queries, hashed passwords, least privilege, and secrets outside the code.",
      easier: {
        kind: "tests",
        prompt: "Tables `customers(id, name)` and `orders(id, customer_id, total)`. Write `order_count(conn, customer_id)` returning the number of orders for that customer using `SELECT COUNT(*) FROM orders WHERE customer_id = ?`.",
        requirements: ["Use a parameter.", "Return an int."],
        starter: `def order_count(conn, customer_id):\n    pass`,
        solution: `def order_count(conn, customer_id):\n    return conn.execute("SELECT COUNT(*) FROM orders WHERE customer_id = ?", (customer_id,)).fetchone()[0]`,
        hints: ["`fetchone()[0]` gives the COUNT value."],
        tests: [
          { name: "Counts only that customer's orders", code: "import sqlite3\nconn = sqlite3.connect(':memory:')\nconn.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL)')\nconn.executemany('INSERT INTO orders (customer_id, total) VALUES (?, ?)', [(1, 10.0), (1, 20.0), (2, 5.0)])\nassert order_count(conn, 1) == 2, 'customer 1 has two orders'\nassert order_count(conn, 3) == 0, 'unknown customer has zero orders'" },
        ],
      },
    },
    recap: [
      "Foreign keys link tables in one-to-many relationships.",
      "JOIN combines matching rows; LEFT JOIN keeps all left rows; GROUP BY summarizes per group.",
      "Transactions make multi-step changes atomic: commit together or roll back together.",
      "Use parameterised queries, salted password hashes, least privilege, and environment variables for secrets.",
    ],
    nextUp:
      "You can store and query persistent data safely. Next, in Level 8, you will connect your programs to the wider internet: HTTP, JSON APIs, REST, and web backends.",
    jobContext:
      "Joins, transactions, and injection prevention are core backend interview topics and daily work. A financial or booking feature without transactions is a serious red flag in code review.",
  },
];
