import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { classifyBloom, mapCourseOutcome } from "../src/controllers/ai.controller.js"
import { generateQuestions as generateQuestionsController } from "../src/controllers/aiGenerateQuestions.controller.js"
import { Blueprint } from "../src/models/Blueprint.js"
import { AIServiceError } from "../src/services/ai.errors.js"
import { createAIService } from "../src/services/ai.service.js"
import { createGeminiProvider, geminiProvider } from "../src/services/gemini.provider.js"
import { resolveAISubjectContext } from "../src/services/ai.subject.js"
import { estimateAIUsageCost } from "../src/services/ai.usage.js"
import { Workspace } from "../src/models/Workspace.js"

const originalGeminiGenerate = geminiProvider.generateStructured
const originalBlueprintFindOne = Blueprint.findOne
const originalWorkspaceFindOne = Workspace.findOne
const TEST_USER_ID = "507f1f77bcf86cd799439011"
const TEST_BLUEPRINT_ID = "507f1f77bcf86cd799439012"

afterEach(() => {
  geminiProvider.generateStructured = originalGeminiGenerate
  Blueprint.findOne = originalBlueprintFindOne
  Workspace.findOne = originalWorkspaceFindOne
})

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
}

function createQuestionResult(overrides = {}) {
  return {
    questionText: "Apply the method to solve the stated problem.",
    marks: 5,
    unit: "Arrays & Linked Lists",
    bloomLevel: "apply",
    difficulty: "hard",
    courseOutcome: "Unmapped",
    questionType: "Short Answer",
    subQuestions: [],
    rationale: "It applies the requested concept.",
    ...overrides,
  }
}

function createBlueprint() {
  return {
    _id: TEST_BLUEPRINT_ID,
    subjectId: "data-structures",
    totalMarks: 5,
    lockedTotalMarks: 5,
    isValid: true,
    locked: true,
    sections: [{
      questionType: "short-answer",
      questionCount: 1,
      marksPerQuestion: 5,
      totalMarks: 5,
    }],
    questionGroups: [{
      unit: "Arrays & Linked Lists",
      questions: [{ label: "Q1", marks: 5 }],
    }],
    rows: [],
    unitDistributionEnabled: false,
    bloomDistributionEnabled: false,
    coDistributionEnabled: false,
  }
}

test("Gemini provider rejects a missing key without creating a client", async () => {
  let clientCreated = false
  const provider = createGeminiProvider({
    env: {},
    clientFactory: () => {
      clientCreated = true
      return {}
    },
  })

  await assert.rejects(
    provider.generateStructured({ prompt: "test", schema: { type: "object" } }),
    (error) => error instanceof AIServiceError
      && error.code === "AI_NOT_CONFIGURED"
      && error.statusCode === 503,
  )
  assert.equal(clientCreated, false)
})

test("Gemini provider parses structured JSON and normalizes token usage", async () => {
  let request
  const provider = createGeminiProvider({
    env: { GEMINI_API_KEY: "test-key", GEMINI_MODEL: "gemini-test" },
    clientFactory: () => ({
      interactions: {
        async create(params, options) {
          request = { params, options }
          return {
            status: "completed",
            model: "gemini-test",
            output_text: '{"ok":true}',
            usage: { total_input_tokens: 11, total_output_tokens: 7 },
          }
        },
      },
    }),
  })

  const result = await provider.generateStructured({
    prompt: "Return JSON",
    schema: { type: "object" },
    systemInstruction: "Use structured output.",
  })

  assert.deepEqual(result, {
    data: { ok: true },
    provider: "gemini",
    model: "gemini-test",
    tokensUsed: { promptTokens: 11, completionTokens: 7, totalTokens: 18 },
  })
  assert.equal(request.params.store, false)
  assert.equal(request.params.response_format.mime_type, "application/json")
  assert.equal(request.options.timeout_ms > 0, true)
  assert.deepEqual(request.options.retries, { strategy: "none" })
})

test("Gemini provider rejects malformed JSON without returning a successful result", async () => {
  const provider = createGeminiProvider({
    env: { GEMINI_API_KEY: "test-key" },
    clientFactory: () => ({
      interactions: {
        async create() {
          return { status: "completed", output_text: "not-json" }
        },
      },
    }),
  })

  await assert.rejects(
    provider.generateStructured({ prompt: "Return JSON", schema: { type: "object" } }),
    (error) => error instanceof AIServiceError
      && error.code === "AI_INVALID_RESPONSE"
      && error.statusCode === 502,
  )
})

