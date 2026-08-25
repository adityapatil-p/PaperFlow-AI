export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500
  let message = err.message || "Internal server error"

  if (err.name === "CastError" && err.kind === "ObjectId") {
    status = 400
    message = "Invalid ID format"
  }

  if (err.name === "ValidationError") {
    status = 400
    const firstError = Object.values(err.errors)[0]
    message = firstError?.message || "Validation failed"
  }

  if (err.code === 11000) {
    status = 409
    message = "A record with this value already exists"
  }

  const isProduction = process.env.NODE_ENV === "production"

  res.status(status).json({
    success: false,
    message,
    ...(isProduction ? {} : { stack: err.stack }),
  })
}