public static class DbConnectionService
{
    private static readonly string[] RequiredVars = { "PGHOST", "PGPORT", "PGDATABASE", "PGUSER", "PGPASSWORD" };

    public static string GetConnectionString(bool isDevelopment)
    {
        var missing = RequiredVars
            .Where(name => string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable(name)))
            .ToList();

        if (missing.Count > 0 && !isDevelopment)
            throw new InvalidOperationException($"❌ Postgres env vars are not set: {string.Join(", ", missing)}");

        if (missing.Count > 0)
            Console.WriteLine($"⚠️ Postgres env vars are not set: {string.Join(", ", missing)}. Using local defaults.");

        var host = Environment.GetEnvironmentVariable("PGHOST") ?? "localhost";
        var port = Environment.GetEnvironmentVariable("PGPORT") ?? "5432";
        var database = Environment.GetEnvironmentVariable("PGDATABASE") ?? "portfolio";
        var user = Environment.GetEnvironmentVariable("PGUSER") ?? "postgres";
        var password = Environment.GetEnvironmentVariable("PGPASSWORD") ?? "postgres";
        var sslMode = Environment.GetEnvironmentVariable("PGSSLMODE") ?? "Prefer";

        Console.WriteLine($"ℹ️ Using PostgreSQL {host}:{port}/{database} (ssl: {sslMode})");
        return $"Host={host};Port={port};Database={database};Username={user};Password={password};SSL Mode={sslMode};";
    }
}
