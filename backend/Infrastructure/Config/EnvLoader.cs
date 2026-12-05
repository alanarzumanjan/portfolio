using DotNetEnv;

public static class EnvLoader
{
    public static void Load()
    {
        var envPath = Path.Combine(Directory.GetCurrentDirectory(), ".env");
        if (!File.Exists(envPath))
        {
            Console.WriteLine("ℹ️ .env not found, using environment variables only.");
            return;
        }

        try
        {
            Env.NoClobber().Load(envPath);
            Console.WriteLine($"✅ .env loaded from {envPath}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"⚠️ Failed to load .env from {envPath}: {ex.Message}");
        }
    }
}
