export class AIServiceError extends Error {
  constructor(message, code = "AI_PROVIDER_ERROR", statusCode = 502) {
    super(message)
    this.name = "AIServiceError"
    this.code = code
    this.statusCode = statusCode
  }
}

export function handleAIServiceError(error, res, next) {
  if (!(error instanceof AIServiceError)) {
    return next(error)
  }

  return res.status(error.statusCode).json({
    success: false,
    message: error.message,
  })
}

export function getPublicAIErrorMessage(error) {
  return error instanceof AIServiceError
    ? error.message
    : "AI provider request failed."
}
