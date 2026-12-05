using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

public class SmtpEmailSender : IEmailSender
{
    private readonly string _address;
    private readonly string _password;
    private readonly string _name;

    public string Name => "Gmail SMTP";

    public SmtpEmailSender(string address, string password, string name)
    {
        _address = address;
        _password = password;
        _name = name;
    }

    public async Task SendAsync(ContactEmail email, CancellationToken ct = default)
    {
        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(_name, _address));
        message.To.Add(new MailboxAddress(_name, _address));
        message.ReplyTo.Add(new MailboxAddress(email.ReplyToName, email.ReplyToEmail));
        message.Subject = email.Subject;
        message.Body = new TextPart("plain") { Text = email.Text };

        using var client = new SmtpClient { Timeout = 15000 };
        await client.ConnectAsync("smtp.gmail.com", 587, SecureSocketOptions.StartTls, ct);
        await client.AuthenticateAsync(_address, _password, ct);
        await client.SendAsync(message, ct);
        await client.DisconnectAsync(true, ct);
    }
}
