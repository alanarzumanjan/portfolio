using Microsoft.AspNetCore.Mvc;

public enum ResultStatus
{
    Ok,
    NotFound,
    BadRequest,
    Conflict
}

public record ServiceResult<T>(ResultStatus Status, T? Data, string? Error)
{
    public static ServiceResult<T> Ok(T data) => new(ResultStatus.Ok, data, null);
    public static ServiceResult<T> NotFound(string error) => new(ResultStatus.NotFound, default, error);
    public static ServiceResult<T> BadRequest(string error) => new(ResultStatus.BadRequest, default, error);
    public static ServiceResult<T> Conflict(string error) => new(ResultStatus.Conflict, default, error);
}

public static class ServiceResultExtensions
{
    public static ActionResult ToResponse<T>(this ControllerBase controller, ServiceResult<T> result, string message)
    {
        if (result.Status == ResultStatus.Ok)
            Console.WriteLine(message);

        return result.Status switch
        {
            ResultStatus.Ok => controller.Ok(new { message, data = result.Data }),
            ResultStatus.NotFound => controller.NotFound(result.Error),
            ResultStatus.BadRequest => controller.BadRequest(result.Error),
            ResultStatus.Conflict => controller.Conflict(result.Error),
            _ => controller.StatusCode(500, result.Error)
        };
    }
}