test("Gemini provider retries a rate limit once and reports a safe rate-limit error", async () => {
  let attempts = 0
  const provider = createGeminiProvider({
    env: { GEMINI_API_KEY: "test-key" },
    sleep: async () => {},
    clientFactory: () => ({
      interactions: {
        async create() {
          attempts++
          throw Object.assign(new Error("provider detail"), { status: 429 })
        },
      },
    }),
  })

  await assert.rejects(
    provider.generateStructured({ prompt: "Return JSON", schema: { type: "object" } }),
    (error) => error instanceof AIServiceError
      && error.code === "AI_RATE_LIMITED"
      && error.statusCode === 429
      && !error.message.includes("provider detail"),
  )
  assert.equal(attempts, 2)
})

test("AI usage estimates use the configured Gemini model rates and omit unknown prices", () => {
  assert.equal(estimateAIUsageCost(1_000_000, 1_000_000, "gemini-4-hydrogen"), 9)
  assert.equal(estimateAIUsageCost(1_000_000, 1_000_000, "gemini-4-carbon"), 24)
  assert.equal(estimateAIUsageCost(100, 100, "unlisted-model"), null)
  assert.equal(estimateAIUsageCost(0, 0, "gemini-4-hydrogen"), null)
})

test("Bloom classification preserves the response fields and rejects invalid model output", async () => {
  const service = createAIService({
    async generateStructured() {
      return {
        data: {
          bloomLevel: "apply",
          rationale: "The question asks the student to use a known method.",
          confidence: 91,
          detectedVerbs: ["solve"],
        },
        provider: "gemini",
        model: "gemini-test",
        tokensUsed: { promptTokens: 10, completionTokens: 5, totalTokens: 15 },
      }
    },
  })

  const suggestion = await service.classifyBloomLevel("Solve this problem.", "Data Structures", "Trees")
  assert.deepEqual(suggestion, {
    bloomLevel: "apply",
    rationale: "The question asks the student to use a known method.",
    confidence: 91,
    detectedVerbs: ["solve"],
    provider: "gemini",
    model: "gemini-test",
    tokensUsed: { promptTokens: 10, completionTokens: 5, totalTokens: 15 },
  })

  const invalidService = createAIService({
    async generateStructured() {
      return {
        data: { ...suggestion, bloomLevel: "invented" },
        provider: "gemini",
        model: "gemini-test",
        tokensUsed: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      }
    },
  })
  await assert.rejects(invalidService.classifyBloomLevel("Question", "Subject"), /required format/)
})

test("CO mapping rejects a code that is not in the supplied outcome list", async () => {
  const service = createAIService({
    async generateStructured() {
      return {
        data: { coCode: "CO99", rationale: "This outcome was invented.", confidence: 80 },
        provider: "gemini",
        model: "gemini-test",
        tokensUsed: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      }
    },
  })

  await assert.rejects(
    service.mapCourseOutcome("Question", "Subject", [{ code: "CO1", description: "Outcome one" }]),
    /required format/,
  )
})

test("question generation validates blueprint limits, difficulty, and response contract", async () => {
  const service = createAIService({
    async generateStructured() {
      return {
        data: { questions: [createQuestionResult({ courseOutcome: "CO1" })] },
        provider: "gemini",
        model: "gemini-test",
        tokensUsed: { promptTokens: 20, completionTokens: 12, totalTokens: 32 },
      }
    },
  })
  const params = {
    subjectName: "Data Structures",
    unit: "Arrays & Linked Lists",
    questionType: "Short Answer",
    marks: 5,
    bloomLevel: "apply",
    difficulty: "hard",
    courseOutcome: "CO1",
    count: 1,
    coOptions: [{ code: "CO1", description: "Apply data structures." }],
    blueprint: createBlueprint(),
  }

  const result = await service.generateQuestions(params)
  assert.equal(result.questions.length, 1)
  assert.equal(result.questions[0].difficulty, "hard")
  assert.equal(result.provider, "gemini")
  assert.equal(result.model, "gemini-test")
  assert.deepEqual(result.tokenUsage, { promptTokens: 20, completionTokens: 12, totalTokens: 32 })

  await assert.rejects(
    service.generateQuestions({ ...params, marks: 6, blueprint: createBlueprint() }),
    (error) => error instanceof AIServiceError && error.statusCode === 400,
  )

  const mismatchedOutcomeService = createAIService({
    async generateStructured() {
      return {
        data: { questions: [createQuestionResult({ courseOutcome: "CO1" })] },
        provider: "gemini",
        model: "gemini-test",
        tokensUsed: { promptTokens: 1, completionTokens: 1, totalTokens: 2 },
      }
    },
  })
  await assert.rejects(
    mismatchedOutcomeService.generateQuestions({ ...params, courseOutcome: "Unmapped" }),
    /required format/,
  )
})

