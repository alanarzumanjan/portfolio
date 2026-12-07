export const HOME = {
    role: "Software Developer | Python, C#/.NET",
    intro: "I build REST APIs, real-time features and automation tools — and ship them with Docker, Nginx and CI/CD. Backend experience on tt.lv, a Latvian marketplace, plus two years of freelance web and automation projects. Computer Science student at TSI, Riga.",
    tagline: "Open to software roles and freelance projects. Let's talk!",
};

export const STATS = [
    { value: "7 months", label: "commercial backend" },
    { value: "2 years", label: "freelance" },
    { value: "1,300+", label: "GitHub contributions", github: "alanarzumanjan" },
    { value: "73", label: "automated tests" },
];

export const SOCIALS = [
    { name: "GitHub", href: "https://github.com/alanarzumanjan" },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/alan-arzumanjan/" },
    { name: "Telegram", href: "https://t.me/maindeline" },
];

export const TECH_STACK = [
    { title: "Languages", items: ["Python", "C#", "TypeScript", "JavaScript", "C / C++", "SQL"] },
    { title: "Backend", items: ["ASP.NET Core", "EF Core", "FastAPI", "Flask", "SQLAlchemy", "SignalR", "REST", "WebSocket", "JWT"] },
    { title: "Databases", items: ["PostgreSQL", "MongoDB", "Redis", "MySQL / MariaDB", "SQLite"] },
    { title: "DevOps", items: ["Docker", "Docker Compose", "Nginx", "GitHub Actions", "Cloudflare", "Linux", "VPS"] },
    { title: "Frontend & Testing", items: ["React", "Next.js", "Vite", "Tailwind CSS", "xUnit", "pytest"] },
];

export const EXPERIENCE = [
    {
        role: "Backend Developer",
        company: "SIA CyberFork (tt.lv)",
        period: "Mar 2025 – Sep 2025",
        summary: "Backend of a Latvian marketplace: REST API, real-time chat, shipping integrations.",
        points: [
            "Backend of tt.lv, a Latvian marketplace: listings, chat, payments, shipping",
            "REST API on Flask, Flask-RESTX, SQLAlchemy, Marshmallow; PostgreSQL + MongoDB",
            "Real-time buyer–seller chat over WebSocket, JWT authentication",
            "Omniva and DPD shipping API integrations; Alembic, pytest, Docker Compose",
        ],
    },
    {
        role: "Freelance Software Developer",
        company: "Self-employed",
        period: "Dec 2024 – Present",
        summary: "Websites, admin panels, automation scripts and Telegram bots for small businesses.",
        points: [
            "Websites for small businesses: landing pages, e-shops, admin panels (React, Next.js, FastAPI)",
            "Automation scripts and Telegram bots, incl. OpenAI API integration (aiogram, APScheduler)",
            "Full cycle: client requirements → development → deployment (VPS, Docker, Nginx, Cloudflare) → support",
        ],
    },
    {
        role: "Web Development Apprentice",
        company: "Scandiweb",
        period: "Jun 2023 – Aug 2023",
        summary: "Product list app and a news site on HTML, CSS, JavaScript, PHP and MySQL.",
        points: [
            "Built a product list app (add and mass-delete products) and a news site that pulls articles from an external API",
            "HTML, CSS, JavaScript and PHP; MySQL / MariaDB for storing articles",
            "Set up dev environments with Vagrant and VirtualBox, deployed to AWS behind Nginx",
            "Team Git workflow on Bitbucket, tasks in Jira",
        ],
    },
];

export const SKILLS = [
    { title: "Programming Languages", items: ["Python", "C / C++ / C#", "TypeScript / JavaScript", "Rust"] },
    { title: "Backend", items: ["ASP.NET Core, EF Core", "FastAPI, Flask, SQLAlchemy", "SignalR, WebSocket", "REST APIs, JWT, Swagger"] },
    { title: "Databases", items: ["PostgreSQL", "MongoDB", "MySQL / MariaDB", "Redis"] },
    { title: "DevOps", items: ["Docker, Docker Compose", "Nginx, Cloudflare", "GitHub Actions (CI/CD)", "Linux, VPS"] },
    { title: "Web", items: ["HTML / CSS", "React, Next.js", "Vite, Tailwind CSS"] },
    {
        title: "Tools & Platforms",
        items: ["Git, GitHub, Bitbucket", "Kanban / Jira, Notion, Obsidian", "PgAdmin, DBeaver, Arduino", "Postman, Makefiles"],
    },
    { title: "Languages", items: ["Russian — Native", "Latvian — B2 (Intermediate)", "English — B1 (Intermediate)"] },
];

