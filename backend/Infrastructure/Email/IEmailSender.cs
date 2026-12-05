public record ContactEmail(string Subject, string Text, string ReplyToName, string ReplyToEmail);

public interface IEmailSender
{
    string Name { get; }
    Task SendAsync(ContactEmail email, CancellationToken ct = default);
}
