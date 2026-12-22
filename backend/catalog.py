"""Reviewed classroom question bank and transparent role rubrics."""

SKILLS = {
    "python": "Python",
    "sql": "SQL",
    "git": "Git",
    "problem_solving": "Problem solving",
    "javascript": "JavaScript",
    "react": "React",
    "statistics": "Statistics",
    "html_css": "HTML & CSS",
    "backend": "Backend development",
    "database": "Database concepts",
    "deployment": "Deployment & operations",
    "system_design": "System design",
    "networking": "Networking",
    "cloud": "Cloud computing",
    "data_science": "Data science & AI",
    "mobile": "Mobile development",
    "cybersecurity": "Cybersecurity",
    "automation": "Automation & testing",
}

ROLES = {
    # Retained as an internal compatibility ID for existing accounts; new profiles use backend-developer.
    "python-developer": {"name": "Backend Developer", "skills": {"python": 75, "sql": 70, "git": 60, "problem_solving": 70}},
    "data-analyst": {"name": "Data Analyst", "skills": {"python": 70, "sql": 80, "statistics": 75, "problem_solving": 70}},
    "frontend-developer": {"name": "Frontend Developer", "skills": {"javascript": 80, "react": 75, "html_css": 80, "git": 60}},
    "backend-developer": {"name": "Backend Developer", "skills": {"python": 75, "backend": 80, "sql": 70, "git": 60, "problem_solving": 70}},
    "nodejs-developer": {"name": "Node.js Developer", "skills": {"javascript": 75, "backend": 80, "database": 70, "git": 60, "problem_solving": 70}},
    "full-stack-developer": {"name": "Full Stack Developer", "skills": {"html_css": 75, "javascript": 75, "react": 70, "backend": 75, "database": 70, "git": 60}},
    "cloud-engineer": {"name": "Cloud Engineer", "skills": {"cloud": 80, "deployment": 75, "networking": 70, "system_design": 65, "git": 60}},
    "devops-engineer": {"name": "DevOps Engineer", "skills": {"deployment": 80, "cloud": 75, "networking": 70, "backend": 60, "git": 65}},
    "system-administrator": {"name": "System Administrator", "skills": {"deployment": 80, "networking": 80, "cybersecurity": 60, "problem_solving": 70}},
    "data-scientist": {"name": "Data Scientist", "skills": {"data_science": 80, "python": 75, "statistics": 80, "sql": 65, "problem_solving": 70}},
    "machine-learning-engineer": {"name": "Machine Learning Engineer", "skills": {"data_science": 80, "python": 75, "statistics": 80, "deployment": 60, "problem_solving": 70}},
    "deep-learning-engineer": {"name": "Deep Learning Engineer", "skills": {"data_science": 85, "python": 75, "statistics": 80, "deployment": 60, "problem_solving": 70}},
    "nlp-engineer": {"name": "NLP Engineer", "skills": {"data_science": 80, "python": 75, "statistics": 75, "backend": 60, "problem_solving": 70}},
    "android-developer": {"name": "Android Developer", "skills": {"mobile": 80, "javascript": 60, "deployment": 55, "git": 60, "problem_solving": 70}},
    "ios-developer": {"name": "iOS Developer", "skills": {"mobile": 80, "deployment": 55, "git": 60, "problem_solving": 70}},
    "cross-platform-developer": {"name": "Cross-platform Mobile Developer", "skills": {"mobile": 80, "javascript": 70, "react": 70, "git": 60, "problem_solving": 70}},
    "cybersecurity-analyst": {"name": "Cybersecurity Analyst", "skills": {"cybersecurity": 80, "networking": 75, "backend": 60, "deployment": 60, "problem_solving": 70}},
    "database-engineer": {"name": "Database Engineer", "skills": {"database": 80, "sql": 80, "deployment": 55, "python": 60, "problem_solving": 65}},
    "automation-engineer": {"name": "Automation Engineer", "skills": {"automation": 80, "python": 75, "deployment": 60, "git": 60, "problem_solving": 70}},
    "ethical-hacker": {"name": "Ethical Hacker", "skills": {"cybersecurity": 85, "networking": 75, "backend": 60, "problem_solving": 75}},
    "network-security-engineer": {"name": "Network Security Engineer", "skills": {"cybersecurity": 80, "networking": 85, "deployment": 65, "problem_solving": 70}},
    "web-application-security-engineer": {"name": "Web Application Security Engineer", "skills": {"cybersecurity": 85, "backend": 75, "networking": 65, "problem_solving": 70}},
    "sql-developer": {"name": "SQL Developer", "skills": {"sql": 85, "database": 80, "python": 55, "problem_solving": 70}},
    "nosql-database-engineer": {"name": "NoSQL Database Engineer", "skills": {"database": 85, "sql": 60, "backend": 65, "deployment": 55, "problem_solving": 70}},
    "shell-scripting-engineer": {"name": "Shell Scripting Engineer", "skills": {"automation": 80, "deployment": 75, "networking": 60, "git": 60, "problem_solving": 70}},
    "test-automation-engineer": {"name": "Test Automation Engineer", "skills": {"automation": 85, "python": 70, "javascript": 65, "git": 60, "problem_solving": 70}},
}