export const ABOUT = [
    "I’m a software developer from Riga and a Computer Science (BSc) student at TSI. I work mostly on the backend: REST APIs, databases, real-time features and automation, with Python and C#/.NET.",
    "At SIA CyberFork I built backend features for tt.lv, a Latvian marketplace: listings, buyer–seller chat, payments and shipping integrations. As a freelancer I make websites, admin panels and Telegram bots for small businesses.",
    "I like code that is simple to read and easy to change, and I write tests for what I build. Now I’m looking for a junior backend or full-stack role where I can work on a real product with an experienced team.",
];

export const CONCEPT_GROUPS = [
    {
        id: "security",
        title: "Security & Access",
        items: [
            "JWT",
            "RBAC",
            "SQL injection",
            "XSS",
            "CSRF",
            "Input validation & parameterized queries",
            "MFA (TOTP, push, U2F / FIDO2)",
            "Least privilege",
            "Separation of duties",
            "ABAC",
            "IAM",
            "PAM",
            "Disk / file encryption (LUKS, BitLocker, EFS, GPG)",
            "Firewalls & monitoring",
            "Backups (RPO / RTO)",
            "Malware & ransomware",
            "HackTheBox practice",
        ],
        usedIn: [
            { title: "tt.lv", note: "JWT" },
            { title: "Pet Center", slug: "pet-center", note: "JWT, AES" },
            { title: "Smart Shelter", slug: "smart-shelter", note: "RBAC" },
        ],
    },
    {
        id: "data",
        title: "Data & Databases",
        items: [
            "PostgreSQL",
            "Indexes (B-Tree, Hash, GIN, GiST, composite, partial, covering)",
            "EXPLAIN ANALYZE",
            "ACID",
            "Isolation levels & anomalies",
            "Normalization (1NF–3NF)",
            "PL/SQL",
            "Data models (relational, document, key-value, graph, columnar, vector)",
        ],
        usedIn: [
            { title: "tt.lv" },
            { title: "Smart Shelter", slug: "smart-shelter" },
        ],
    },
    {
        id: "architecture",
        title: "Architecture & Real-time",
        items: [
            "REST",
            "WebSocket",
            "SignalR + Redis backplane",
            "Event-driven design",
            "Pub/Sub & message queues",
            "HTTP methods & status codes",
            "GraphQL",
            "SOAP",
            "TCP vs UDP",
            "Wireshark traffic analysis",
        ],
        usedIn: [
            { title: "tt.lv", note: "WebSocket chat" },
            { title: "Smart Shelter", slug: "smart-shelter", note: "SignalR" },
        ],
    },
    {
        id: "engineering",
        title: "Engineering Practice",
        items: [
            "Unit & integration testing",
            "CI/CD with GitHub Actions",
            "xUnit",
            "pytest",
            "TDD",
            "E2E testing",
            "Regression & smoke testing",
            "Cypress",
            "Git Flow / GitHub Flow (rebase, stash)",
            "Agile / Scrum",
            "Kanban",
            "Waterfall, V-Model, SRS",
            "OOP (encapsulation, inheritance, polymorphism)",
            "Data structures (linked list, stack LIFO, queue FIFO, BST)",
            "TypeScript, Redux",
            "Frontend performance (lazy loading, tree shaking, virtualization)",
        ],
        usedIn: [
            { title: "Smart Shelter", slug: "smart-shelter", note: "73 xUnit tests, CI/CD" },
            { title: "filenorm", slug: "filenorm", note: "pytest, CI" },
        ],
    },
];

export const ALSO_FAMILIAR = "Vagrant, PHP, AWS, Windows Active Directory and Group Policy, Unity, Godot — basic working knowledge.";
