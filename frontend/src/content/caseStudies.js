const todo = (hint) => ({ todo: hint });

export const CASE_STUDIES = [
    {
        slug: "smart-shelter",
        title: "Smart Shelter IoT",
        tagline: "Shelter management platform with live IoT monitoring and real-time chat.",
        tags: ["ASP.NET Core", "React", "TypeScript", "PostgreSQL", "Redis", "SignalR", "ESP32", "Docker"],
        overview: [
            "Smart Shelter IoT helps animal shelters run day-to-day work and keep an eye on the conditions animals live in. It combines pet records and adoption workflows with environmental monitoring from ESP32 sensors, a small shop for monitoring hardware and a real-time chat between shelter staff and adopters.",
        ],
        problem: [
            "Shelters usually keep data in scattered spreadsheets and messengers, and have almost no control over enclosure conditions. Too much CO₂ or the wrong temperature can quietly harm animal health long before anyone notices.",
        ],
        role: [
            "I designed and built the project end to end: backend API, frontend, ESP32 firmware, database schema, Docker setup and the CI/CD pipeline.",
        ],
        architecture: {
            points: [
                "Cloudflare (CDN / WAF) in front for DDoS protection, SSL termination and caching.",
                "Nginx as reverse proxy: serves the React build and forwards API calls to the backend.",
                "ASP.NET Core 8 REST API with EF Core; React + Vite + TypeScript + Tailwind on the frontend.",
                "ESP32-WROOM-32D with a Sensirion SCD41 sensor (CO₂, temperature, humidity) sends telemetry over HTTPS / MQTT with an API key.",
                "PostgreSQL for users, animals, orders, chat and telemetry; MongoDB for images; Redis for cache, SignalR backplane, rate limiting and sessions.",
            ],
        },
        decisions: [
            "SignalR with a Redis backplane for chat, so real-time messages keep working when the API runs in several instances.",
            "Role-based access with three roles — Admin, Shelter and Customer — enforced on the API, not only in the UI.",
            "Short-lived JWT (15 minutes) plus HttpOnly refresh tokens; passwords hashed with bcrypt, emails and phone numbers encrypted at rest.",
            "Databases are isolated in Docker networks: only ports 80 and 443 are exposed, through Nginx.",
            "ESP32 firmware uses deep sleep to save battery and forced recalibration to keep CO₂ readings accurate.",
        ],
        challenges: [
            todo("What was hard to build and how you solved it (e.g. ESP32 connectivity, SignalR scaling, telemetry volume)."),
        ],
        results: [
            "73 automated tests (xUnit + WebApplicationFactory), all passing; coverage: JwtService 100%, UserEmailService 88.8%, ShelterService 82.5%.",
            "CI on every push and PR: backend and frontend builds, linting, tests and Trivy security scans that block HIGH / CRITICAL issues.",
            "CD publishes multi-platform Docker images (amd64 / arm64) to GHCR with SBOM and build attestations; rollback.sh restores the previous version if health checks fail.",
            "Automatic staff alerts when CO₂ or temperature cross safety thresholds, with environmental history linked to animal records.",
        ],
        repo: "https://github.com/alanarzumanjan/smart_animal_shelter",
    },
    {
        slug: "filenorm",
        title: "filenorm — File Normalizer CLI",
        tagline: "Cross-platform CLI that cleans up messy file names.",
        tags: ["Python", "CLI", "pytest", "GitHub Actions", "PyPI"],
        overview: [
            "filenorm is a small command-line tool that brings file names into one consistent style: case, word separators, prefixes and suffixes, transliteration of non-Latin characters and removal of unsupported symbols — while keeping compound extensions like .tar.gz or .d.ts intact.",
        ],
        problem: [
            todo("Why you built it: what was annoying about file names before (downloads, music, photos, shared folders…)."),
        ],
        role: [
            todo("Your role: solo author? What exactly you designed, implemented and published."),
        ],
        architecture: {
            diagramTodo: "Add a diagram of the pipeline: scan → split name / extension → transform → rename / dry-run → log.",
            points: [
                "Options: case style, separator style, prefix / suffix, recursive mode, dry-run, exclude patterns, rename log and interactive confirmation.",
                "Smart extension protection keeps compound extensions (.tar.gz, .user.js, .d.ts, .min.js) safe while only the name is normalized.",
                "Distributed as a pip package (also on PyPI) and as standalone binaries for Linux, macOS and Windows.",
            ],
        },
        decisions: [
            "Dry-run mode and an optional rename log, so a mass rename can be previewed and traced.",
            "Transliteration through unidecode instead of a hand-written table, to cover Cyrillic, Chinese and other scripts.",
            todo("Any other decisions: argument parsing, how collisions are handled, binary build tooling."),
        ],
        challenges: [
            todo("What was tricky: compound extensions, name collisions, cross-platform paths, building binaries…"),
        ],
        results: [
            "Installable with pip and tested in CI on Python 3.9+.",
            todo("Add numbers if you have them: tests count, downloads, releases."),
        ],
        repo: "https://github.com/alanarzumanjan/file-normalizer",
    },
    {
        slug: "pet-center",
        title: "Pet Center",
        tagline: "Web app for animal shelters: pet listings, adoption and automatic import of pets.",
        tags: ["ASP.NET Core", "EF Core", "PostgreSQL", "MongoDB", "React", "JWT", "AES"],
        overview: [
            "Pet Center is a web application for animal shelters: pet listings, adoption requests, shelter and review records, maps and automatic import of pets from ss.lv. Built in a team of two together with Mark Korobkin.",
        ],
        problem: [
            todo("What problem the project solved for shelters and adopters."),
        ],
        role: [
            "I built the backend on my own — REST API, JWT authentication and AES encryption of user data — and co-built the React frontend.",
        ],
        architecture: {
            diagramTodo: "Add an architecture diagram: React → ASP.NET Core API → PostgreSQL + MongoDB (GridFS), background import service.",
            points: [
                "ASP.NET Core with Entity Framework Core and PostgreSQL for relational data.",
                "MongoDB GridFS for pet images.",
                "BackgroundService that regularly parses new pets from ss.lv with AngleSharp, including images.",
                "Swagger / OpenAPI for testing the API.",
            ],
        },
        decisions: [
            "AES encryption of sensitive user data (email, phone) and bcrypt for passwords.",
            "Breed, gender, age and price are extracted from free-text ads with regex-based resolvers.",
            todo("Why PostgreSQL + MongoDB instead of one database, and other decisions."),
        ],
        challenges: [
            todo("What was hard: parsing unstructured ads, image import, teamwork…"),
        ],
        results: [
            todo("Results: what works, how many pets were imported, what you learned."),
        ],
        repo: "https://github.com/victoria-pet-shelter/pet_center",
    },
];

export const caseStudyBySlug = (slug) => CASE_STUDIES.find(c => c.slug === slug);

export const caseStudyByTitle = (title) => CASE_STUDIES.find(c => c.title === title);
