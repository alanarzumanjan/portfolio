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
    "My name is Alan Arzumanjan, and I’m a Computer Science (BSc) student at the Transport and Telecommunication Institute (TSI) in Riga. Arch Linux and Windows as my primary operating systems.",
    "I’m passionate about software development and eager to grow professionally in this field. I enjoy solving complex problems, writing clean and readable code, and crafting intuitive user interfaces.",
    "I’m a fast learner, a great team player, and always see tasks through to the end. My goal is to gain hands-on experience, contribute to real-world projects, master modern technologies, and continuously improve — both technically and personally.",
];

export const CONCEPTS = [
    { label: "Web security", text: "SQL injection, XSS, CSRF and how to prevent them (input validation, output encoding, CSRF tokens, parameterized queries); JWT — used in tt.lv and Pet Center" },
    { label: "Databases", text: "normalization (1NF–3NF), ACID, isolation levels and read anomalies (dirty, non-repeatable, phantom reads, lost update), PL/SQL" },
    { label: "Indexes", text: "B-Tree, Hash, GIN, GiST; composite, partial and covering indexes; query plans with EXPLAIN ANALYZE" },
    { label: "Database models", text: "relational, document, key-value, graph, columnar, vector" },
    { label: "APIs", text: "REST, GraphQL, SOAP, WebSocket; HTTP methods and status codes" },
    { label: "Access control", text: "IAM, RBAC and ABAC, least privilege, separation of duties, PAM — RBAC roles in Smart Shelter (admin, shelter, customer)" },
    { label: "Authentication", text: "MFA with TOTP, push approval, U2F / FIDO2 hardware keys" },
    { label: "Networking", text: "TCP vs UDP, traffic analysis with Wireshark" },
    { label: "Security operations", text: "firewalls, logging and monitoring, malware and ransomware, backups with RPO / RTO, disk and file encryption (BitLocker, EFS, LUKS, GPG); practice on HackTheBox" },
    { label: "Real-time & events", text: "WebSocket (tt.lv chat), SignalR + Redis backplane (Smart Shelter), event-driven design with Pub/Sub and message queues" },
    { label: "Testing", text: "unit, integration, regression, smoke, E2E; TDD — xUnit, pytest, Playwright, Cypress" },
    { label: "Frontend performance", text: "TypeScript, Redux, tree shaking and bundle optimization, lazy loading, list virtualization" },
    { label: "Data structures", text: "linked lists, stack (LIFO), queue (FIFO), BST — C++ implementations" },
    { label: "OOP", text: "encapsulation, inheritance, polymorphism" },
    { label: "SDLC & workflow", text: "Waterfall, V-Model, Agile/Scrum, Kanban, SRS; Git Flow, GitHub Flow, rebase, stash; CI/CD with GitHub Actions" },
];

export const ALSO_FAMILIAR = "Vagrant, PHP, AWS, Windows Active Directory and Group Policy, Unity, Godot — basic working knowledge.";
