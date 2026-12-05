public enum SpamCheck
{
    Ok,
    Bot,
    CaptchaFailed
}

public class SpamGuard
{
    private readonly ICaptchaVerifier _captcha;

    public SpamGuard(ICaptchaVerifier captcha)
    {
        this._captcha = captcha;
    }

    public async Task<SpamCheck> CheckAsync(string? honeypot, string? captchaToken, HttpContext context)
    {
        if (!string.IsNullOrWhiteSpace(honeypot))
        {
            Console.WriteLine("🤖 Honeypot field is filled, request ignored");
            return SpamCheck.Bot;
        }

        var ip = context.Connection.RemoteIpAddress?.ToString();
        if (!await _captcha.VerifyAsync(captchaToken, ip, context.RequestAborted))
        {
            Console.WriteLine("🤖 Captcha check failed");
            return SpamCheck.CaptchaFailed;
        }

        return SpamCheck.Ok;
    }
}
