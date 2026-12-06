using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace backend.Data.Migrations
{
    /// <inheritdoc />
    public partial class UpdateProjectsForCv : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PageSections");

            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "Projects",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql("""
                UPDATE "Projects"
                SET "Title" = regexp_replace(regexp_replace("Title", 'java\s?scrypt', 'JavaScript', 'gi'), 'managment', 'Management', 'gi'),
                    "Description" = regexp_replace(regexp_replace("Description", 'java\s?scrypt', 'JavaScript', 'gi'), 'managment', 'Management', 'gi'),
                    "Languages" = regexp_replace(regexp_replace("Languages", 'java\s?scrypt', 'JavaScript', 'gi'), 'managment', 'Management', 'gi'),
                    "Technologies" = regexp_replace(regexp_replace("Technologies", 'java\s?scrypt', 'JavaScript', 'gi'), 'managment', 'Management', 'gi'),
                    "CaseStudy" = regexp_replace(regexp_replace("CaseStudy", 'java\s?scrypt', 'JavaScript', 'gi'), 'managment', 'Management', 'gi');

                DELETE FROM "Projects"
                WHERE "Title" IN ('Grath', 'Algorithms', 'Student Database System');

                DELETE FROM "ProjectImages" i
                WHERE NOT EXISTS (SELECT 1 FROM "Projects" p WHERE p."ImageUrl" = '/images/' || i."Id");

                UPDATE "Projects"
                SET "Description" = 'Web app for animal shelters: pet listings, adoption, maps, news scraping. I built the backend solo (REST API, JWT, AES encryption) and co-built the frontend.',
                    "Languages" = 'C#, JavaScript',
                    "Technologies" = 'ASP.NET Core, React, PostgreSQL'
                WHERE "Title" = 'Pet Center';

                UPDATE "Projects"
                SET "Languages" = 'JavaScript, C#',
                    "Technologies" = 'React, Vite, Tailwind CSS, ASP.NET Core, EF Core, PostgreSQL, Docker'
                WHERE "Title" = 'Portfolio';

                INSERT INTO "Projects" ("Id", "Title", "Description", "Languages", "Category", "Technologies", "ImageUrl", "GithubUrl", "LiveUrl")
                SELECT gen_random_uuid(), 'Smart Shelter IoT',
                    'Shelter management platform with live CO₂, temperature and humidity monitoring from ESP32 sensors. Real-time dashboard and chat on SignalR + Redis, RBAC, Docker, CI/CD, 73 xUnit tests.',
                    'C#, TypeScript', 'Web Applications', 'ASP.NET Core, React/TypeScript, PostgreSQL, Redis, ESP32',
                    NULL, 'https://github.com/alanarzumanjan/smart_animal_shelter', NULL
                WHERE NOT EXISTS (SELECT 1 FROM "Projects" WHERE "Title" = 'Smart Shelter IoT');

                INSERT INTO "Projects" ("Id", "Title", "Description", "Languages", "Category", "Technologies", "ImageUrl", "GithubUrl", "LiveUrl")
                SELECT gen_random_uuid(), 'filenorm — File Normalizer CLI',
                    'Cross-platform CLI that cleans up file names: case and separator styles, transliteration, safe handling of compound extensions, dry-run mode. Installable package, tested in CI on Python 3.9+.',
                    'Python', 'Console Apps', 'Python, pytest, GitHub Actions',
                    'https://raw.githubusercontent.com/alanarzumanjan/file-normalizer/main/docs/preview2.gif',
                    'https://github.com/alanarzumanjan/file-normalizer', NULL
                WHERE NOT EXISTS (SELECT 1 FROM "Projects" WHERE "Title" = 'filenorm — File Normalizer CLI');

                UPDATE "Projects" SET "SortOrder" = 100;

                UPDATE "Projects" p
                SET "SortOrder" = o.position
                FROM (VALUES
                    ('Smart Shelter IoT', 1),
                    ('filenorm — File Normalizer CLI', 2),
                    ('Pet Center', 3),
                    ('Carbon Dioxide Meter', 4),
                    ('Aquatic', 5),
                    ('Parking Management System', 6),
                    ('Advanced Data Structures', 7),
                    ('Portfolio', 8)
                ) AS o(title, position)
                WHERE p."Title" = o.title;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "Projects");

            migrationBuilder.CreateTable(
                name: "PageSections",
                columns: table => new
                {
                    Key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Content = table.Column<string>(type: "character varying(20000)", maxLength: 20000, nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PageSections", x => x.Key);
                });

            migrationBuilder.InsertData(
                table: "PageSections",
                columns: new[] { "Key", "Content", "UpdatedAt" },
                values: new object[,]
                {
                    { "about", "My name is Alan Arzumanjan, and I’m an aspiring developer currently studying at the Victoria Vocational High School in Riga, Latvia, in the IT department. Arch Linux and Windows as my primary operating systems.\n\nI’m passionate about software development and eager to grow professionally in this field. I enjoy solving complex problems, writing clean and readable code, and crafting intuitive user interfaces.\n\nI’m a fast learner, a great team player, and always see tasks through to the end. My goal is to gain hands-on experience, contribute to real-world projects, master modern technologies, and continuously improve — both technically and personally.", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { "concepts", "- **Web Security:** SQL Injection, JWT Tokens\n- **Databases:** Normal Forms (1NF–3NF), ACID, Isolation Levels, Indexes, SQL PL\n- **SDLC:** Agile, Waterfall, V-Model, SRS, Software Lifecycle Models\n- **Version Control:** Git Flow, GitHub Flow\n- **Backend & APIs:** REST API, FastAPI, CI/CD Pipelines\n- **Algorithms:** Polymorphism, Linked Lists (LIFO/FIFO), Stack, Queue, etc.\n\n### Additional Experience\nVagrant, Nginx, PHP, AWS, Arduino — basic working knowledge.", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { "home-intro", "## A Bit about me\n\nI am a student programmer and my goal is to contribute to this world while learning modern technology, improving my language skills, and working for the benefit of humanity.\n\nHere you can explore my projects and learn more about me, my skills and experience.", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { "home-tagline", "I'm open to internships, freelance projects, and collaboration. Got an idea? Let’s connect!", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { "skills", "### Programming Languages\n- Python\n- C / C++ / C#\n\n### Web\n- HTML / CSS\n- Java/TypeScript / React / Next.js\n\n### Databases\n- PostgreSQL\n- MySQL / MariaDB\n- MongoDB\n- SQLite\n\n### Tools & Platforms\n- Git, GitHub, Bitbucket\n- Kanban / Jira, Notion, Obsidian\n- Docker, PgAdmin, DBeaver\n- Postman, Swagger, Makefiles\n\n### Languages\n- Russian — Native\n- Latvian — Intermediate\n- English — Intermediate", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) }
                });
        }
    }
}
