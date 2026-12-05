using Models;

public static class PageSectionDefaults
{
    public const int MaxContentLength = 20000;

    public const string Skills = """
        ### Programming Languages
        - Python
        - C / C++ / C#

        ### Web
        - HTML / CSS
        - Java/TypeScript / React / Next.js

        ### Databases
        - PostgreSQL
        - MySQL / MariaDB
        - MongoDB
        - SQLite

        ### Tools & Platforms
        - Git, GitHub, Bitbucket
        - Kanban / Jira, Notion, Obsidian
        - Docker, PgAdmin, DBeaver
        - Postman, Swagger, Makefiles

        ### Languages
        - Russian — Native
        - Latvian — Intermediate
        - English — Intermediate
        """;

    public const string About = """
        My name is Alan Arzumanjan, and I’m an aspiring developer currently studying at the Victoria Vocational High School in Riga, Latvia, in the IT department. Arch Linux and Windows as my primary operating systems.

        I’m passionate about software development and eager to grow professionally in this field. I enjoy solving complex problems, writing clean and readable code, and crafting intuitive user interfaces.

        I’m a fast learner, a great team player, and always see tasks through to the end. My goal is to gain hands-on experience, contribute to real-world projects, master modern technologies, and continuously improve — both technically and personally.
        """;

    public const string Concepts = """
        - **Web Security:** SQL Injection, JWT Tokens
        - **Databases:** Normal Forms (1NF–3NF), ACID, Isolation Levels, Indexes, SQL PL
        - **SDLC:** Agile, Waterfall, V-Model, SRS, Software Lifecycle Models
        - **Version Control:** Git Flow, GitHub Flow
        - **Backend & APIs:** REST API, FastAPI, CI/CD Pipelines
        - **Algorithms:** Polymorphism, Linked Lists (LIFO/FIFO), Stack, Queue, etc.

        ### Additional Experience
        Vagrant, Nginx, PHP, AWS, Arduino — basic working knowledge.
        """;

    public const string HomeTagline = "I'm open to internships, freelance projects, and collaboration. Got an idea? Let’s connect!";

    public const string HomeIntro = """
        ## A Bit about me

        I am a student programmer and my goal is to contribute to this world while learning modern technology, improving my language skills, and working for the benefit of humanity.

        Here you can explore my projects and learn more about me, my skills and experience.
        """;

    public static readonly PageSection[] All =
    {
        new() { Key = "skills", Content = Skills, UpdatedAt = new DateTime(2026, 12, 5, 0, 0, 0, DateTimeKind.Utc) },
        new() { Key = "about", Content = About, UpdatedAt = new DateTime(2026, 12, 5, 0, 0, 0, DateTimeKind.Utc) },
        new() { Key = "concepts", Content = Concepts, UpdatedAt = new DateTime(2026, 12, 5, 0, 0, 0, DateTimeKind.Utc) },
        new() { Key = "home-tagline", Content = HomeTagline, UpdatedAt = new DateTime(2026, 12, 5, 0, 0, 0, DateTimeKind.Utc) },
        new() { Key = "home-intro", Content = HomeIntro, UpdatedAt = new DateTime(2026, 12, 5, 0, 0, 0, DateTimeKind.Utc) },
    };
}
