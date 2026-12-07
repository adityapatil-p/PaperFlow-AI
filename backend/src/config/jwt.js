const DEFAULT_JWT_EXPIRES_IN = "7d"
const JWT_TIMESPAN_PATTERN = /^[1-9]\d*(?:ms|s|m|h|d|w|y)$/i

export function resolveJwtExpiresIn(value = process.env.JWT_EXPIRES_IN) {
  if (value == null || (typeof value === "string" && value.trim() === "")) {
    return DEFAULT_JWT_EXPIRES_IN
  }

  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) {
    return value
  }

  if (typeof value === "string") {
    const normalized = value.trim()

    if (/^\d+$/.test(normalized)) {
      const seconds = Number(normalized)
      if (Number.isSafeInteger(seconds) && seconds > 0) {
        return seconds
      }
    } else if (JWT_TIMESPAN_PATTERN.test(normalized)) {
      return normalized
    }
  }

  throw new Error(
    'Invalid JWT_EXPIRES_IN. Use a positive number of seconds or a timespan such as "7d".',
  )
}
