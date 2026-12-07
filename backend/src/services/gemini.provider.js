import { GoogleGenAI } from "@google/genai"
import { AIServiceError } from "./ai.errors.js"

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen"
export const GEMINI_TIMEOUT_MS = 25000
const MAX_ATTEMPTS = 2
const RETRY_DELAY_MS = 250
const NETWORK_ERROR_CODES = new Set(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EAI_AGAIN"])

function getStatusCode(error) {
  const status = Number(error?.status ?? error?.statusCode ?? error?.response?.status)
  return Number.isInteger(status) ? status : null
}

function isRetryable(error) {
  const status = getStatusCode(error)
  return status === 429
    || (status !== null && status >= 500)
    || NETWORK_ERROR_CODES.has(error?.code)
    || /timeout/i.test(error?.name ?? "")
}

function toAIServiceError(error) {
  if (error instanceof AIServiceError) return error

  const status = getStatusCode(error)
  if (status === 429) {
    return new AIServiceError(
      "Gemini is rate limited. Please try again shortly.",
      "AI_RATE_LIMITED",
      429,
    )
  }
  if (status === 401 || status === 403) {
    return new AIServiceError(
      "Gemini authentication failed. Verify GEMINI_API_KEY.",
      "AI_AUTH_FAILED",
      503,
    )
  }
  if (/timeout/i.test(error?.name ?? "") || error?.code === "ETIMEDOUT") {
    return new AIServiceError(
      "Gemini request timed out. Please try again.",
      "AI_TIMEOUT",
      504,
    )
  }
  if (status === 400 || status === 404) {
    return new AIServiceError(
      "Gemini rejected the request. Verify GEMINI_MODEL and its structured-output support.",
      "AI_MODEL_OR_REQUEST_ERROR",
      502,
    )
  }
  return new AIServiceError(
    "Gemini is temporarily unavailable. Please try again.",
    "AI_UNAVAILABLE",
    503,
  )
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export function createGeminiProvider({
  env = process.env,
  clientFactory = (options) => new GoogleGenAI(options),
  sleep = wait,
} = {}) {
  let client
  let configuredApiKey

  function getClient(apiKey) {
    if (!client || configuredApiKey !== apiKey) {
      client = clientFactory({ apiKey })
      configuredApiKey = apiKey
    }
    return client
  }

  async function generateStructured({ prompt, schema, systemInstruction }) {
    if (typeof prompt !== "string" || !prompt.trim() || !schema || typeof schema !== "object") {
      throw new AIServiceError("A prompt and JSON schema are required.", "AI_INVALID_REQUEST", 400)
    }

    const apiKey = env.GEMINI_API_KEY?.trim()
    if (!apiKey) {
      throw new AIServiceError(
        "AI service is not configured. Set GEMINI_API_KEY.",
        "AI_NOT_CONFIGURED",
        503,
      )
    }

    const model = env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL
    if (!/^[A-Za-z0-9._-]{1,120}$/.test(model)) {
      throw new AIServiceError("GEMINI_MODEL is invalid.", "AI_INVALID_CONFIGURATION", 503)
    }

    const ai = getClient(apiKey)
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        const interaction = await ai.interactions.create(
          {
            model,
            input: prompt,
            system_instruction: systemInstruction,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema,
            },
            store: false,
          },
          {
            timeout_ms: GEMINI_TIMEOUT_MS,
            retries: { strategy: "none" },
          },
        )

        if (interaction?.status && interaction.status !== "completed") {
          throw new AIServiceError(
            "Gemini did not complete the request.",
            "AI_INVALID_RESPONSE",
            502,
          )
        }

        if (typeof interaction?.output_text !== "string" || !interaction.output_text.trim()) {
          throw new AIServiceError(
            "Gemini returned an empty response.",
            "AI_INVALID_RESPONSE",
            502,
          )
        }

        let data
        try {
          data = JSON.parse(interaction.output_text)
        } catch {
          throw new AIServiceError(
            "Gemini returned invalid JSON.",
            "AI_INVALID_RESPONSE",
            502,
          )
        }

        const promptTokens = Number(interaction.usage?.total_input_tokens) || 0
        const completionTokens = Number(interaction.usage?.total_output_tokens) || 0
        return {
          data,
          provider: "gemini",
          model: interaction.model || model,
          tokensUsed: {
            promptTokens,
            completionTokens,
            totalTokens: promptTokens + completionTokens,
          },
        }
      } catch (error) {
        if (error instanceof AIServiceError) throw error
        if (attempt + 1 < MAX_ATTEMPTS && isRetryable(error)) {
          await sleep(RETRY_DELAY_MS * (attempt + 1))
          continue
        }
        throw toAIServiceError(error)
      }
    }

    throw new AIServiceError("Gemini is temporarily unavailable. Please try again.", "AI_UNAVAILABLE", 503)
  }

  return { generateStructured }
}

export const geminiProvider = createGeminiProvider()
