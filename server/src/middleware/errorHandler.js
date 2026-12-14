export function errorHandler(error, _request, response, _next) {
  if (error instanceof SyntaxError && Object.hasOwn(error, "body")) {
    return response.status(400).json({
      message: "Malformed JSON request",
      errors: [{ field: "body", message: "Request body must contain valid JSON" }],
    });
  }

  const statusCode = error.statusCode || 500;

  if (statusCode === 400 && error.errors) {
    return response.status(400).json({
      message: error.message,
      errors: error.errors,
    });
  }

  if (error.name === "CastError") {
    return response.status(400).json({
      message: "Invalid resource identifier",
      errors: [{ field: error.path, message: "Must be a valid identifier" }],
    });
  }

  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));

    return response.status(400).json({
      message: "Validation failed",
      errors,
    });
  }

  if (error.code === 11000) {
    return response.status(409).json({
      message: "A duplicate application record already exists",
    });
  }

  return response.status(statusCode).json({
    message: statusCode === 500 ? "Internal server error" : error.message,
  });
}
