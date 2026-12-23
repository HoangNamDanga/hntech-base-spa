using System.Net;

namespace HNTech.Core.Exceptions;

public class BaseException : Exception
{
    public HttpStatusCode StatusCode { get; }
    public string? ErrorCode { get; }

    public BaseException(
        string message,
        HttpStatusCode statusCode = HttpStatusCode.BadRequest,
        string? errorCode = null)
        : base(message)
    {
        StatusCode = statusCode;
        ErrorCode = errorCode;
    }

    public BaseException(
        string message,
        Exception innerException,
        HttpStatusCode statusCode = HttpStatusCode.BadRequest,
        string? errorCode = null)
        : base(message, innerException)
    {
        StatusCode = statusCode;
        ErrorCode = errorCode;
    }
}

public sealed class NotFoundException : BaseException
{
    public NotFoundException(string message, string? errorCode = "NOT_FOUND")
        : base(message, HttpStatusCode.NotFound, errorCode) { }
}

public sealed class ConflictException : BaseException
{
    public ConflictException(string message, string? errorCode = "CONFLICT")
        : base(message, HttpStatusCode.Conflict, errorCode) { }
}

public sealed class ValidationDomainException : BaseException
{
    public ValidationDomainException(string message, string? errorCode = "BAD_REQUEST")
        : base(message, HttpStatusCode.BadRequest, errorCode) { }
}
