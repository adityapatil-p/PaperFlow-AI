import { OAuth2Client } from "google-auth-library"

const oauthClient = new OAuth2Client()
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/
const NETWORK_ERROR_CODES = new Set([
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
  "ECONNREFUSED",
])

export class GoogleAuthError extends Error {
  constructor(message, status) {
    super(message)
    this.name = "GoogleAuthError"
    this.status = status
  }
}

function isGoogleServiceUnavailable(error) {
  const status = error?.response?.status
  return (
    status === 429 ||
    (typeof status === "number" && status >= 500) ||
    NETWORK_ERROR_CODES.has(error?.code)
  )
}

export async function verifyGoogleCredential(
  credential,
  { clientId = process.env.GOOGLE_CLIENT_ID, client = oauthClient } = {},
) {
  if (typeof clientId !== "string" || !clientId.trim()) {
    throw new GoogleAuthError("Google sign-in is not configured.", 503)
  }

  if (typeof credential !== "string" || !credential.trim()) {
    throw new GoogleAuthError("A Google credential is required.", 400)
  }

  let ticket
  try {
    ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId.trim(),
    })
  } catch (error) {
    if (isGoogleServiceUnavailable(error)) {
      throw new GoogleAuthError("Google sign-in is temporarily unavailable.", 503)
    }
    if (error instanceof Error) {
      throw new GoogleAuthError("Google credential is invalid or expired.", 401)
    }
    throw error
  }

  const payload = ticket.getPayload()
  if (
    !payload?.sub ||
    typeof payload.email !== "string" ||
    payload.email_verified !== true
  ) {
    throw new GoogleAuthError("Google account email must be verified.", 401)
  }

  const email = payload.email.trim().toLowerCase()
  if (!EMAIL_PATTERN.test(email)) {
    throw new GoogleAuthError("Google account email is invalid.", 401)
  }

  return {
    subject: payload.sub,
    email,
    name: typeof payload.name === "string" && payload.name.trim()
      ? payload.name.trim()
      : email.split("@")[0],
    hostedDomain: typeof payload.hd === "string" ? payload.hd : "",
  }
}
