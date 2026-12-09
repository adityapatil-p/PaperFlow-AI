import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import {
  getCnsQuestionDiagnostics,
  getSharedQuestions,
} from "../src/controllers/question.controller.js"
import { authorizeQuestionDiagnostics } from "../src/middleware/questionDiagnostics.middleware.js"
import { Question } from "../src/models/Question.js"

const originalQuestionMethods = {
  aggregate: Question.aggregate,
  find: Question.find,
  countDocuments: Question.countDocuments,
}
const originalAllowedEmails = process.env.QUESTION_DIAGNOSTICS_ALLOWED_EMAILS

afterEach(() => {
  Object.assign(Question, originalQuestionMethods)
  if (originalAllowedEmails === undefined) {
    delete process.env.QUESTION_DIAGNOSTICS_ALLOWED_EMAILS
  } else {
    process.env.QUESTION_DIAGNOSTICS_ALLOWED_EMAILS = originalAllowedEmails
  }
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

function createQuery(results) {
  const query = {
    sort() {
      return query
    },
    skip() {
      return query
    },
    limit: async () => results,
  }
  return query
}

test("CNS diagnostics reuse the shared eligibility filter and only return counts", async () => {
  let sharedFilter
  let aggregatePipeline
  Question.find = (filter) => {
    sharedFilter = filter
    return createQuery([])
  }
  Question.countDocuments = async () => 0
  Question.aggregate = async (pipeline) => {
    aggregatePipeline = pipeline
    return [{
      total: [{ count: 9 }],
      approved: [{ count: 6 }],
      verified: [{ count: 5 }],
      approvedAndVerified: [{ count: 3 }],
      eligibleByUnit: [
        { _id: "Unit 1", count: 2 },
        { _id: "", count: 1 },
      ],
    }]
  }

  const sharedResponse = createResponse()
  await getSharedQuestions(
    { query: { subjectId: "cryptography-network-security" } },
    sharedResponse,
    assert.fail,
  )

  const diagnosticsResponse = createResponse()
  await getCnsQuestionDiagnostics({}, diagnosticsResponse, assert.fail)

  const expectedFilter = {
    subjectId: "cryptography-network-security",
    reviewStatus: "Approved",
    extractionStatus: "Verified",
  }
  assert.deepEqual(sharedFilter, expectedFilter)
  assert.deepEqual(
    aggregatePipeline[1].$facet.approvedAndVerified[0].$match,
    expectedFilter,
  )
  assert.deepEqual(
    aggregatePipeline[1].$facet.eligibleByUnit[0].$match,
    expectedFilter,
  )
  assert.deepEqual(diagnosticsResponse.body, {
    success: true,
    data: {
      counts: {
        total: 9,
        approved: 6,
        verified: 5,
        approvedAndVerified: 3,
      },
      eligibleByUnit: [
        { unit: "Unit 1", count: 2 },
        { unit: "(unspecified)", count: 1 },
      ],
    },
  })
  assert.equal("questionText" in diagnosticsResponse.body.data, false)
  assert.equal("questions" in diagnosticsResponse.body.data, false)
})

test("question diagnostics authorization fails closed and matches the configured email", () => {
  const response = createResponse()
  let nextCalled = false
  delete process.env.QUESTION_DIAGNOSTICS_ALLOWED_EMAILS

  authorizeQuestionDiagnostics({ user: { email: "teacher@example.edu" } }, response, () => {
    nextCalled = true
  })

  assert.equal(response.statusCode, 403)
  assert.equal(nextCalled, false)

  process.env.QUESTION_DIAGNOSTICS_ALLOWED_EMAILS = "first@example.edu, Teacher@Example.edu"
  const allowedResponse = createResponse()
  authorizeQuestionDiagnostics({ user: { email: "teacher@example.edu" } }, allowedResponse, () => {
    nextCalled = true
  })

  assert.equal(allowedResponse.statusCode, null)
  assert.equal(nextCalled, true)
})
