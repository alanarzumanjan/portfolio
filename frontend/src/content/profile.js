export const HOME = {
    role: "Software Developer | Python, C#/.NET",
    intro: "I build REST APIs, real-time features and automation tools — and ship them with Docker, Nginx and CI/CD. Backend experience on tt.lv, a Latvian marketplace, plus two years of freelance web and automation projects. Computer Science student at TSI, Riga.",
    tagline: "Open to software roles and freelance projects. Let's talk!",
};

export const EXPERIENCE = [
    {
        role: "Backend Developer",
        company: "SIA CyberFork (tt.lv)",
        period: "Mar 2025 – Sep 2025",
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
        points: [
            "Built a product list app (add and mass-delete products) and a news site that pulls articles from an external API",
            "HTML, CSS, JavaScript and PHP; MySQL / MariaDB for storing articles",
            "Set up dev environments with Vagrant and VirtualBox, deployed to AWS behind Nginx",
            "Team Git workflow on Bitbucket, tasks in Jira",
        ],
    },
];

export const SKILLS = [
    { title: "Programming Languages", items: ["C / C++ / C#", "Python", "Rust"] },
    { title: "Web", items: ["HTML / CSS", "React (JavaScript / TypeScript)", "Next.js"] },
    { title: "Databases", items: ["PostgreSQL", "MongoDB", "MySQL", "Redis"] },
    {
        title: "Tools & Platforms",
        items: ["Git, GitHub, Bitbucket", "Kanban / Jira, Notion, Obsidian", "Docker, PgAdmin, DBeaver, Arduino", "Postman, Swagger, Makefiles"],
    },
    { title: "Languages", items: ["Russian — Native", "Latvian — Intermediate", "English — Intermediate"] },
];

export const ABOUT = [
    "My name is Alan Arzumanjan, and I’m a Computer Science (BSc) student at the Transport and Telecommunication Institute (TSI) in Riga. Arch Linux my primary operating system.",
    "I’m passionate about software development and eager to grow professionally in this field. I enjoy solving complex problems, writing clean and readable code, and crafting intuitive user interfaces.",
    "I’m a fast learner, a great team player, and always see tasks through to the end. My goal is to gain hands-on experience, contribute to real-world projects, master modern technologies, and continuously improve — both technically and personally.",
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
            { title: "Pet Center", project: "Pet Center", note: "JWT, AES" },
            { title: "Smart Shelter", project: "Smart Shelter IoT", note: "RBAC" },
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
            { title: "Smart Shelter", project: "Smart Shelter IoT" },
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
            { title: "Smart Shelter", project: "Smart Shelter IoT", note: "SignalR" },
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
            "Playwright",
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
            { title: "Smart Shelter", project: "Smart Shelter IoT", note: "73 xUnit tests, CI/CD" },
            { title: "filenorm", project: "filenorm — File Normalizer CLI", note: "pytest, CI" },
        ],
    },
];

export const ALSO_FAMILIAR = "Vagrant, PHP, AWS, Windows Active Directory and Group Policy, Unity, Godot — basic working knowledge.";
