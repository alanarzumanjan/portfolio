public interface ICaptchaVerifier
{
    bool Enabled { get; }
    Task<bool> VerifyAsync(string? token, string? remoteIp, CancellationToken ct = default);
}
