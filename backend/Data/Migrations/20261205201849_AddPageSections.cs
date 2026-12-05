using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace backend.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPageSections : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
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
                    { "skills", "### Programming Languages\n- Python\n- C / C++ / C#\n\n### Web\n- HTML / CSS\n- Java/TypeScript / React / Next.js\n\n### Databases\n- PostgreSQL\n- MySQL / MariaDB\n- MongoDB\n- SQLite\n\n### Tools & Platforms\n- Git, GitHub, Bitbucket\n- Kanban / Jira, Notion, Obsidian\n- Docker, PgAdmin, DBeaver\n- Postman, Swagger, Makefiles\n\n### Languages\n- Russian — Native\n- Latvian — Intermediate\n- English — Intermediate", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PageSections");
        }
    }
}
