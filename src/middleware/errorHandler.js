const { fail } = require("../utils/response");

function notFound(_req, res) {
  return fail(res, "Route not found", 404);
}

function errorHandler(err, _req, res, _next) {
  console.error("[AgriSense]", err.message || err);

  if (err instanceof SyntaxError && "body" in err) {
    return fail(res, "Invalid JSON body", 400);
  }

  if (err instanceof Error && err.message.includes("Only image files")) {
    return fail(res, err.message, 400);
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return fail(res, "Image too large. Max size is 8MB.", 400);
  }

  if (err.name === "MulterError") {
    return fail(res, err.message || "Upload failed", 400);
  }

  const status = err.status || err.statusCode || 500;
  return fail(
    res,
    status === 500 ? "Internal server error" : err.message,
    status,
    process.env.NODE_ENV === "development" ? { stack: err.stack } : null
  );
}

module.exports = { notFound, errorHandler };
