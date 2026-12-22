"""Study-domain catalogue used to configure topic-based MCQ assessments."""


def _technology(technology_id, label, skill, topics):
    return {
        "id": technology_id,
        "label": label,
        "skill": skill,
        "fallback_skill": skill if skill in {"python", "sql", "git", "problem_solving", "javascript", "react", "statistics", "html_css"} else {
            "python" if skill == "backend" else "sql" if skill == "database" else "git" if skill == "deployment" else "statistics" if skill in {"cloud", "data_science"} else "networking" if skill == "cybersecurity" else "javascript" if skill == "mobile" else "python" if skill == "automation" else "problem_solving"
        },
        "topics": [{"id": f"{technology_id}-topic-{index + 1}", "label": topic} for index, topic in enumerate(topics)],
    }


ASSESSMENT_DOMAINS = {
    "web-development": {
        "label": "Web Development",
        "tracks": [
            {"id": "backend", "label": "Backend", "technologies": [
                _technology("python", "Python", "python", ["Variables, data types and operators", "Conditions and loops", "Functions, scope and arguments", "Lists, tuples, sets and dictionaries", "Comprehensions and generators", "Object-oriented programming", "Exceptions and file handling", "Modules, packages and virtual environments", "REST APIs and HTTP", "Testing and debugging"]),
                _technology("java", "Java", "backend", ["Types, variables and operators", "Conditions, loops and methods", "Classes, objects and interfaces", "Collections and generics", "Exceptions and resource handling", "Streams and lambdas", "Concurrency basics", "JVM, packages and build tools", "REST APIs and testing"]),
                _technology("spring-boot", "Java + Spring Boot", "backend", ["Dependency injection and application context", "Controllers, routes and REST APIs", "Request validation and exception handling", "JPA entities and repositories", "Authentication and authorization", "Configuration and profiles", "Testing and production health checks"]),
                _technology("csharp", "C#", "backend", ["Types, variables and control flow", "Methods, classes and interfaces", "Collections, LINQ and generics", "Exceptions and async/await", "Dependency injection", "Unit testing and debugging", "Packages and project structure"]),
                _technology("dotnet", "C# + ASP.NET Core", "backend", ["Middleware and request pipeline", "Controllers, Minimal APIs and routing", "Model binding and validation", "Entity Framework Core and migrations", "Dependency injection and configuration", "Authentication and authorization", "Testing, logging and deployment"]),
                _technology("php", "PHP", "backend", ["Types, variables and control structures", "Functions, arrays and namespaces", "Composer and package management", "HTTP requests and responses", "Database access and prepared statements", "Sessions and security", "Testing and error handling"]),
                _technology("laravel", "PHP + Laravel", "backend", ["Routes, controllers and middleware", "Eloquent models and relationships", "Validation and form requests", "Migrations and database transactions", "Authentication and authorization", "Queues, cache and events", "Feature tests and deployment"]),
                _technology("go", "Go", "backend", ["Types, functions and control flow", "Structs, interfaces and methods", "Slices, maps and error handling", "Goroutines and channels", "HTTP handlers and middleware", "Modules and dependency management", "Testing and profiling"]),
                _technology("gin", "Go + Gin", "backend", ["Routes, handlers and groups", "Binding and request validation", "Middleware and error responses", "Database integration", "Authentication and security", "Testing and configuration", "Graceful shutdown and deployment"]),
                _technology("ruby", "Ruby", "backend", ["Objects, methods and blocks", "Arrays, hashes and enumerables", "Modules and mixins", "Exceptions and file handling", "Gems and Bundler", "Testing and debugging", "HTTP and database basics"]),
                _technology("rails", "Ruby on Rails", "backend", ["MVC request flow and routes", "Active Record and associations", "Migrations and validations", "Controllers, views and APIs", "Authentication and security", "Background jobs and caching", "Testing and deployment"]),
                _technology("nodejs", "Node.js", "backend", ["Node runtime, modules and event loop", "Express routes and middleware", "Promises and async/await", "REST API design", "Input validation and errors", "Authentication and API security", "Database access", "Testing and debugging"]),
                _technology("express", "Node.js + Express", "backend", ["Routes and HTTP methods", "Middleware order and error handling", "Request validation and REST responses", "Authentication and API security", "Database integration", "Testing and debugging", "Configuration and deployment"]),
                _technology("nestjs", "Node.js + NestJS", "backend", ["Modules, controllers and providers", "Dependency injection", "Decorators and DTO validation", "Guards, pipes and interceptors", "Database integration", "Testing and configuration", "Authentication and deployment"]),
                _technology("django", "Django", "backend", ["Models, ORM and migrations", "URLs, views and request lifecycle", "Forms and validation", "Django REST Framework", "Authentication and permissions", "Admin and management commands", "Testing and deployment"]),
                _technology("flask", "Flask", "backend", ["App factory and routes", "Requests, responses and errors", "Blueprints and extensions", "Templates and forms", "Database integration", "Sessions and authentication", "Configuration and testing"]),
            ]},
            {"id": "frontend", "label": "Frontend", "technologies": [
                _technology("html", "HTML", "html_css", ["Semantic elements and document structure", "Forms and browser validation", "Accessibility and keyboard navigation", "Links, images, tables and media"]),
                _technology("css", "CSS", "html_css", ["Selectors, cascade and specificity", "Box model and positioning", "Flexbox and Grid", "Responsive design and media queries", "Typography, colors and transitions", "Accessibility and reduced motion"]),
                _technology("javascript", "JavaScript", "javascript", ["Variables, types and coercion", "Functions, scope and closures", "Arrays, objects and methods", "DOM and browser events", "Promises, async/await and fetch", "Modules and browser storage", "Errors, testing and debugging"]),
                _technology("typescript", "TypeScript", "javascript", ["Primitive and object types", "Interfaces and type aliases", "Unions and narrowing", "Generics and reusable types", "Async code and API types", "Compiler configuration and strict mode", "Testing and debugging"]),
                _technology("react", "React", "react", ["Components, JSX and props", "State, events and rendering", "Hooks and effect cleanup", "Forms and validation", "Lists and keys", "Routing and navigation", "Context and shared state", "Performance, accessibility and testing"]),
                _technology("angular", "Angular", "javascript", ["Components, templates and directives", "TypeScript and dependency injection", "Services and RxJS observables", "Routing and forms", "HTTP client and API integration", "Change detection and lifecycle", "Testing and accessibility"]),
                _technology("vue", "Vue", "javascript", ["Templates and directives", "Components and props", "Reactivity and computed values", "Events and forms", "Composition API and lifecycle", "Vue Router", "State management and testing"]),
                _technology("svelte", "Svelte", "javascript", ["Components and markup", "Reactivity and state", "Props, events and bindings", "Stores and shared state", "Routing and data loading", "Forms and API calls", "Testing and production builds"]),
            ]},
            {"id": "full-stack", "label": "Full Stack", "technologies": [
                _technology("mern", "MERN (MongoDB, Express, React, Node.js)", "backend", ["MERN architecture and request flow", "React frontend to REST API", "Express routes and validation", "MongoDB data modelling", "Authentication and authorization", "Error handling and security", "Testing and deployment"]),
                _technology("mean", "MEAN (MongoDB, Express, Angular, Node.js)", "backend", ["MEAN architecture and request flow", "Angular to REST API integration", "Express routes and middleware", "MongoDB schemas and queries", "Authentication and authorization", "Testing and deployment"]),
                _technology("mevn", "MEVN (MongoDB, Express, Vue, Node.js)", "backend", ["MEVN architecture and request flow", "Vue frontend to REST API", "Express routes and validation", "MongoDB data modelling", "Authentication and security", "Testing and deployment"]),
                _technology("pern", "PERN (PostgreSQL, Express, React, Node.js)", "backend", ["PERN architecture and request flow", "React to Express API integration", "PostgreSQL schema and queries", "Authentication and authorization", "Transactions and validation", "Testing and deployment"]),
                _technology("django-react", "Django + React", "backend", ["Frontend and backend responsibilities", "React to Django REST integration", "API validation and serialization", "Authentication and CORS", "Database models and migrations", "Testing and deployment"]),
                _technology("spring-react", "Spring Boot + React", "backend", ["React client and Spring API boundaries", "REST controllers and DTO validation", "JPA persistence and migrations", "Authentication and CORS", "Testing across frontend and backend", "Build and deployment"]),
                _technology("dotnet-react", "ASP.NET Core + React", "backend", ["React client and ASP.NET API boundaries", "Controllers, routing and validation", "Entity Framework Core persistence", "Authentication and CORS", "Integration testing", "Build and deployment"]),
                _technology("laravel-vue", "Laravel + Vue", "backend", ["Laravel API and Vue client flow", "Routes, controllers and validation", "Eloquent data and migrations", "Authentication and CSRF", "Frontend and API testing", "Build and deployment"]),
            ]},
        ],
    },
    "cloud-devops": {
        "label": "Cloud & DevOps",
        "tracks": [
            {"id": "cloud-computing", "label": "Cloud Computing", "technologies": [
                _technology("aws", "AWS", "cloud", ["Compute: EC2, containers and serverless", "IAM roles and least privilege", "VPC, subnets and security groups", "Object storage and databases", "Monitoring, scaling and reliability", "Cost and deployment basics"]),
                _technology("azure", "Azure", "cloud", ["Virtual machines and App Service", "Microsoft Entra ID and RBAC", "Virtual networks and security groups", "Storage and managed databases", "Monitoring and autoscaling", "Deployment and cost basics"]),
                _technology("gcp", "Google Cloud (GCP)", "cloud", ["Compute Engine, Cloud Run and functions", "IAM and service accounts", "VPC networks and firewall rules", "Cloud Storage and managed databases", "Monitoring and scaling", "Deployment and cost basics"]),
            ]},
            {"id": "devops", "label": "DevOps", "technologies": [
                _technology("docker", "Docker", "deployment", ["Images, layers and Dockerfiles", "Containers, ports and environment variables", "Volumes and networks", "Compose and multi-service apps", "Image security and build efficiency"]),
                _technology("kubernetes", "Kubernetes", "deployment", ["Pods, deployments and replicas", "Services and ingress", "ConfigMaps and secrets", "Probes, scaling and resource limits", "Rollouts and troubleshooting"]),
                _technology("cicd", "CI/CD", "deployment", ["Build, test and deployment pipelines", "GitHub Actions workflow basics", "Secrets, environments and approvals", "Deployment strategies and rollback", "Health checks and monitoring"]),
            ]},
            {"id": "system-administration", "label": "System Administration", "technologies": [
                _technology("linux-admin", "Linux Administration", "deployment", ["Shell commands, files and permissions", "Users, processes and services", "Environment variables and secrets", "Ports, firewall and networking", "Logs, backups and troubleshooting"]),
            ]},
        ],
    },
    "data-science-ai": {
        "label": "Data Science & AI",
        "tracks": [
            {"id": "data-science", "label": "Data Science", "technologies": [
                _technology("pandas", "Pandas", "data_science", ["Series and DataFrames", "Loading and inspecting data", "Filtering, grouping and aggregation", "Missing values and duplicates", "Joins and reshaping", "Time series and data cleaning"]),
                _technology("numpy", "NumPy", "data_science", ["Arrays, shapes and dtypes", "Indexing and slicing", "Vectorization and broadcasting", "Aggregation and axis", "Random numbers and reproducibility"]),
                _technology("matplotlib", "Matplotlib", "data_science", ["Figure and axes", "Line, bar and scatter plots", "Labels, legends and scales", "Subplots and layout", "Choosing clear visualizations"]),
            ]},
            {"id": "machine-learning", "label": "Machine Learning", "technologies": [
                _technology("scikit-learn", "Scikit-learn", "data_science", ["Train/test split and leakage", "Preprocessing and pipelines", "Classification and regression", "Metrics and cross-validation", "Feature engineering and model selection"]),
                _technology("tensorflow", "TensorFlow", "data_science", ["Tensors and computation graphs", "Keras model and training loop", "Loss functions and optimizers", "Validation and overfitting", "Saving and serving a model"]),
            ]},
            {"id": "deep-learning", "label": "Deep Learning", "technologies": [
                _technology("pytorch", "PyTorch", "data_science", ["Tensors and autograd", "Datasets and DataLoaders", "Model, loss and optimizer", "Training and evaluation modes", "GPU use and reproducibility"]),
                _technology("cnn", "CNNs", "data_science", ["Convolution and receptive fields", "Kernels, stride and padding", "Pooling and feature maps", "Image classification workflow", "Overfitting and augmentation"]),
                _technology("rnn", "RNNs", "data_science", ["Sequence inputs and hidden state", "Vanishing and exploding gradients", "LSTM and GRU gates", "Sequence batching and padding", "When to use recurrent models"]),
            ]},
            {"id": "nlp", "label": "Natural Language Processing (NLP)", "technologies": [
                _technology("nlp-core", "NLP (Natural Language Processing)", "data_science", ["Text cleaning and normalization", "Tokenization and vocabulary", "Embeddings and semantic similarity", "Attention and transformers", "Text classification and evaluation", "Bias, privacy and responsible use"]),
            ]},
        ],
    },
    "mobile-development": {
        "label": "Mobile Development",
        "tracks": [
            {"id": "android", "label": "Android", "technologies": [
                _technology("kotlin", "Kotlin", "mobile", ["Null safety and data classes", "Functions, collections and coroutines", "Android activity lifecycle", "Compose UI and state", "Navigation and persistence", "Testing and debugging"]),
                _technology("java-android", "Java", "mobile", ["Classes, interfaces and collections", "Exceptions and generics", "Android activity lifecycle", "Layouts and UI events", "Threads and background work", "Testing and debugging"]),
            ]},
            {"id": "ios", "label": "iOS", "technologies": [
                _technology("swift", "Swift", "mobile", ["Types, optionals and control flow", "Structs, classes and protocols", "SwiftUI views and state", "Navigation and data flow", "Concurrency and async/await", "Testing and app lifecycle"]),
            ]},
            {"id": "cross-platform", "label": "Cross-platform", "technologies": [
                _technology("flutter", "Flutter", "mobile", ["Dart basics and null safety", "Widgets and layout", "State management", "Navigation and deep links", "Networking and persistence", "Testing and release builds"]),
                _technology("react-native", "React Native", "mobile", ["Components and native primitives", "Props, state and hooks", "Navigation and screens", "Platform-specific code", "Networking and storage", "Testing and performance"]),
            ]},
        ],
    },
    "cybersecurity": {
        "label": "Cybersecurity",
        "tracks": [
            {"id": "ethical-hacking", "label": "Ethical Hacking", "technologies": [
                _technology("ethical-hacking", "Authorized Security Testing", "cybersecurity", ["Permission, scope and rules of engagement", "Reconnaissance concepts", "Vulnerability identification and prioritization", "Safe test environments and evidence", "Reporting, remediation and retesting"]),
            ]},
            {"id": "network-security", "label": "Network Security", "technologies": [
                _technology("network-defense", "Network Defense", "cybersecurity", ["Network segmentation and trust boundaries", "Firewalls and access control", "TLS, certificates and secure protocols", "Monitoring and intrusion indicators", "Incident response and hardening"]),
            ]},
            {"id": "web-app-security", "label": "Web Application Security", "technologies": [
                _technology("web-security", "Web Security (OWASP concepts)", "cybersecurity", ["Input validation and injection prevention", "Authentication and session security", "Authorization and access control", "CSRF, XSS and secure headers", "Secrets, dependencies and threat modelling", "Safe testing and remediation"]),
            ]},
        ],
    },
    "database": {
        "label": "Database",
        "tracks": [
            {"id": "sql", "label": "SQL", "technologies": [
                _technology("mysql", "MySQL", "sql", ["SELECT, filtering, sorting and NULL", "Joins and result cardinality", "Grouping, aggregates and HAVING", "Subqueries and CTEs", "Indexes and query plans", "Transactions and isolation", "Schema design and normalization"]),
                _technology("postgresql", "PostgreSQL", "sql", ["SELECT, filtering and NULL", "Joins, CTEs and window queries", "JSONB and PostgreSQL types", "Indexes and EXPLAIN", "Transactions, isolation and locks", "Schema migrations and permissions"]),
            ]},
            {"id": "nosql", "label": "NoSQL", "technologies": [
                _technology("mongodb", "MongoDB", "database", ["Documents, embedding and references", "Filters, projections and aggregation", "Indexes and explain plans", "Atomic updates and concurrency", "Validation and schema evolution"]),
                _technology("redis", "Redis", "database", ["Strings, hashes, lists and sets", "Key expiry and eviction policies", "Caching patterns and invalidation", "Atomic commands and transactions", "Persistence, replication and security"]),
            ]},
        ],
    },
    "automation-scripting": {
        "label": "Automation & Scripting",
        "tracks": [
            {"id": "python-automation", "label": "Python Automation", "technologies": [
                _technology("python-automation", "Python", "python", ["Files, paths and CSV/JSON", "HTTP requests and APIs", "Scheduling and command-line arguments", "Logging, retries and error handling", "Virtual environments and dependencies", "Unit testing and safe automation"]),
            ]},
            {"id": "shell-scripting", "label": "Shell Scripting", "technologies": [
                _technology("bash", "Bash", "deployment", ["Variables, quoting and exit codes", "Pipes, redirection and text tools", "Conditionals, loops and functions", "Files, permissions and processes", "Safe scripts and error handling"]),
                _technology("powershell", "PowerShell", "deployment", ["Cmdlets, objects and pipelines", "Variables, arrays and hashtables", "Functions, loops and conditions", "Files, processes and remoting", "Error handling and execution policy"]),
            ]},
            {"id": "test-automation", "label": "Test Automation", "technologies": [
                _technology("pytest", "pytest", "automation", ["Test functions and assertions", "Fixtures and parametrization", "Mocks and isolated tests", "API and database tests", "Coverage and CI integration"]),
                _technology("selenium", "Selenium", "automation", ["Locators and stable selectors", "Waits and synchronization", "Browser actions and page objects", "Test isolation and flaky tests", "Cross-browser execution"]),
                _technology("playwright", "Playwright", "automation", ["Locators and auto-waiting", "Browser contexts and fixtures", "Assertions and trace viewer", "API and end-to-end tests", "CI execution and debugging"]),
            ]},
        ],
    },
}


def validate_assessment_selection(area, track, technology, focus_topic=None):
    domain = ASSESSMENT_DOMAINS.get(area)
    if not domain:
        return None, None, None, None
    selected_track = next((item for item in domain["tracks"] if item["id"] == track), None)
    if not selected_track:
        return None, None, None, None
    selected_technology = next((item for item in selected_track["technologies"] if item["id"] == technology), None)
    if not selected_technology:
        return None, None, None, None
    selected_topic = next((item for item in selected_technology["topics"] if item["id"] == focus_topic), None) if focus_topic else selected_technology["topics"][0]
    if not selected_topic:
        return None, None, None, None
    return selected_track, selected_technology, selected_topic, domain
