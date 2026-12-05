using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

public class ApiDocsOperationFilter : IOperationFilter
{
    private static readonly OpenApiSecurityScheme Bearer = new()
    {
        Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
    };

    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        var attributes = context.MethodInfo.GetCustomAttributes(true)
            .Concat(context.MethodInfo.DeclaringType?.GetCustomAttributes(true) ?? [])
            .ToList();
        var parameters = context.ApiDescription.ParameterDescriptions;

        if (attributes.OfType<AuthorizeAttribute>().Any() && !attributes.OfType<AllowAnonymousAttribute>().Any())
        {
            operation.Security = [new OpenApiSecurityRequirement { [Bearer] = [] }];
            AddResponse(operation, "401", "Admin token is missing or expired.");
            AddResponse(operation, "403", "Token is valid but has no admin role.");
        }

        if (parameters.Any(p => p.Source.Id is "Body" or "Form" or "FormFile"))
            AddResponse(operation, "400", "Invalid request data.");

        if (parameters.Any(p => p.Source.Id == "Path"))
            AddResponse(operation, "404", "Not found.");

        if (attributes.OfType<EnableRateLimitingAttribute>().Any())
            AddResponse(operation, "429", "Too many requests. Try again in 10 minutes.");

        AddResponse(operation, "500", "Server error.");
    }

    private static void AddResponse(OpenApiOperation operation, string code, string description)
    {
        operation.Responses.TryAdd(code, new OpenApiResponse { Description = description });
    }
}
