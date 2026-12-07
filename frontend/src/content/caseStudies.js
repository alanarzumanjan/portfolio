const todo = (hint) => ({ todo: hint });

export const CASE_STUDIES = [
    {
        slug: "smart-shelter",
        featured: true,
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
                "ESP32-WROOM-32D with a Sensirion SCD41 sensor (CO₂, temperature, humidity) sends telemetry over HTTPS, authenticated with a per-device API key.",
                "PostgreSQL for users, animals, orders, chat and telemetry; MongoDB for images; Redis for cache, SignalR backplane, rate limiting and sessions.",
            ],
        },
        decisions: [
            "SignalR with a Redis backplane for chat, so real-time messages keep working when the API runs in several instances.",
            "Role-based access with three roles — Admin, Shelter and Customer — enforced on the API, not only in the UI.",
            "Short-lived JWT (15 minutes) plus HttpOnly refresh tokens; passwords hashed with bcrypt, emails and phone numbers encrypted at rest.",
            "Databases are isolated in Docker networks: only ports 80 and 443 are exposed, through Nginx.",
        ],
        challenges: [
            todo("What was hard to build and how you solved it (e.g. ESP32 connectivity, SignalR scaling, telemetry volume)."),
        ],
        results: [
            "73 automated tests (xUnit + WebApplicationFactory), all passing; coverage: JwtService 100%, UserEmailService 88.8%, ShelterService 82.5%.",
            "CI on every push and PR: backend and frontend builds, linting, tests and Trivy security scans that block HIGH / CRITICAL issues.",
            "CD publishes multi-platform Docker images (amd64 / arm64) to GHCR with SBOM and build attestations; rollback.sh restores the previous version if health checks fail.",
            "The dashboard rates CO₂ readings by air-quality level (from Normal to Bad) with colour badges, so unsafe air is visible at a glance.",
        ],
        repo: "https://github.com/alanarzumanjan/smart_animal_shelter",
    },
    {
        slug: "filenorm",
        featured: true,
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
        slug: "emptyless",
        title: "EmptyLess",
        tagline: "Hackathon prototype for Latvijas Pasts: smart postboxes and courier routes that skip empty boxes.",
        tags: ["Next.js", "React", "Leaflet", "OSRM", "three.js", "IoT", "Team project"],
        overview: [
            "EmptyLess is a team project from the RobotHack '26 hackathon, on a challenge from Latvijas Pasts. A small sensor module inside a postbox measures how full it is, so couriers visit only the boxes that need a pickup.",
            "The prototype has two web apps — a dispatcher dashboard and a courier app with a live route on the map of Riga — and a 3D pitch deck that we used on stage.",
        ],
        problem: [
            "Couriers follow fixed routes to 164 freestanding postboxes in Riga, whether a box has letters or not. Letter mail has dropped by about 25% in two years, so many stops are empty, but every stop still costs fuel, working time and CO₂.",
            "Latvijas Pasts had no data about which postbox really needs a visit, and the usual answer was to remove postboxes — bad news for people who still depend on them.",
        ],
        role: [
            "I worked on the idea analysis, the system architecture and the market research, and I built the 3D pitch deck (HTML + three.js).",
            "I set up the web app and built the dispatcher and courier prototype together with Claude Code (AI-assisted development). The sensor hardware was built by other team members.",
        ],
        architecture: {
            diagramTodo: "Add a simple diagram: sensor module in a postbox → platform → dispatcher dashboard and courier app.",
            points: [
                "Sensor module per postbox: an ultrasonic sensor measures the fill level and a load cell with an HX711 amplifier measures the weight; the final product uses an ESP32 with Wi-Fi.",
                "Next.js 16 + React 19 web app with two roles: the dispatcher sees the whole network, alerts and couriers; the courier sees only the next stops.",
                "Leaflet map of Riga with real road routes from OSRM; the courier can open the route in Google Maps, and the position comes from browser geolocation.",
                "In the prototype the sensor data is simulated in the browser; a backend that receives data from real devices is the next step.",
                "Pitch deck: one static HTML file with three.js scenes, light and dark themes, speaker notes and a timer — no build step and no internet needed.",
            ],
        },
        decisions: [
            "Retrofit instead of new postboxes: the module costs about €65 in parts and fits into existing boxes.",
            "A postbox is flagged for pickup at 80% fill level, and the route is rebuilt only from flagged boxes.",
            "Couriers keep their usual navigation: the route opens in Google Maps instead of a new app to learn.",
            "Every number on the slides comes from one pitch script, so the deck and the talk always match.",
        ],
        challenges: [
            "The demo had to work on stage without risk: the deck runs from a local file, with per-slide timing, click steps and speaker notes.",
            todo("What else was hard during the hackathon: time limit, teamwork, connecting hardware and software…"),
        ],
        results: [
            "A working prototype shown at RobotHack '26: in the demo scenario 3 of 10 postboxes are full and the route gets about 60% shorter (simulated data).",
            "Business model: hardware + SaaS subscription; about €10.7k of hardware for all 164 freestanding postboxes.",
            todo("Hackathon result, feedback from Latvijas Pasts or the jury."),
        ],
        repo: "https://github.com/alanarzumanjan/mailbox",
    },
    {
        slug: "co2-meter",
        title: "Carbon Dioxide Meter",
        tagline: "ESP32 air quality monitor with a web dashboard — the base of the Smart Shelter IoT module.",
        tags: ["ESP32", "C++", "ASP.NET Core", "PostgreSQL", "React", "TypeScript", "Docker"],
        overview: [
            "A CO₂, temperature and humidity monitor built on an ESP32 with a Sensirion SCD41 sensor. The device sends a measurement every minute to an ASP.NET Core API, and a React dashboard shows live values, charts and history.",
            "Later the same device and the same device-key flow became the IoT part of Smart Shelter.",
        ],
        problem: [
            "In a closed room CO₂ rises quickly: above about 1000 ppm people get tired and lose focus, but nobody notices it. I wanted a cheap device that shows the air quality at a glance and keeps the history.",
        ],
        role: [
            "Solo project: hardware, firmware, backend, frontend and deployment (111 commits, September 2025 – April 2026).",
        ],
        architecture: {
            diagramTodo: "Add a diagram: ESP32 + SCD41 → HTTPS → ASP.NET Core API → PostgreSQL ← React dashboard.",
            points: [
                "ESP32 + SCD41 reads CO₂, temperature and humidity every 5 seconds and sends a measurement every 60 seconds over HTTPS with its device key.",
                "8 LEDs on the board show the CO₂ level from 400 to 2000 ppm.",
                "On first start the device opens its own Wi-Fi access point (CO2-SETUP) with a setup page: scan networks, save Wi-Fi, log in with the site account.",
                "ASP.NET Core 9 REST API with EF Core and PostgreSQL: users, devices, device-user links and measurements.",
                "React + TypeScript + Recharts dashboard: devices, live values, charts with time ranges and full history.",
                "Docker Compose with PostgreSQL, the API, the frontend and a Cloudflare Tunnel; GitHub Actions builds the Docker images.",
            ],
        },
        decisions: [
            "No hard-coded keys in the firmware: the device logs in once with its MAC address and the user's credentials, gets a random device key, and the server stores only a bcrypt hash of it.",
            "The API finds the owner through the device link, not from the user id in the request body.",
            "Wi-Fi settings and the device key are saved in ESP32 flash, so the device reconnects by itself after a power loss.",
            "Range queries have a hard limit even when the client asks for all data.",
        ],
        challenges: [
            todo("What was hard: Wi-Fi setup on the device, 2.4 vs 5 GHz networks, sensor calibration, soldering the board…"),
        ],
        results: [
            "The full flow works end to end: setup page, device login, live readings, charts and history.",
            "The device and the device-key flow were reused in Smart Shelter IoT.",
            "Next step: the web app keeps the logged-in user only in the browser; it should use JWT like Smart Shelter.",
        ],
        repo: "https://github.com/alanarzumanjan/carbon_dioxide_meter",
    },
    {
        slug: "portfolio",
        title: "Portfolio",
        tagline: "This site: a React frontend and an ASP.NET Core API with an admin mode, spam protection and tests.",
        tags: ["ASP.NET Core", "EF Core", "PostgreSQL", "React", "Tailwind CSS", "Docker", "xUnit"],
        overview: [
            "My portfolio is a small full-stack app, not a static page. Projects, reviews, contact messages, the CV and all images live in PostgreSQL and are managed from an admin mode on the site itself.",
        ],
        problem: [
            "I wanted to update projects, photos and the CV without a new deploy, and to accept reviews and messages from visitors without getting spam.",
        ],
        role: [
            "Solo project: backend, frontend, tests and deployment.",
        ],
        architecture: {
            diagramTodo: "Add a diagram: React (Netlify) → ASP.NET Core API (Render) → PostgreSQL (Neon), plus Resend email and Cloudflare Turnstile.",
            points: [
                "React 19 + Vite + Tailwind CSS on Netlify; ASP.NET Core 9 API on Render; PostgreSQL on Neon.",
                "EF Core with migrations that are applied on startup.",
                "Images, the avatar and the CV are stored in the database and served with long cache headers.",
                "The contact form saves every message first and then sends an email through Resend (SMTP as a fallback).",
                "Public API docs with ReDoc; Swagger UI with \"Try it out\" only in development.",
                "Docker Compose for local runs; GitHub Actions runs the backend tests and the frontend build.",
            ],
        },
        decisions: [
            "Admin login gives a JWT in an HttpOnly cookie, and write requests also need an X-Requested-With header — this blocks CSRF from other sites.",
            "Spam protection in layers: rate limits per endpoint, Cloudflare Turnstile and a honeypot field.",
            "A visitor can react once per emoji; the server keeps only a salted SHA-256 hash of the IP, not the IP itself.",
            "Images in the database instead of the file system, because the disk on Render is not persistent; unused images are deleted automatically.",
            "GitHub READMEs are loaded through the API and cached in memory.",
        ],
        challenges: [
            todo("What was hard: moving from SQLite to PostgreSQL, cookies between Netlify and Render, spam…"),
        ],
        results: [
            "35 integration tests (xUnit + WebApplicationFactory) against a real PostgreSQL database.",
            "Projects, photos, galleries and the CV can be changed from the site without a deploy.",
        ],
        repo: "https://github.com/alanarzumanjan/portfolio",
    },
    {
        slug: "pet-center",
        featured: true,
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
