public class NoEmailSender : IEmailSender
{
    public string Name => "disabled";

    public Task SendAsync(ContactEmail email, CancellationToken ct = default)
    {
        throw new InvalidOperationException("Email sending is not configured. Set RESEND_API_KEY or EMAIL_ADDRESS + EMAIL_PASSWORD.");
    }
}
