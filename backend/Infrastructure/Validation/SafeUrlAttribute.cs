using System.ComponentModel.DataAnnotations;

[AttributeUsage(AttributeTargets.Property)]
public class SafeUrlAttribute : ValidationAttribute
{
    public bool AllowImagePath { get; init; }

    public SafeUrlAttribute() : base("{0} must be an https:// link.") { }

    public override bool IsValid(object? value)
    {
        if (value is not string url || string.IsNullOrWhiteSpace(url))
            return true;

        if (AllowImagePath && url.StartsWith("/images/") && !url.Contains(".."))
            return true;

        return Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && uri.Scheme == Uri.UriSchemeHttps
            && !string.IsNullOrEmpty(uri.Host);
    }
}
