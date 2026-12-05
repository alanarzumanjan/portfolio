public static class EmailSenderSetup
{
    public static IServiceCollection AddEmailSender(this IServiceCollection services)
    {
        var resendKey = Environment.GetEnvironmentVariable("RESEND_API_KEY");
        var address = Environment.GetEnvironmentVariable("EMAIL_ADDRESS");
        var password = Environment.GetEnvironmentVariable("EMAIL_PASSWORD");
        var name = Environment.GetEnvironmentVariable("EMAIL_NAME") ?? "Portfolio";
        var to = Environment.GetEnvironmentVariable("CONTACT_TO_EMAIL") ?? address;

        if (!string.IsNullOrWhiteSpace(resendKey) && !string.IsNullOrWhiteSpace(to))
        {
            var from = Environment.GetEnvironmentVariable("RESEND_FROM") ?? "Portfolio <onboarding@resend.dev>";
            services.AddHttpClient<IEmailSender, ResendEmailSender>((http, _) => new ResendEmailSender(http, resendKey, from, to));
            Console.WriteLine($"📧 Email sender: Resend → {to}");
        }
        else if (!string.IsNullOrWhiteSpace(address) && !string.IsNullOrWhiteSpace(password))
        {
            services.AddSingleton<IEmailSender>(new SmtpEmailSender(address, password, name));
            Console.WriteLine($"📧 Email sender: Gmail SMTP → {address}");
        }
        else
        {
            services.AddSingleton<IEmailSender, NoEmailSender>();
            Console.WriteLine("⚠️ Email sender is not configured. Messages will be saved to database only.");
        }

        return services;
    }
}
