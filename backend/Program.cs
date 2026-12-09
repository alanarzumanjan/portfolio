using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;

Console.OutputEncoding = Encoding.UTF8;

EnvLoader.Load();

var builder = WebApplication.CreateBuilder(args);
var isDevelopment = builder.Environment.IsDevelopment();

// Connect EF Core + PostgreSQL
var connectionString = DbConnectionService.GetConnectionString(isDevelopment);
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString, o => o.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery)));

// Admin authentication (JWT in httpOnly cookie or Bearer header)
var jwtService = new JwtService();
builder.Services.AddSingleton(jwtService);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = jwtService.ValidationParameters;
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                if (!string.IsNullOrEmpty(context.Token) || context.Request.Headers.ContainsKey("Authorization"))
                    return Task.CompletedTask;

                var request = context.Request;
                var isSafeMethod = HttpMethods.IsGet(request.Method) || HttpMethods.IsHead(request.Method);
                var hasCsrfHeader = request.Headers["X-Requested-With"] == "XMLHttpRequest";

                if (request.Cookies.TryGetValue(JwtService.CookieName, out var token) && (isSafeMethod || hasCsrfHeader))
                    context.Token = token;

                return Task.CompletedTask;
            }
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddEmailSender();
builder.Services.AddScoped<ImageService>();
builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<ReviewService>();
builder.Services.AddScoped<ReactionService>();
builder.Services.AddScoped<ContactService>();
builder.Services.AddScoped<DocumentService>();
builder.Services.AddScoped<GalleryService>();
builder.Services.AddScoped<SpamGuard>();
builder.Services.AddSingleton<ICaptchaVerifier, TurnstileVerifier>();
builder.Services.AddHttpClient(TurnstileVerifier.ClientName, client =>
{
    client.BaseAddress = new Uri("https://challenges.cloudflare.com/");
    client.Timeout = TimeSpan.FromSeconds(10);
});

// Real client IP behind reverse proxy (Nginx, Cloudflare, Render...)
var trustProxyHeaders = Environment.GetEnvironmentVariable("TRUST_PROXY_HEADERS") == "true";
if (trustProxyHeaders)
{
    builder.Services.Configure<ForwardedHeadersOptions>(options =>
    {
        options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
        options.KnownNetworks.Clear();
        options.KnownProxies.Clear();
    });
}

// IP Connection Limiting
builder.Services.AddPortfolioRateLimits();
builder.Services.AddEndpointsApiExplorer();

// Connect Swagger
builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo
        {
            Title = "arzumanjan.dev API",
            Version = "v1",
            Description = "REST API of Alan Arzumanjan's portfolio: projects, reviews with reactions, contact form and CV. Admin endpoints need JWT from POST /auth/login."
        });
        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Token from POST /auth/login"
        });
        c.OperationFilter<ApiDocsOperationFilter>();
    }
);

// Health Check
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>();

builder.Services.AddControllers();

// CORS for Frontend
var allowedOrigins = (Environment.GetEnvironmentVariable("ALLOWED_FRONTEND_ORIGIN") ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

if (!isDevelopment && allowedOrigins.Length == 0)
    Console.WriteLine("⚠️ ALLOWED_FRONTEND_ORIGIN is not set. Frontend requests will be blocked by CORS.");

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        if (isDevelopment)
            policy.SetIsOriginAllowed(_ => true);
        else
            policy.WithOrigins(allowedOrigins);

        policy.AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    Console.WriteLine("✅ Database migrations applied.");

    var webRoot = Path.Combine(app.Environment.ContentRootPath, "wwwroot");
    var images = scope.ServiceProvider.GetRequiredService<ImageService>();
    await images.ImportFromFolderAsync(webRoot);
    await images.DeleteOrphansAsync();

    var documents = scope.ServiceProvider.GetRequiredService<DocumentService>();
    await documents.ImportCvFromFolderAsync(webRoot);
}

if (trustProxyHeaders)
    app.UseForwardedHeaders();

// Swagger UI with "Try it out" only in Development, read-only ReDoc docs everywhere
if (app.Environment.IsDevelopment())
    app.UseMiddleware<SwaggerAuth>();

app.UseSwagger();
if (app.Environment.IsDevelopment())
    app.UseSwaggerUI();

var siteUrl = allowedOrigins.FirstOrDefault() ?? "/";
app.UseReDoc(c =>
{
    c.RoutePrefix = "docs";
    c.SpecUrl = "../swagger/v1/swagger.json";
    c.DocumentTitle = "API Docs — Alan Arzumanjan";
    c.IndexStream = () => typeof(Program).Assembly.GetManifestResourceStream("redoc.html")!;
    c.HeadContent = $"<meta name=\"site-url\" content=\"{System.Net.WebUtility.HtmlEncode(siteUrl)}\">";
});

app.MapGet("/docs/fonts/jetbrains-mono.woff2", (HttpContext http) =>
{
    http.Response.Headers.CacheControl = "public, max-age=31536000, immutable";
    return Results.Stream(typeof(Program).Assembly.GetManifestResourceStream("jetbrains-mono.woff2")!, "font/woff2");
}).ExcludeFromDescription();

app.UseCors("Frontend");
app.UseRateLimiter();

var port = Environment.GetEnvironmentVariable("PORT") ?? "5000";
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapHealthChecks("/health");
app.MapControllers();

Console.WriteLine($"🚀 Environment: {app.Environment.EnvironmentName}");
await app.RunAsync($"http://0.0.0.0:{port}");

public partial class Program { }
