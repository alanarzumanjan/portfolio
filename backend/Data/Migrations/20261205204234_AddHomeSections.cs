using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace backend.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddHomeSections : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "PageSections",
                columns: new[] { "Key", "Content", "UpdatedAt" },
                values: new object[,]
                {
                    { "home-intro", "## A Bit about me\n\nI am a student programmer and my goal is to contribute to this world while learning modern technology, improving my language skills, and working for the benefit of humanity.\n\nHere you can explore my projects and learn more about me, my skills and experience.", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { "home-tagline", "I'm open to internships, freelance projects, and collaboration. Got an idea? Let’s connect!", new DateTime(2026, 12, 5, 0, 0, 0, 0, DateTimeKind.Utc) }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "PageSections",
                keyColumn: "Key",
                keyValue: "home-intro");

            migrationBuilder.DeleteData(
                table: "PageSections",
                keyColumn: "Key",
                keyValue: "home-tagline");
        }
    }
}