# Each tuple contains question, choices, correct choice index, and explanation.
QUESTION_BANK = {
    "python": [
        ("Which Python collection stores unique values?", ["list", "tuple", "set", "str"], 2, "A set stores distinct, hashable elements."),
        ("What does len([1, 2, 3]) return?", ["2", "3", "4", "An error"], 1, "The list contains three elements."),
        ("Which keyword starts exception handling?", ["catch", "error", "try", "throw"], 2, "A try block contains operations whose exceptions can be handled by except."),
        ("What is the result of 7 // 2?", ["3.5", "4", "3", "2"], 2, "Floor division returns 3 for these positive integers."),
        ("Which parameter syntax collects extra keyword arguments?", ["*args", "**kwargs", "&kwargs", "...args"], 1, "The ** parameter collects extra keyword arguments into a dictionary."),
    ],
    "sql": [
        ("Which clause filters rows before grouping?", ["ORDER BY", "WHERE", "HAVING", "GROUP BY"], 1, "WHERE filters individual rows before aggregation."),
        ("Which JOIN retains every row from the left table?", ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"], 1, "LEFT JOIN retains left-side rows even without a matching right-side row."),
        ("Which expression counts every row in a result?", ["SUM(*)", "COUNT(*)", "TOTAL(*)", "LENGTH(*)"], 1, "COUNT(*) counts rows, including rows with NULL column values."),
        ("Which clause filters grouped aggregate results?", ["WHERE", "DISTINCT", "HAVING", "LIMIT"], 2, "HAVING applies conditions to groups after aggregation."),
        ("How should application code pass user values into SQL?", ["String concatenation", "Parameterised queries", "HTML escaping", "Removing spaces"], 1, "Bound parameters keep values separate from SQL syntax."),
    ],
    "git": [
        ("Which command stages changes in a file?", ["git add", "git push", "git log", "git branch"], 0, "git add stages selected changes for the next commit."),
        ("What does git status show?", ["Remote passwords", "Working tree and staging state", "Only commit messages", "All deleted repositories"], 1, "git status describes branch, staged, unstaged and untracked changes."),
        ("Which command creates a new commit from staged changes?", ["git clone", "git commit", "git fetch", "git init"], 1, "git commit records the staged snapshot in repository history."),
        ("What should you do before committing a merge conflict resolution?", ["Keep all conflict markers", "Delete the repository", "Resolve markers and review the resulting code", "Force push immediately"], 2, "Resolve each conflict, review and test the result, then stage and commit it."),
        ("What is the purpose of .gitignore?", ["Encrypt files", "Exclude matching untracked files from normal tracking", "Delete tracked history", "Hide commits from teammates"], 1, ".gitignore defines patterns for files Git should normally leave untracked."),
    ],
    "problem_solving": [
        ("What is the time complexity of binary search on a sorted array?", ["O(n²)", "O(n)", "O(log n)", "O(1)"], 2, "Each comparison approximately halves the remaining search space."),
        ("Which data structure follows first in, first out?", ["Stack", "Queue", "Set", "Tree"], 1, "A queue removes elements in their arrival order."),
        ("What should an algorithm do when its input list is empty?", ["Always crash", "Handle the documented empty-input case", "Invent an element", "Ignore validation"], 1, "Empty input is a boundary case that needs an explicit documented result."),
        ("Which structure typically provides average O(1) key lookup?", ["Linked list", "Unsorted array", "Hash table", "Binary search on a list"], 2, "Hash tables support average constant-time lookup with appropriate hashing."),
        ("Two nested loops each run n times. What is the total iteration order?", ["O(log n)", "O(n)", "O(n²)", "O(1)"], 2, "The inner loop runs n times for each of n outer iterations."),
    ],
    "javascript": [
        ("Which declaration creates a block-scoped variable that can be reassigned?", ["const", "let", "static", "define"], 1, "let is block-scoped and permits reassignment."),
        ("Which method creates a new array by transforming each element?", ["map", "push", "pop", "sort in place"], 0, "map returns an array of transformed element values."),
        ("What does === compare?", ["Only type", "Only text representation", "Values without coercing their types", "Memory size"], 2, "Strict equality avoids implicit type conversion."),
        ("What does an async function return?", ["Always undefined", "A Promise", "A thread", "An HTML element"], 1, "An async function wraps its result in a Promise."),
        ("Which syntax safely accesses a property on a possibly null object?", ["user?.name", "user->name", "user::name", "user!name"], 0, "Optional chaining returns undefined when its receiver is null or undefined."),
    ],
    "react": [
        ("Which hook holds local component state?", ["useState", "useCSS", "useHTML", "useRouteOnly"], 0, "useState stores state and provides a setter that schedules updates."),
        ("Why do rendered list items need stable keys?", ["To style fonts", "To identify items between renders", "To encrypt props", "To fetch data"], 1, "Keys help React match list elements as they are added, removed or reordered."),
        ("How should an object in React state be updated?", ["Mutate it silently", "Create an updated object and call the setter", "Edit the DOM directly", "Reload the page"], 1, "A new state value preserves React's state-update model."),
        ("What is a controlled input?", ["An input whose value comes from state", "A disabled input", "A hidden input", "An input without an event handler"], 0, "Its value and change handling are managed through component state."),
        ("What should an effect that subscribes to events return?", ["A random value", "A cleanup function", "A new component", "A stylesheet"], 1, "Cleanup removes the subscription when the effect is replaced or the component unmounts."),
    ],
    "statistics": [
        ("What is the median of 1, 2, 9?", ["1", "2", "4", "9"], 1, "The median is the middle value in the sorted sequence."),
        ("Which statistic is especially sensitive to extreme outliers?", ["Median", "Mean", "Mode", "Count"], 1, "The mean changes when an extreme value changes the total substantially."),
        ("Does correlation alone establish causation?", ["Always", "Only for positive values", "No", "Only with large numbers"], 2, "Confounding or other relationships can explain correlated observations."),
        ("A fair coin is tossed once. What is the probability of heads?", ["0", "0.25", "0.5", "1"], 2, "The two equally likely outcomes give a probability of one half."),
        ("What does standard deviation describe?", ["Dataset name", "Spread around the mean", "Only the maximum", "Number of columns"], 1, "Standard deviation measures dispersion using deviations from the mean."),
    ],
    "html_css": [
        ("Which element represents the primary page heading?", ["<p>", "<h1>", "<span>", "<small>"], 1, "h1 identifies the main heading of the page."),
        ("Which CSS layout system is designed for two-dimensional rows and columns?", ["Grid", "Float only", "Inline", "Text shadow"], 0, "CSS Grid manages rows and columns together."),
        ("What links a form label to its input?", ["Matching label for and input id", "Matching colours", "Matching widths", "Only visual position"], 0, "An explicit for/id association improves usability and accessibility."),
        ("Which CSS feature adapts styles to viewport conditions?", ["@font-face", "@media", "@keyframes", "@import only"], 1, "Media queries apply styles when specified conditions match."),
        ("Which property includes padding and borders within a declared width?", ["display: block", "box-sizing: border-box", "overflow: visible", "position: relative"], 1, "border-box includes padding and border in the specified box dimensions."),
    ],
}

TASKS = {
    "python": [("Build a Python expense summary", "In VS Code, create expenses.csv with category and amount columns. Write summary.py with csv.DictReader, skip blank amounts, convert valid amounts to float, and add totals in a dictionary. Print one total per category; test with a second file containing a blank amount.", "Run the script on both files. Category totals match a hand calculation and the blank amount does not crash the program."), ("Practise functions and exceptions", "In a new VS Code file, write a function that accepts a list of numeric strings and returns a total. Add a clear ValueError for invalid input and handle an empty list. Call it with valid, empty and invalid examples.", "Run five calls, show the expected total for valid input, and explain how the invalid and empty cases are handled.")],
    "sql": [("Get comfortable with SQL joins", "Open a local SQLite database in DB Browser for SQLite. Create students and courses tables with a shared course_id, insert at least four students including one without a match, then write INNER JOIN and LEFT JOIN queries.", "Save five working queries and explain why the unmatched student appears only in the LEFT JOIN result."), ("Explore grouping and aggregates", "In DB Browser for SQLite, use a small enrollments table. Run COUNT and AVG with GROUP BY course_id, then add HAVING to keep groups with at least two students. Change one row and rerun the queries.", "Show four queries whose grouped counts and averages match the rows in the table, and explain the HAVING filter.")],
    "git": [("Practise a feature branch workflow", "In the VS Code terminal, initialise or open a practice Git repository. Create a feature branch, edit one file, inspect git diff, make two focused commits, and merge the branch back into main.", "Show the branch and commit history, then resolve a deliberately created text conflict and verify no conflict markers remain."), ("Review repository hygiene", "In your local project, create a README with setup steps. Add .env, virtual environments and generated build folders to .gitignore. Run git status and inspect git check-ignore for each private/generated path.", "README setup instructions are reproducible and git status does not list secrets, the virtual environment or generated build output.")],
    "problem_solving": [("Practise arrays and hash maps", "In a local Python file or coding editor, write one function that counts repeated words using a dictionary and another that checks duplicates using a set. Try a normal list, repeated values and an empty list, then compare the loops.", "Solve three examples and explain expected O(n) time and the extra memory used by each approach."), ("Test algorithm boundary cases", "In your local editor, choose a search or counting function. Write cases for empty input, one item, duplicate values, a missing target, and the first and last positions before changing the implementation.", "Run at least six boundary cases and show each expected result beside the actual result.")],
    "javascript": [("Work with arrays and async code", "In a browser-based JavaScript console or local VS Code file, make an array of course records. Use map to select names and filter to keep passing scores. Then await a Promise that rejects and catch it to show a readable error.", "Show the transformed array plus a handled failure state; no unhandled Promise rejection appears in the console."), ("Practise scope and equality", "In a local JavaScript file, create examples using let and const inside a block. Compare 5 == '5' with 5 === '5', then try reassignment and access outside the block.", "Complete five examples and explain which values, types and scope rules produce each output.")],
    "react": [("Build a controlled React form", "In a local Vite React app, add name and email fields whose values come from useState. Add a submit handler, required-field validation and a visible success message. Try empty and valid submissions.", "The empty form shows helpful errors; a valid submission displays the entered values without reloading the page."), ("Practise effects and cleanup", "In a local React component, useEffect to subscribe to window resize and update a displayed width. Return a cleanup function that removes the listener, then navigate away and back while watching the console.", "The width updates while mounted, one listener is active, and no updates or duplicate listeners remain after unmount/remount.")],
    "statistics": [("Explore a small dataset", "In a local Python notebook or script, create a list of at least seven values. Calculate mean, median and standard deviation with statistics, then add one extreme outlier and calculate them again.", "Show both sets of results and explain why the mean moves more than the median after the outlier."), ("Reason about probability", "In a notebook or spreadsheet, list outcomes for a simple coin or dice event. Calculate the expected probability, simulate at least 100 trials, then write one example where two variables correlate but a third factor could explain both.", "Solve five probability cases and identify a plausible confounder in the correlation example.")],
    "html_css": [("Build an accessible responsive form", "In a local HTML/CSS project, build a form with an h1, labels connected by for/id, email input and submit button. Use CSS Grid for fields and add a media query that stacks them on a narrow screen. Test keyboard focus.", "At mobile width the form fits without horizontal scrolling; every field has a visible label and can be reached by keyboard."), ("Practise the CSS box model", "In a local browser page, make three cards with declared width, padding and border. Compare default sizing with box-sizing: border-box, then use a media query to resize the grid.", "The layout fits at 375px and 1280px widths, and you can explain each card's rendered width.")],
    "backend": [("Design and validate a REST endpoint", "Create a small FastAPI endpoint with a Pydantic request model, a successful response and clear validation errors. Send valid, missing-field and invalid-type requests with the interactive docs or curl.", "Show the three responses and explain the HTTP status codes and validation path."), ("Add secure API authentication", "Add a protected endpoint to a local practice API. Store a password hash rather than a raw password, check authorization on the server and write tests for signed-in and anonymous requests.", "Anonymous access is rejected, authorized access succeeds, and no raw secret is stored or logged.")],
    "database": [("Model and query related records", "In SQLite or PostgreSQL, create two related tables with primary and foreign keys. Insert matching and unmatched rows, then practise joins, grouping and a constraint violation.", "Queries return the expected rows and invalid relationships are rejected by the database."), ("Inspect an index and transaction", "Create a representative table, compare a query plan before and after adding an index, then update two related rows inside a transaction and deliberately trigger an error.", "Explain the plan difference and show that the failed transaction leaves the data consistent.")],
    "deployment": [("Containerize a small web service", "Write a Dockerfile for a small API, build an image, run it with a non-default port and pass configuration through an environment variable. Inspect logs and stop the container.", "The health endpoint responds from the container and configuration is not hard-coded into the image."), ("Create a deployment workflow", "Set up a CI workflow that installs dependencies, runs a lightweight validation step and builds the app. Use a sample secret only through the platform's secret store and document rollback steps.", "A passing change completes the workflow; a failing check blocks deployment and secrets do not appear in logs.")],
    "system_design": [("Sketch a reliable service design", "Choose a simple app feature and draw its client, API, data store and background-work flow. Estimate a rough daily request volume and mark one failure point and one security boundary.", "Explain the chosen components, one trade-off, and what happens if the database or worker is unavailable."), ("Add caching with safe invalidation", "For a read-heavy endpoint, describe a cache key, TTL, expected hit rate and invalidation approach. Prototype the cached result locally and change the source record.", "The response is faster on a repeat read and updates correctly after the source data changes.")],
    "networking": [("Trace an HTTPS request", "Use browser developer tools or curl to inspect a request to a service you own. Record DNS resolution, connection outcome, HTTP status and response headers without collecting credentials.", "Describe where DNS, TCP, TLS and HTTP occur and identify one safe debugging check for a timeout."), ("Plan a segmented network", "Draw a small app network with public entry, application service and private database. Define which ports need to be reachable and write a short firewall rule table.", "Only required paths are open and each rule has a clear source, destination and purpose.")],
    "cloud": [("Deploy a basic managed service", "In a cloud training account or local emulator, deploy a tiny service with a health route. Configure identity with least privilege, set one environment variable and inspect service logs.", "The service responds successfully, access is limited to the needed permissions and no secret is committed to source control."), ("Review cloud cost and reliability", "For a sample workload, select a compute option, storage option and basic health monitor. Estimate the main cost drivers and describe a backup or recovery path.", "Present the selected services, two cost controls and one recovery test you would run.")],
    "data_science": [("Prepare and explore a dataset", "Load a small public or synthetic CSV with Pandas. Inspect column types, missing values and duplicates, clean one issue, and produce a labelled chart with Matplotlib.", "Show the before/after row counts, one summary statistic and a chart whose labels make the result understandable."), ("Build and evaluate a baseline model", "Using a public or synthetic dataset, split data before preprocessing, train a simple Scikit-learn baseline and report an appropriate metric. Check for leakage and compare against a simple baseline.", "Document the split, metric, baseline comparison and one limitation; do not claim performance beyond the evaluation data.")],
    "mobile": [("Build a basic mobile screen", "Create a small practice screen in Android, SwiftUI, Flutter or React Native. Add one input, a primary action, loading/error/success states and navigation back to the previous screen.", "The screen works at two viewport sizes and handles empty input and a failed request without crashing."), ("Persist and test mobile state", "Save a small non-sensitive preference using the platform's normal storage approach. Add a unit or UI test for first launch, changed preference and app restart.", "The value persists as intended and the test can reproduce each state without manual setup.")],
    "cybersecurity": [("Review a web app threat model", "For a local demo app you own, list assets, trust boundaries and likely threats to login, sessions, input handling and secrets. Prioritize mitigations using a simple risk table.", "Every high-priority risk has a specific defensive mitigation and a safe verification step."), ("Harden and verify a service", "On a local test app, review dependency updates, secure headers, access control and logging. Use a safe scanner only against your own local target and document findings without exploiting third-party systems.", "Record reproducible findings, apply a defensive fix and show the retest result.")],
    "automation": [("Automate a repeatable file task", "Write a Python script that reads a directory of sample CSV files, validates columns, writes a summary and logs skipped files. Add command-line arguments and tests for empty and malformed inputs.", "Running the script twice produces predictable output, clear logs and no unhandled exception for invalid input."), ("Create a stable UI or API test", "Automate one user-owned demo flow with Playwright, Selenium or pytest. Use stable selectors, explicit assertions and test data that can be reset between runs.", "The test passes twice in a row and reports a useful failure when you intentionally break the expected result.")],
}

INTERVIEWS = {
    "python-developer": [
        {"question": "How would you handle errors when reading a CSV file in Python?", "concepts": ["try", "except", "file", "validation", "empty"], "reference": "Use a context manager to open the file, validate headers and rows, handle expected file or parsing exceptions, and define behaviour for empty input. Return useful errors and test each failure case."},
        {"question": "Explain the difference between a SQL INNER JOIN and LEFT JOIN.", "concepts": ["match", "left", "null", "rows"], "reference": "INNER JOIN returns matching rows. LEFT JOIN keeps every left-table row and supplies NULL for right-side columns when a match is absent. Check join keys and duplicate matches."},
        {"question": "How would you find duplicate values efficiently in a list?", "concepts": ["set", "hash", "time", "space"], "reference": "Track seen values in a set and record values encountered again. With suitable hashable values the usual average complexity is O(n) time and O(n) space. Decide whether duplicates should appear once or repeatedly."},
    ],
    "data-analyst": [
        {"question": "How would you investigate missing values in a dataset?", "concepts": ["missing", "count", "pattern", "impute", "bias"], "reference": "Measure missingness by column and subgroup, investigate how it arose, and choose a justified treatment. Compare dropping, flagging and imputation, then assess resulting bias and document decisions."},
        {"question": "Why can a mean give a misleading view of a dataset?", "concepts": ["outlier", "median", "distribution", "spread"], "reference": "Outliers and skew can pull the mean away from typical observations. Inspect the distribution and spread and compare the median and relevant subgroup statistics."},
        {"question": "How would you validate the result of an aggregate SQL query?", "concepts": ["count", "join", "null", "sample"], "reference": "Inspect join cardinality, NULL treatment, filters and grouping keys. Compare counts before and after joins and manually verify a small sample with known totals."},
    ],
    "frontend-developer": [
        {"question": "How would you build a reliable data-fetching screen in React?", "concepts": ["loading", "error", "state", "cleanup", "empty"], "reference": "Represent loading, error, empty and success states. Cancel or ignore obsolete requests during cleanup, validate responses and offer retry. Keep request state coherent when inputs change."},
        {"question": "How do you make a web form accessible?", "concepts": ["label", "keyboard", "focus", "error"], "reference": "Associate visible labels with inputs, preserve keyboard navigation and focus, describe errors programmatically and visibly, and use semantic controls with clear submit feedback."},
        {"question": "Why should React list keys be stable?", "concepts": ["identity", "state", "reorder", "index"], "reference": "Keys let React preserve item identity between renders. Unstable or index-based keys can attach state to the wrong item after insertion or reordering. Use a stable record identifier."},
    ],
}

# Interview tracks and topic-specific questions are a local fallback. Gemini can
# generate a larger, fresh set for the same selection when the provider is available.
INTERVIEW_TRACKS = {
    "python": {"label": "Python", "topics": [
        {"id": "python-basics", "label": "Basics, control flow & functions"},
        {"id": "python-collections", "label": "Lists, tuples, sets & dictionaries"},
        {"id": "python-oop", "label": "OOP, modules & design"},
        {"id": "python-errors-files", "label": "Exceptions, files & APIs"},
    ]},
    "frontend": {"label": "Frontend", "topics": [
        {"id": "html-css", "label": "HTML, CSS & accessibility"},
        {"id": "javascript", "label": "JavaScript & browser APIs"},
        {"id": "react", "label": "React components, state & hooks"},
    ]},
    "backend": {"label": "Backend", "topics": [
        {"id": "fastapi-api", "label": "FastAPI & REST API design"},
        {"id": "backend-validation", "label": "Validation, errors & testing"},
        {"id": "backend-auth", "label": "Authentication & security basics"},
    ]},
    "database": {"label": "Database", "topics": [
        {"id": "sql-fundamentals", "label": "SQL fundamentals & filtering"},
        {"id": "sql-joins", "label": "Joins, grouping & subqueries"},
        {"id": "database-design", "label": "Schema, indexes & transactions"},
    ]},
    "deployment": {"label": "Deployment", "topics": [
        {"id": "deployment-config", "label": "Environments, config & secrets"},
        {"id": "docker", "label": "Docker & containers"},
        {"id": "ci-cd", "label": "CI/CD, cloud & monitoring"},
    ]},
    "git": {"label": "Git & collaboration", "topics": [
        {"id": "git-everyday", "label": "Everyday Git & commits"},
        {"id": "git-branches", "label": "Branches, merge & rebase"},
        {"id": "git-conflicts", "label": "Conflicts, reviews & teamwork"},
    ]},
}

# Each question is an open-ended prompt, feedback checklist, and reference answer.
INTERVIEW_QUESTION_BANK = {
    "python-basics": [
        {"question": "A function is getting slow on a large input. How would you profile it before changing the code?", "concepts": ["profile", "cProfile", "bottleneck", "measure"], "reference": "Reproduce the workload, measure it with cProfile or a focused timer, identify the dominant call, and only then optimize. Re-run the same workload to compare results and keep correctness tests."},
        {"question": "When would you use a generator instead of returning a list in Python?", "concepts": ["yield", "lazy", "memory", "iteration"], "reference": "Use a generator when values can be produced one at a time, especially for large or streaming inputs. yield makes iteration lazy and reduces retained memory, but the values are consumed as the iterator advances."},
        {"question": "What can go wrong when a mutable default value is used in a Python function?", "concepts": ["mutable", "default", "shared", "None"], "reference": "A list or dictionary default is created once when the function is defined, so calls can share mutations. Use None as the default and create a fresh list or dictionary inside the function."},
    ],
    "python-collections": [
        {"question": "You need fast membership checks and stable ordering for a small collection. How would you choose between a list, tuple, set and dictionary?", "concepts": ["list", "tuple", "set", "dictionary", "membership"], "reference": "A list is ordered and mutable, a tuple is ordered and immutable, a set provides unique values and average fast membership, and a dictionary maps keys to values while preserving insertion order in modern Python. Choose based on required operations and semantics."},
        {"question": "How would you count the most frequent words in a very large text file without loading the entire file into memory?", "concepts": ["dictionary", "stream", "count", "memory"], "reference": "Read the file line by line, tokenize and normalize each line, and update a dictionary or Counter. This streams input rather than retaining the full file. If unique tokens exceed available memory, use an external aggregation strategy."},
        {"question": "What is the difference between a shallow copy and a deep copy of a nested Python list?", "concepts": ["copy", "shallow", "deep", "nested"], "reference": "A shallow copy creates a new outer container but keeps references to nested objects, so nested mutations are shared. deepcopy recursively copies nested structures where possible. Use the smallest copying strategy that matches ownership needs."},
    ],
    "python-oop": [
        {"question": "How would you decide whether behavior belongs in a class method, an instance method or a standalone function?", "concepts": ["instance", "class", "state", "function"], "reference": "Use an instance method when behavior reads or changes object state, a class method for class-level construction or class state, and a standalone function when it has no meaningful coupling to the class. Keep responsibilities cohesive."},
        {"question": "A Python class has many constructor parameters and conditional behavior. How would you make it easier to maintain?", "concepts": ["single responsibility", "composition", "dataclass", "validation"], "reference": "Clarify the class responsibility, group related configuration into small value objects, validate inputs near construction, and consider composition or a dataclass when appropriate. Avoid adding abstractions until they simplify real use cases."},
        {"question": "How do Python modules and packages help organize a growing backend project?", "concepts": ["module", "package", "imports", "responsibility"], "reference": "Modules group related code and packages organize modules into a namespace. Split by cohesive responsibility, keep public interfaces clear, avoid circular imports, and place shared types where dependencies remain one-directional."},
    ],
    "python-errors-files": [
        {"question": "A CSV import sometimes contains blank or malformed rows. How would you make the import reliable?", "concepts": ["csv", "validation", "exception", "row", "logging"], "reference": "Open the file with a context manager, validate headers and each row, handle expected parse/conversion errors with row context, and define whether to reject or skip bad rows. Log a useful summary without exposing sensitive content."},
        {"question": "How should a Python service call an external HTTP API when the network can fail or respond slowly?", "concepts": ["timeout", "exception", "retry", "status", "backoff"], "reference": "Set explicit timeouts, check status codes, handle connection and parsing errors, and retry only safe transient failures with bounded exponential backoff. Avoid retrying non-idempotent writes blindly and return a useful service error."},
        {"question": "Why should a broad `except Exception` block usually be avoided around an entire request handler?", "concepts": ["exception", "specific", "debug", "logging"], "reference": "It can hide programming defects and make unrelated failures look identical. Catch expected exceptions at the boundary where recovery is possible, preserve context for logs, and let unexpected errors reach central error handling."},
    ],
    "html-css": [
        {"question": "A form looks fine on desktop but overflows on a phone. How would you debug and fix it?", "concepts": ["responsive", "viewport", "media query", "overflow"], "reference": "Reproduce at a narrow viewport, inspect the overflowing element and its computed width, remove fixed-width assumptions, use flexible grid/flex sizing and media queries, then retest keyboard and touch layouts."},
        {"question": "What makes a web form accessible beyond adding placeholder text?", "concepts": ["label", "keyboard", "focus", "error"], "reference": "Use persistent labels associated with inputs, semantic controls, keyboard-operable interactions and visible focus. Associate validation messages with fields and announce important status changes to assistive technology."},
        {"question": "When would you choose CSS Grid over Flexbox for a page layout?", "concepts": ["grid", "flexbox", "rows", "columns"], "reference": "Grid is useful when arranging both rows and columns in a two-dimensional layout. Flexbox is usually simpler for one-dimensional alignment along a row or column. They can be combined at different levels."},
    ],
    "javascript": [
        {"question": "A search box sends a request for every keystroke and older responses overwrite newer results. How would you address both problems?", "concepts": ["debounce", "abort", "race", "request"], "reference": "Debounce input to reduce requests and use AbortController or a request identifier to ignore stale responses. Keep loading, error and result state tied to the active query."},
        {"question": "How do you handle a Promise failure in an async JavaScript function without hiding the error?", "concepts": ["async", "await", "try", "catch", "error"], "reference": "Await the promise inside a focused try/catch, map expected failures to a useful UI state, and preserve or rethrow unexpected errors for a higher-level handler. Avoid empty catch blocks."},
        {"question": "What is event delegation, and when can it simplify a page with many repeated controls?", "concepts": ["event bubbling", "parent", "target", "listener"], "reference": "Attach one listener to a common ancestor and use event bubbling plus the event target to identify child actions. It can reduce listeners for dynamic lists, while requiring careful target checks and accessibility-aware controls."},
    ],
    "react": [
        {"question": "A React component makes duplicate network requests in development. How would you investigate before suppressing them?", "concepts": ["StrictMode", "effect", "cleanup", "idempotent"], "reference": "Inspect the effect dependencies and cleanup, and understand that development StrictMode may re-run effects to reveal unsafe side effects. Make effects safe to repeat or cancel stale work rather than disabling checks blindly."},
        {"question": "A child component re-renders whenever its parent updates, even though its props look unchanged. What would you check?", "concepts": ["reference", "memo", "state", "profiling"], "reference": "Use React DevTools Profiler to locate meaningful cost. Check whether object/function props are recreated, whether state belongs too high in the tree, and whether memoization is justified after measuring."},
        {"question": "When should form state be local to a component, and when should it be shared or moved elsewhere?", "concepts": ["state", "local", "shared", "ownership"], "reference": "Keep state close to the components that use it. Lift it when multiple components need a coordinated source of truth, and use a shared store/context only when the ownership and update flow warrant that complexity."},
    ],
    "fastapi-api": [
        {"question": "How would you design a FastAPI endpoint that creates a resource and reports validation errors clearly?", "concepts": ["Pydantic", "POST", "status", "response"], "reference": "Define a Pydantic request model with field constraints, use POST for creation, return a stable response shape and appropriate status such as 201, and allow validation failures to return clear 422 details."},
        {"question": "When should a FastAPI route be async, and what happens if blocking work runs inside it?", "concepts": ["async", "blocking", "await", "thread"], "reference": "Use async when the call chain awaits non-blocking I/O. Blocking CPU or synchronous I/O can stall the event loop; use an appropriate sync route, thread pool, process worker or async library based on the workload."},
        {"question": "How would you keep API error responses useful to a client without leaking internal implementation details?", "concepts": ["HTTP status", "validation", "exception", "details"], "reference": "Return a suitable HTTP status and a stable, actionable public message. Log diagnostic details server-side with a request identifier, but do not expose stack traces, secrets, SQL text or provider response bodies."},
    ],
    "backend-validation": [
        {"question": "How would you prevent duplicate form submissions from creating the same order or record twice?", "concepts": ["idempotency", "unique", "transaction", "retry"], "reference": "Accept an idempotency key or natural unique constraint, store the result atomically with the operation, and return the prior result on a safe retry. Also consider client disabling, but do not rely on UI alone."},
        {"question": "What should you validate at the API boundary even if the frontend already validates the form?", "concepts": ["server", "type", "range", "trust"], "reference": "Treat clients as untrusted. Validate types, lengths, ranges, allowed identifiers, ownership and cross-field rules on the server before side effects. Frontend validation improves usability but is not a security boundary."},
        {"question": "How would you test a backend endpoint that writes to SQLite and can fail halfway through?", "concepts": ["transaction", "rollback", "temporary database", "assert"], "reference": "Use a temporary isolated database, exercise success and failure paths, assert persisted state, and verify transactions roll back partial writes. Include invalid input, missing record and duplicate submission cases."},
    ],
    "backend-auth": [
        {"question": "Why should an API store a password hash rather than an encrypted or plain password?", "concepts": ["hash", "salt", "slow", "verify"], "reference": "Passwords should be stored as salted, deliberately slow password hashes so the original cannot be recovered from the database. Use a maintained password-hashing scheme and constant-time verification."},
        {"question": "What cookie settings would you review when using a server-managed login session?", "concepts": ["HttpOnly", "Secure", "SameSite", "expiry"], "reference": "Review HttpOnly to prevent JavaScript access, Secure under HTTPS, an appropriate SameSite policy, path/domain scope and expiry. Also rotate/revoke server-side session identifiers on login/logout or credential changes."},
        {"question": "How can an API reduce account enumeration in a password-reset flow?", "concepts": ["same response", "rate limit", "OTP", "expiry"], "reference": "Use the same public response whether or not an account exists, rate-limit requests, use short-lived single-use codes, limit verification attempts, and avoid exposing whether delivery succeeded for a particular account."},
    ],
    "sql-fundamentals": [
        {"question": "A page needs only a few columns from a large table. How would you write and inspect the query?", "concepts": ["select", "where", "limit", "explain"], "reference": "Select only required columns, filter with a selective WHERE clause, paginate or limit results, bind values as parameters, and inspect EXPLAIN QUERY PLAN before adding indexes."},
        {"question": "Why should SQL values be passed as parameters instead of concatenated into a query string?", "concepts": ["parameterized", "injection", "bind", "validation"], "reference": "Bound parameters keep user values separate from SQL syntax, reducing injection risk and handling quoting safely. Still validate allowed values and never concatenate untrusted identifiers into SQL."},
        {"question": "How would you investigate a query that returns fewer rows than expected after adding a filter?", "concepts": ["where", "null", "type", "sample"], "reference": "Check each predicate, NULL behavior and stored types, then compare counts before and after each condition and inspect a small sample of excluded rows. Verify the intended inclusive/exclusive boundary."},
    ],
    "sql-joins": [
        {"question": "A join unexpectedly doubles a report's totals. How would you find the cause?", "concepts": ["cardinality", "duplicate", "join key", "aggregate"], "reference": "Check uniqueness and cardinality of both join keys, count rows before and after the join, inspect duplicate matches, and aggregate at the intended grain before joining when needed."},
        {"question": "When would you use a LEFT JOIN rather than an INNER JOIN in a reporting query?", "concepts": ["left join", "unmatched", "null", "preserve"], "reference": "Use LEFT JOIN when every row from the left table must remain even if no match exists on the right. Right-side columns become NULL for unmatched rows; filters on those columns can accidentally turn it into inner-join behavior."},
        {"question": "How do WHERE and HAVING differ when filtering grouped results?", "concepts": ["where", "having", "group by", "aggregate"], "reference": "WHERE filters input rows before grouping. HAVING filters groups after GROUP BY and can use aggregate expressions such as COUNT or SUM."},
    ],
    "database-design": [
        {"question": "How would you choose an index for a frequently used lookup query?", "concepts": ["index", "where", "selectivity", "write"], "reference": "Start from measured query patterns, inspect the query plan and candidate filter/join columns, consider selectivity and composite-column order, then measure read gains against extra storage and write cost."},
        {"question": "Two related database updates must either both succeed or both fail. How do you implement that?", "concepts": ["transaction", "commit", "rollback", "atomic"], "reference": "Perform both writes inside one transaction, commit only after both succeed, and roll back on errors. Keep the transaction scope short and ensure the database connection uses the intended isolation and constraints."},
        {"question": "What problems do primary keys and foreign keys prevent in an application database?", "concepts": ["primary key", "foreign key", "integrity", "orphan"], "reference": "A primary key uniquely identifies a row. Foreign keys enforce valid references and prevent orphaned relationships, with delete/update behavior chosen to match domain rules."},
    ],
    "deployment-config": [
        {"question": "How should a service handle different configuration for local development and production?", "concepts": ["environment", "configuration", "secret", "defaults"], "reference": "Load configuration from environment or a secret manager, validate required values at startup, use safe non-secret defaults for local development, and never commit production credentials."},
        {"question": "A deployment works locally but cannot connect to the database. What would you check first?", "concepts": ["environment", "network", "credentials", "logs"], "reference": "Check the deployed environment variables and secret references, network/security-group reachability, hostname/port, database availability and sanitized startup logs. Avoid printing credentials while debugging."},
        {"question": "How would you rotate an API key without exposing it or interrupting the service?", "concepts": ["secret manager", "rotation", "deploy", "revoke"], "reference": "Add the new secret through protected configuration, deploy and verify the service uses it, then revoke the old key. Keep secrets out of source control, logs, screenshots and client bundles."},
    ],
    "docker": [
        {"question": "What should you consider when writing a Dockerfile for a small Python API?", "concepts": ["base image", "dependencies", "layers", "user"], "reference": "Choose a maintained small base image, pin dependencies, copy dependency files before frequently changing source for layer caching, use a non-root user, expose the correct port and avoid copying secrets."},
        {"question": "A container exits immediately after deployment. How would you debug it?", "concepts": ["logs", "entrypoint", "environment", "health"], "reference": "Inspect container exit status and logs, verify command/entrypoint, required environment, filesystem permissions and port binding, then reproduce with the same image locally. Add a meaningful health check after startup issues are fixed."},
        {"question": "Why should application data and secrets not be stored only inside a disposable container?", "concepts": ["persistent volume", "ephemeral", "secret", "backup"], "reference": "Containers can be replaced, so persistent data belongs in managed storage or a volume with backups. Secrets should be supplied through protected runtime configuration rather than baked into the image."},
    ],
    "ci-cd": [
        {"question": "What checks would you run in CI before deploying a backend change?", "concepts": ["lint", "tests", "build", "secrets"], "reference": "Run formatting/lint or static checks, unit/integration tests against isolated data, dependency/security checks as appropriate, and build the deployable artifact. Keep secrets protected and require deployment gates suited to the environment."},
        {"question": "How would you reduce risk when deploying a database schema change?", "concepts": ["migration", "backward compatible", "backup", "rollback"], "reference": "Back up data, make an additive backward-compatible migration where possible, deploy compatible application code, verify metrics and data, then remove obsolete schema in a later step. Prepare a tested recovery path."},
        {"question": "What would you monitor after deploying a new API version?", "concepts": ["error rate", "latency", "health", "logs"], "reference": "Watch health checks, error rates, latency, resource use and relevant business metrics. Review structured logs without secrets and have a rollback or mitigation plan if indicators regress."},
    ],
    "git-everyday": [
        {"question": "How do you decide what belongs in one Git commit?", "concepts": ["focused", "atomic", "message", "review"], "reference": "Keep a commit focused on one coherent change that can be reviewed and reverted independently. Check the diff, exclude generated files/secrets, and write a message that explains intent."},
        {"question": "You accidentally staged a local environment file. What do you do before pushing?", "concepts": ["unstage", "secret", "ignore", "rotate"], "reference": "Unstage the file and add it to .gitignore before committing. If a secret was committed or pushed, remove it from affected history where appropriate and rotate/revoke it immediately; deletion alone does not make it safe."},
        {"question": "What is the difference between fetching and pulling changes from a remote?", "concepts": ["fetch", "pull", "remote", "merge"], "reference": "Fetch downloads remote references without changing the current branch. Pull fetches and then integrates the selected upstream changes, usually by merge or configured rebase."},
    ],
    "git-branches": [
        {"question": "When would you rebase a feature branch, and what should you avoid rebasing?", "concepts": ["rebase", "linear", "shared", "history"], "reference": "Rebase can replay private feature commits onto a newer base for a clearer linear history. Avoid rewriting commits others already depend on unless the team coordinates, because it changes commit identities."},
        {"question": "How would you bring a finished feature branch into the main branch safely?", "concepts": ["review", "tests", "merge", "remote"], "reference": "Fetch current changes, review the diff, resolve conflicts, run relevant tests and checks, then merge through the team's reviewed process. Confirm the resulting branch and deployment status."},
        {"question": "A teammate pushed new commits while you were working locally. How do you integrate them?", "concepts": ["fetch", "status", "rebase", "merge"], "reference": "Commit or stash local work, fetch the remote, inspect divergence, and integrate with the team's merge/rebase convention. Resolve conflicts deliberately, run tests and push the updated branch."},
    ],
    "git-conflicts": [
        {"question": "How do you resolve a merge conflict without accidentally discarding a teammate's change?", "concepts": ["conflict markers", "compare", "tests", "communicate"], "reference": "Inspect both versions and surrounding context, discuss intended behavior when unclear, edit the combined result, remove conflict markers, run focused tests and review the final diff before committing."},
        {"question": "What makes a useful code review comment on a pull request?", "concepts": ["specific", "reason", "actionable", "respectful"], "reference": "Point to a specific behavior or risk, explain why it matters, and suggest a concrete change or question. Separate blocking correctness/security concerns from optional style preferences and keep the tone respectful."},
        {"question": "A change passes locally but fails in CI. What is your practical debugging sequence?", "concepts": ["reproduce", "environment", "logs", "isolate"], "reference": "Read the failing CI log, identify the first meaningful error, compare runtime/dependencies/environment with local, reproduce in a clean environment, isolate the failing step and fix the root cause before rerunning the full checks."},
    ],
    "system-design": [
        {"question": "A service's request volume doubles every few months. What would you measure and change before proposing a large rewrite?", "concepts": ["latency", "throughput", "bottleneck", "measure"], "reference": "Measure latency percentiles, throughput, errors and resource saturation first. Profile the bottleneck, add capacity or optimize the constrained component, and validate changes with representative load tests and monitoring."},
        {"question": "When might a queue help a web application, and what failure cases would you plan for?", "concepts": ["queue", "async", "retry", "idempotent"], "reference": "A queue can move slow or bursty work out of the request path. Plan for retries, duplicate delivery, idempotent handlers, dead-letter handling, visibility into backlog and clear user-facing status."},
        {"question": "How would you add caching to a frequently read endpoint without serving incorrect stale data indefinitely?", "concepts": ["cache", "ttl", "invalidation", "stale"], "reference": "Identify data freshness needs, choose a bounded TTL and invalidation/update strategy, define behavior on cache failure, and monitor hit rate and staleness. Test updates and concurrent access."},
    ],
    "networking": [
        {"question": "A browser reports a 502 from your API. How would you trace the request across the network path?", "concepts": ["proxy", "upstream", "logs", "timeout"], "reference": "Check gateway/load-balancer logs and request ID, verify the upstream service is healthy and reachable, inspect timeouts and connection errors, then compare a direct upstream request with the proxied path."},
        {"question": "What happens at a high level after a client enters an HTTPS URL, and where can a connection fail?", "concepts": ["DNS", "TCP", "TLS", "certificate"], "reference": "The client resolves DNS, establishes a transport connection, negotiates TLS and validates the certificate, then sends an HTTP request. Failures can occur in DNS, routing/firewalls, TCP connectivity, certificate trust or the application response."},
        {"question": "An API works on your laptop but times out from another network. What would you check?", "concepts": ["DNS", "port", "firewall", "routing"], "reference": "Confirm the hostname resolves correctly, the service binds to a reachable interface, the intended port is open, and firewall/security-group and routing rules allow traffic. Check server logs and test progressively from client to host."},
    ],
    "mongodb": [
        {"question": "How would you choose between embedding related data in a MongoDB document and storing a reference?", "concepts": ["embed", "reference", "read pattern", "growth"], "reference": "Embed bounded data commonly read and updated with its parent. Use references for independently managed, large or unbounded relationships. Base the choice on access patterns, document growth and consistency needs."},
        {"question": "A MongoDB query becomes slow as a collection grows. How would you investigate it?", "concepts": ["explain", "index", "filter", "selectivity"], "reference": "Inspect the query plan with explain, examine filters/sorts and documents scanned, then add or adjust an index based on real query patterns. Measure read improvement and write/storage cost."},
        {"question": "How would you prevent two requests from overwriting each other's document updates?", "concepts": ["atomic", "condition", "version", "transaction"], "reference": "Use an atomic update with a condition or version field, check the matched/modified result, and retry or return a conflict when the document changed. Use transactions only when a multi-document invariant requires them."},
    ],
    "mobile-development": [
        {"question": "How would you keep a mobile screen responsive while loading a large list from an API?", "concepts": ["pagination", "background", "loading state", "virtualized list"], "reference": "Paginate or incrementally load data, keep network work off the UI thread, show loading and error states, and use a lazy or virtualized list. Measure scrolling and memory on representative devices."},
        {"question": "How should a mobile app handle a request when connectivity is lost midway?", "concepts": ["timeout", "retry", "offline state", "idempotency"], "reference": "Show the offline state, use bounded retries with backoff for safe requests, avoid duplicate writes with idempotency where appropriate, and preserve unsent user work locally only when the product supports it."},
        {"question": "What would you test before releasing a mobile app update?", "concepts": ["device coverage", "permissions", "upgrade", "crash"], "reference": "Test critical flows across supported OS/device sizes, permission states, slow or absent networks, app upgrade and fresh install. Check accessibility, crash reporting and a staged rollout or rollback plan."},
    ],
}

INTERVIEW_TOPIC_LABELS = {
    "py-basics": "Variables, data types & operators", "py-control-flow": "Conditions and loops",
    "py-functions": "Functions, scope & arguments", "py-collections": "Lists, tuples, sets & dictionaries",
    "py-comprehensions": "Comprehensions and collection patterns", "py-iterators": "Iterators, generators & decorators",
    "py-oop": "Classes, objects & inheritance", "py-modules": "Modules, packages & virtual environments",
    "py-errors-files": "Exceptions, files, CSV & JSON", "py-api-testing": "HTTP APIs, testing & debugging",
    "fastapi-routing": "Routes, methods & REST conventions", "fastapi-models": "Pydantic models & validation",
    "fastapi-dependencies": "Dependencies and dependency injection", "fastapi-async": "Async endpoints and concurrency",
    "fastapi-security": "Authentication, authorization & security", "fastapi-database": "Database sessions and persistence",
    "fastapi-errors": "Errors, middleware & request lifecycle", "fastapi-testing": "Testing and OpenAPI documentation",
    "django-models": "Models, ORM & migrations", "django-views": "URLs, views & request lifecycle",
    "django-templates": "Templates, forms & validation", "django-rest": "Django REST Framework APIs",
    "django-auth": "Authentication, permissions & security", "django-admin": "Admin, testing & management commands",
    "flask-app": "App factory, routes & blueprints", "flask-requests": "Requests, responses & error handling",
    "flask-templates": "Templates, forms & validation", "flask-extensions": "Extensions, ORM & database integration",
    "flask-security": "Sessions, authentication & security", "flask-testing": "Configuration and testing",
    "node-runtime": "Node.js runtime, modules & event loop", "node-async": "Promises, async/await & errors",
    "node-express": "Express routes, middleware & REST APIs", "node-validation": "Input validation and error handling",
    "node-auth": "Authentication and API security", "node-data": "Database access and persistence",
    "node-testing": "npm, testing and debugging",
    "html-document": "Semantic elements and document structure", "html-forms": "Forms, inputs and browser validation",
    "html-accessibility": "Accessibility, landmarks and keyboard use", "html-media": "Links, images, tables and media",
    "css-cascade": "Selectors, cascade and specificity", "css-box": "Box model, sizing and positioning",
    "css-layout": "Flexbox, Grid and layout", "css-responsive": "Responsive design and media queries",
    "css-visual": "Typography, colors, transitions and animation", "css-accessibility": "Responsive accessibility and reduced motion",
    "js-types": "Variables, types and coercion", "js-functions": "Functions, scope and closures",
    "js-arrays": "Arrays, objects and collection methods", "js-dom": "DOM, events and browser APIs",
    "js-async": "Promises, async/await and fetch", "js-errors": "Exceptions, debugging and error handling",
    "js-modules": "Modules, packages and browser storage",
    "ts-types": "Primitive, object and literal types", "ts-unions": "Union types, narrowing and type guards",
    "ts-interfaces": "Interfaces, aliases and structural typing", "ts-generics": "Generics and reusable types",
    "ts-react": "Typed React props, events and hooks", "ts-config": "Strict mode and TypeScript configuration",
    "react-components": "Components, JSX and props", "react-state": "State, events and rendering",
    "react-hooks": "Hooks, effects and cleanup", "react-forms": "Forms, validation and controlled inputs",
    "react-lists": "Lists, keys and conditional rendering", "react-routing": "Routing and navigation",
    "react-context": "Context and shared state", "react-performance": "Performance, accessibility and testing",
    "sql-basics": "SELECT, filtering, sorting and NULL", "sql-joins": "INNER/LEFT joins and join cardinality",
    "sql-aggregate": "GROUP BY, aggregates and HAVING", "sql-subqueries": "Subqueries and common table expressions",
    "sql-window": "Window functions and ranking", "sql-schema": "Schema design, keys and normalization",
    "sql-indexes": "Indexes and query plans", "sql-transactions": "Transactions, ACID and isolation",
    "sqlite-storage": "SQLite data types, constraints and files", "sqlite-indexes": "SQLite indexes and query plans",
    "sqlite-transactions": "SQLite transactions, locking and concurrency", "sqlite-backup": "SQLite backups and migrations",
    "pg-types": "PostgreSQL types, constraints and JSONB", "pg-query": "Joins, CTEs and window queries",
    "pg-indexes": "Indexes, EXPLAIN and query tuning", "pg-transactions": "Transactions, isolation and locks",
    "pg-schema": "Schema design, migrations and permissions",
    "mongo-model": "Documents, embedding and references", "mongo-query": "Filters, projections and aggregation",
    "mongo-indexes": "Indexes and explain plans", "mongo-atomic": "Atomic updates and concurrency",
    "mongo-schema": "Validation, schema evolution and transactions",
    "linux-shell": "Shell commands, processes and permissions", "linux-env": "Environment variables and secrets",
    "linux-network": "Ports, firewall and service networking", "linux-logs": "Logs, services and troubleshooting",
    "docker-images": "Images, layers and Dockerfiles", "docker-runtime": "Containers, ports and environment",
    "docker-storage": "Volumes, networks and persistent data", "docker-security": "Build efficiency and container security",
    "cicd-pipeline": "Build, test and deployment pipelines", "cicd-secrets": "Secrets, environments and approvals",
    "cicd-strategy": "Deployment strategies, rollback and migrations", "cicd-monitoring": "Health checks, logs and monitoring",
    "cloud-compute": "Compute, containers and serverless", "cloud-network": "Networking, IAM and access control",
    "cloud-storage": "Object storage and managed databases", "cloud-reliability": "Availability, scaling and monitoring",
    "sd-requirements": "Requirements, capacity and trade-offs", "sd-apis": "API boundaries and contracts",
    "sd-data": "Data models and storage choices", "sd-scaling": "Load balancing and horizontal scaling",
    "sd-caching": "Caching, TTL and invalidation", "sd-queues": "Queues, retries and idempotency",
    "sd-reliability": "Failure handling and reliability", "sd-security": "Security and observability",
    "net-http": "HTTP methods, status codes and headers", "net-dns": "DNS, domains and routing",
    "net-tcp": "TCP/IP, ports and connection lifecycle", "net-tls": "TLS, certificates and HTTPS",
    "net-proxy": "Proxies, gateways and load balancers", "net-debug": "Timeouts, firewalls and network debugging",
    "git-basics": "Working tree, staging and commits", "git-branches": "Branches, merge and rebase",
    "git-conflicts": "Conflict resolution and code review", "git-history": "Reset, revert, cherry-pick and history",
    "git-remote": "Remotes, fetch, pull and push", "git-release": "Tags, releases and collaboration",
    "mobile-components": "Screens, components and UI lifecycle", "mobile-state": "UI state and background work",
    "mobile-networking": "API calls, connectivity and offline handling", "mobile-storage": "Local storage and data persistence",
    "mobile-testing": "Device testing, accessibility and release readiness",
};

# Topic IDs shown in the UI map to a curated local fallback question bank.
INTERVIEW_TOPIC_BANKS = {
    **{topic: [bank] for topic, bank in {
        "py-basics": "python-basics", "py-control-flow": "python-basics", "py-functions": "python-basics",
        "py-collections": "python-collections", "py-comprehensions": "python-collections", "py-iterators": "python-collections",
        "py-oop": "python-oop", "py-modules": "python-oop", "py-errors-files": "python-errors-files", "py-api-testing": "python-errors-files",
        "fastapi-routing": "fastapi-api", "fastapi-models": "backend-validation", "fastapi-dependencies": "fastapi-api", "fastapi-async": "fastapi-api", "fastapi-security": "backend-auth", "fastapi-database": "database-design", "fastapi-errors": "backend-validation", "fastapi-testing": "fastapi-api",
        "django-models": "database-design", "django-views": "fastapi-api", "django-templates": "backend-validation", "django-rest": "fastapi-api", "django-auth": "backend-auth", "django-admin": "backend-validation",
        "flask-app": "fastapi-api", "flask-requests": "backend-validation", "flask-templates": "backend-validation", "flask-extensions": "database-design", "flask-security": "backend-auth", "flask-testing": "fastapi-api",
        "node-runtime": "javascript", "node-async": "javascript", "node-express": "fastapi-api", "node-validation": "backend-validation", "node-auth": "backend-auth", "node-data": "database-design", "node-testing": "javascript",
        "html-document": "html-css", "html-forms": "html-css", "html-accessibility": "html-css", "html-media": "html-css",
        "css-cascade": "html-css", "css-box": "html-css", "css-layout": "html-css", "css-responsive": "html-css", "css-visual": "html-css", "css-accessibility": "html-css",
        "js-types": "javascript", "js-functions": "javascript", "js-arrays": "javascript", "js-dom": "javascript", "js-async": "javascript", "js-errors": "javascript", "js-modules": "javascript",
        "ts-types": "javascript", "ts-unions": "javascript", "ts-interfaces": "javascript", "ts-generics": "javascript", "ts-react": "react", "ts-config": "javascript",
        "react-components": "react", "react-state": "react", "react-hooks": "react", "react-forms": "react", "react-lists": "react", "react-routing": "react", "react-context": "react", "react-performance": "react",
        "sql-basics": "sql-fundamentals", "sql-joins": "sql-joins", "sql-aggregate": "sql-joins", "sql-subqueries": "sql-joins", "sql-window": "sql-joins", "sql-schema": "database-design", "sql-indexes": "database-design", "sql-transactions": "database-design",
        "sqlite-storage": "sql-fundamentals", "sqlite-indexes": "database-design", "sqlite-transactions": "database-design", "sqlite-backup": "database-design",
        "pg-types": "database-design", "pg-query": "sql-joins", "pg-indexes": "database-design", "pg-transactions": "database-design", "pg-schema": "database-design",
        "mongo-model": "mongodb", "mongo-query": "mongodb", "mongo-indexes": "mongodb", "mongo-atomic": "mongodb", "mongo-schema": "mongodb",
        "linux-shell": "deployment-config", "linux-env": "deployment-config", "linux-network": "networking", "linux-logs": "deployment-config",
        "docker-images": "docker", "docker-runtime": "docker", "docker-storage": "docker", "docker-security": "docker",
        "cicd-pipeline": "ci-cd", "cicd-secrets": "ci-cd", "cicd-strategy": "ci-cd", "cicd-monitoring": "ci-cd",
        "cloud-compute": "ci-cd", "cloud-network": "deployment-config", "cloud-storage": "ci-cd", "cloud-reliability": "ci-cd",
        "sd-requirements": "system-design", "sd-apis": "fastapi-api", "sd-data": "database-design", "sd-scaling": "system-design", "sd-caching": "system-design", "sd-queues": "system-design", "sd-reliability": "system-design", "sd-security": "system-design",
        "net-http": "networking", "net-dns": "networking", "net-tcp": "networking", "net-tls": "networking", "net-proxy": "networking", "net-debug": "networking",
        "git-basics": "git-everyday", "git-branches": "git-branches", "git-conflicts": "git-conflicts", "git-history": "git-branches", "git-remote": "git-everyday", "git-release": "git-everyday",
    }.items()},
    "html-document": ["html-css"], "html-forms": ["html-css"], "html-accessibility": ["html-css"], "html-media": ["html-css"],
    "mobile-components": ["mobile-development"], "mobile-state": ["mobile-development"], "mobile-networking": ["mobile-development"], "mobile-storage": ["mobile-development"], "mobile-testing": ["mobile-development"],
}

INTERVIEW_AREAS = {
    "backend": {"label": "Backend", "technologies": [
        {"id": "python", "label": "Python", "bank_topics": ["py-basics", "py-control-flow", "py-functions", "py-collections", "py-comprehensions", "py-iterators", "py-oop", "py-modules", "py-errors-files", "py-api-testing"]},
        {"id": "fastapi", "label": "FastAPI", "bank_topics": ["fastapi-routing", "fastapi-models", "fastapi-dependencies", "fastapi-async", "fastapi-security", "fastapi-database", "fastapi-errors", "fastapi-testing"]},
        {"id": "django", "label": "Django", "bank_topics": ["django-models", "django-views", "django-templates", "django-rest", "django-auth", "django-admin"]},
        {"id": "flask", "label": "Flask", "bank_topics": ["flask-app", "flask-requests", "flask-templates", "flask-extensions", "flask-security", "flask-testing"]},
        {"id": "nodejs", "label": "Node.js", "bank_topics": ["node-runtime", "node-async", "node-express", "node-validation", "node-auth", "node-data", "node-testing"]},
    ]},
    "frontend": {"label": "Frontend", "technologies": [
        {"id": "html", "label": "HTML", "bank_topics": ["html-document", "html-forms", "html-accessibility", "html-media"]},
        {"id": "css", "label": "CSS", "bank_topics": ["css-cascade", "css-box", "css-layout", "css-responsive", "css-visual", "css-accessibility"]},
        {"id": "javascript", "label": "JavaScript", "bank_topics": ["js-types", "js-functions", "js-arrays", "js-dom", "js-async", "js-errors", "js-modules"]},
        {"id": "typescript", "label": "TypeScript", "bank_topics": ["ts-types", "ts-unions", "ts-interfaces", "ts-generics", "ts-react", "ts-config"]},
        {"id": "react", "label": "React", "bank_topics": ["react-components", "react-state", "react-hooks", "react-forms", "react-lists", "react-routing", "react-context", "react-performance"]},
    ]},
    "mobile": {"label": "Mobile development", "technologies": [
        {"id": "kotlin", "label": "Kotlin / Android", "bank_topics": ["mobile-components", "mobile-state", "mobile-networking", "mobile-storage", "mobile-testing"]},
        {"id": "java-android", "label": "Java / Android", "bank_topics": ["mobile-components", "mobile-state", "mobile-networking", "mobile-storage", "mobile-testing"]},
        {"id": "swift", "label": "Swift / iOS", "bank_topics": ["mobile-components", "mobile-state", "mobile-networking", "mobile-storage", "mobile-testing"]},
        {"id": "flutter", "label": "Flutter", "bank_topics": ["mobile-components", "mobile-state", "mobile-networking", "mobile-storage", "mobile-testing"]},
        {"id": "react-native", "label": "React Native", "bank_topics": ["mobile-components", "mobile-state", "mobile-networking", "mobile-storage", "mobile-testing"]},
    ]},
    "database": {"label": "Database", "technologies": [
        {"id": "sql", "label": "SQL", "bank_topics": ["sql-basics", "sql-joins", "sql-aggregate", "sql-subqueries", "sql-window", "sql-schema", "sql-indexes", "sql-transactions"]},
        {"id": "sqlite", "label": "SQLite", "bank_topics": ["sqlite-storage", "sql-basics", "sql-joins", "sqlite-indexes", "sqlite-transactions", "sqlite-backup"]},
        {"id": "postgresql", "label": "PostgreSQL", "bank_topics": ["pg-types", "pg-query", "sql-joins", "pg-indexes", "pg-transactions", "pg-schema"]},
        {"id": "mongodb", "label": "MongoDB", "bank_topics": ["mongo-model", "mongo-query", "mongo-indexes", "mongo-atomic", "mongo-schema"]},
    ]},
    "deployment": {"label": "Deployment & operations", "technologies": [
        {"id": "linux", "label": "Linux & environment setup", "bank_topics": ["linux-shell", "linux-env", "linux-network", "linux-logs"]},
        {"id": "docker", "label": "Docker", "bank_topics": ["docker-images", "docker-runtime", "docker-storage", "docker-security"]},
        {"id": "cicd", "label": "CI/CD", "bank_topics": ["cicd-pipeline", "cicd-secrets", "cicd-strategy", "cicd-monitoring"]},
        {"id": "cloud", "label": "AWS / cloud basics", "bank_topics": ["cloud-compute", "cloud-network", "cloud-storage", "cloud-reliability"]},
    ]},
    "system-design": {"label": "System design", "technologies": [
        {"id": "api-design", "label": "API design", "bank_topics": ["sd-requirements", "sd-apis", "sd-data", "sd-security"]},
        {"id": "caching", "label": "Caching", "bank_topics": ["sd-caching", "sd-scaling", "sd-reliability"]},
        {"id": "queues", "label": "Queues & background jobs", "bank_topics": ["sd-queues", "sd-reliability", "sd-scaling"]},
        {"id": "scalability", "label": "Scalability & reliability", "bank_topics": ["sd-scaling", "sd-caching", "sd-reliability", "sd-data"]},
    ]},
    "networking": {"label": "Networking", "technologies": [
        {"id": "http", "label": "HTTP / HTTPS", "bank_topics": ["net-http", "net-tls", "net-proxy", "net-debug"]},
        {"id": "dns", "label": "DNS & routing", "bank_topics": ["net-dns", "net-debug", "net-proxy"]},
        {"id": "tcp-ip", "label": "TCP/IP", "bank_topics": ["net-tcp", "net-debug", "net-proxy"]},
        {"id": "tls", "label": "TLS & certificates", "bank_topics": ["net-tls", "net-http", "net-debug"]},
    ]},
    "git": {"label": "Version control (Git)", "technologies": [
        {"id": "git", "label": "Git", "bank_topics": ["git-basics", "git-branches", "git-conflicts", "git-history", "git-remote", "git-release"]},
    ]},
}

# Career-role filters for interview practice. Each role lists only the areas and
# technologies that make sense for that path, in the order shown in the UI.
INTERVIEW_ROLE_OPTIONS = {
    "python-developer": {"backend": ["python", "fastapi", "django", "flask"], "database": ["sql", "sqlite", "postgresql"], "git": ["git"], "deployment": ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], "networking": ["http", "tcp-ip", "tls"]},
    "data-analyst": {"database": ["sql", "sqlite", "postgresql", "mongodb"], "backend": ["python"], "git": ["git"]},
    "frontend-developer": {"frontend": ["html", "css", "javascript", "typescript", "react"], "git": ["git"], "deployment": ["linux", "docker", "cicd", "cloud"], "networking": ["http", "tls"]},
    "backend-developer": {"backend": ["python", "fastapi", "django", "flask", "nodejs"], "database": ["sql", "sqlite", "postgresql", "mongodb"], "git": ["git"], "deployment": ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], "networking": ["http", "tcp-ip", "tls"]},
    "nodejs-developer": {"backend": ["nodejs"], "database": ["sql", "postgresql", "mongodb"], "git": ["git"], "deployment": ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], "networking": ["http", "tcp-ip", "tls"]},
    "full-stack-developer": {"frontend": ["html", "css", "javascript", "typescript", "react"], "backend": ["python", "fastapi", "django", "flask", "nodejs"], "database": ["sql", "postgresql", "mongodb"], "git": ["git"], "deployment": ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "caching", "queues", "scalability"], "networking": ["http", "tcp-ip", "tls"]},
    "cloud-engineer": {"deployment": ["linux", "docker", "cicd", "cloud"], "networking": ["http", "dns", "tcp-ip", "tls"], "system-design": ["api-design", "caching", "queues", "scalability"], "git": ["git"], "backend": ["python"]},
    "devops-engineer": {"deployment": ["linux", "docker", "cicd", "cloud"], "networking": ["http", "dns", "tcp-ip", "tls"], "system-design": ["caching", "queues", "scalability"], "git": ["git"], "backend": ["python"]},
    "system-administrator": {"deployment": ["linux", "docker", "cloud"], "networking": ["http", "dns", "tcp-ip", "tls"], "git": ["git"]},
    "data-scientist": {"backend": ["python"], "database": ["sql", "postgresql", "mongodb"], "git": ["git"], "deployment": ["linux", "cloud"]},
    "machine-learning-engineer": {"backend": ["python"], "database": ["sql", "postgresql"], "deployment": ["linux", "docker", "cicd", "cloud"], "system-design": ["api-design", "queues", "scalability"], "git": ["git"]},
    "deep-learning-engineer": {"backend": ["python"], "database": ["sql", "postgresql"], "deployment": ["linux", "docker", "cloud"], "system-design": ["api-design", "queues", "scalability"], "git": ["git"]},
    "nlp-engineer": {"backend": ["python", "fastapi"], "database": ["sql", "postgresql"], "deployment": ["linux", "docker", "cloud"], "system-design": ["api-design", "queues", "scalability"], "git": ["git"]},
    "android-developer": {"mobile": ["kotlin", "java-android"], "git": ["git"], "deployment": ["linux", "cicd"]},
    "ios-developer": {"mobile": ["swift"], "git": ["git"], "deployment": ["linux", "cicd"]},
    "cross-platform-developer": {"mobile": ["flutter", "react-native"], "git": ["git"], "deployment": ["linux", "cicd", "cloud"], "backend": ["nodejs", "python"]},
    "cybersecurity-analyst": {"networking": ["http", "dns", "tcp-ip", "tls"], "deployment": ["linux", "cloud"], "backend": ["python"], "git": ["git"]},
    "database-engineer": {"database": ["sql", "sqlite", "postgresql", "mongodb"], "backend": ["python"], "deployment": ["linux", "docker", "cloud"], "networking": ["tcp-ip", "tls"], "git": ["git"]},
    "automation-engineer": {"backend": ["python"], "deployment": ["linux", "docker", "cicd"], "git": ["git"], "networking": ["http"]},
    "ethical-hacker": {"networking": ["http", "dns", "tcp-ip", "tls"], "deployment": ["linux"], "backend": ["python"], "git": ["git"]},
    "network-security-engineer": {"networking": ["http", "dns", "tcp-ip", "tls"], "deployment": ["linux", "cloud"], "system-design": ["api-design"], "git": ["git"]},
    "web-application-security-engineer": {"backend": ["python", "fastapi", "django", "flask", "nodejs"], "networking": ["http", "tls"], "system-design": ["api-design"], "git": ["git"]},
    "sql-developer": {"database": ["sql", "sqlite", "postgresql"], "backend": ["python"], "git": ["git"]},
    "nosql-database-engineer": {"database": ["mongodb"], "backend": ["python", "nodejs"], "deployment": ["linux", "docker", "cloud"], "git": ["git"]},
    "shell-scripting-engineer": {"deployment": ["linux"], "networking": ["http", "tcp-ip"], "git": ["git"]},
    "test-automation-engineer": {"backend": ["python", "nodejs"], "frontend": ["javascript", "typescript"], "git": ["git"], "deployment": ["linux", "cicd"]},
}


def questions_for_role(role_id):
    questions = []
    fallback_banks = {
        "backend": "python", "database": "sql", "deployment": "git",
        "system_design": "problem_solving", "networking": "problem_solving",
        "cloud": "statistics", "data_science": "statistics", "mobile": "javascript",
        "cybersecurity": "problem_solving", "automation": "python",
    }
    for skill in ROLES[role_id]["skills"]:
        bank = QUESTION_BANK.get(skill, QUESTION_BANK[fallback_banks.get(skill, "problem_solving")])
        for index, (question, options, correct, explanation) in enumerate(bank):
            questions.append({"id": f"{skill}-{index}", "skill": skill, "question": question, "options": options, "correct": correct, "explanation": explanation})
    return questions