test("subject resolution only returns a workspace owned by the authenticated user", async () => {
  let query
  Workspace.findOne = async (filter) => {
    query = filter
    return null
  }

  const subject = await resolveAISubjectContext("507f1f77bcf86cd799439012", TEST_USER_ID)
  assert.equal(subject, null)
  assert.deepEqual(query, {
    _id: "507f1f77bcf86cd799439012",
    owner: TEST_USER_ID,
  })
})

test("Bloom and CO endpoints preserve their success wrappers with Gemini metadata", async () => {
  geminiProvider.generateStructured = async ({ schema }) => {
    const isBloom = schema.properties.bloomLevel
    return {
      data: isBloom
        ? { bloomLevel: "apply", rationale: "Applies a method.", confidence: 90, detectedVerbs: ["solve"] }
        : { coCode: "CO1", rationale: "Matches the supplied outcome.", confidence: 85 },
      provider: "gemini",
      model: "gemini-test",
      tokensUsed: { promptTokens: 1, completionTokens: 1, totalTokens: 2 },
    }
  }

  const bloomResponse = createResponse()
  await classifyBloom(
    { body: { questionText: "Solve this.", subjectId: "data-structures", unit: "Trees & Heaps" }, user: { _id: TEST_USER_ID } },
    bloomResponse,
    (error) => { throw error },
  )
  assert.equal(bloomResponse.statusCode, 200)
  assert.equal(bloomResponse.body.success, true)
  assert.equal(bloomResponse.body.data.provider, "gemini")

  const coResponse = createResponse()
  await mapCourseOutcome(
    {
      body: {
        questionText: "Explain cryptographic mathematics.",
        subjectId: "cryptography-network-security",
        courseOutcomes: [{ code: "CO1", description: "client text is ignored in favor of catalog data" }],
      },
      user: { _id: TEST_USER_ID },
    },
    coResponse,
    (error) => { throw error },
  )
  assert.equal(coResponse.statusCode, 200)
  assert.equal(coResponse.body.success, true)
  assert.equal(coResponse.body.data.coCode, "CO1")
})

test("question generation endpoint requires a saved owned blueprint and preserves its data wrapper", async () => {
  let blueprintQuery
  let generationCalls = 0
  Blueprint.findOne = (filter) => {
    blueprintQuery = filter
    return { sort: async () => createBlueprint() }
  }
  geminiProvider.generateStructured = async () => {
    generationCalls++
    return {
      data: { questions: [createQuestionResult()] },
      provider: "gemini",
      model: "gemini-test",
      tokensUsed: { promptTokens: 20, completionTokens: 12, totalTokens: 32 },
    }
  }

  const response = createResponse()
  await generateQuestionsController(
    {
      body: {
        subjectId: "data-structures",
        blueprintId: TEST_BLUEPRINT_ID,
        unit: "Arrays & Linked Lists",
        questionType: "Short Answer",
        marks: 5,
        bloomLevel: "apply",
        difficulty: "hard",
        courseOutcome: "Unmapped",
        count: 1,
      },
      user: { _id: TEST_USER_ID },
    },
    response,
    (error) => { throw error },
  )

  assert.equal(response.statusCode, 200, JSON.stringify(response.body))
  assert.equal(response.body.success, true)
  assert.equal(response.body.data.provider, "gemini")
  assert.equal(response.body.data.questions[0].difficulty, "hard")
  assert.deepEqual(blueprintQuery, {
    _id: TEST_BLUEPRINT_ID,
    subjectId: "data-structures",
    createdBy: TEST_USER_ID,
    locked: true,
    isValid: true,
  })

  const incompatibleResponse = createResponse()
  await generateQuestionsController(
    {
      body: {
        subjectId: "data-structures",
        blueprintId: TEST_BLUEPRINT_ID,
        unit: "Trees & Heaps",
        questionType: "Short Answer",
        marks: 5,
        bloomLevel: "apply",
        difficulty: "hard",
        courseOutcome: "Unmapped",
        count: 1,
      },
      user: { _id: TEST_USER_ID },
    },
    incompatibleResponse,
    (error) => { throw error },
  )
  assert.equal(incompatibleResponse.statusCode, 400)
  assert.equal(generationCalls, 1)
})
