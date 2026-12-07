import assert from "node:assert/strict"
import { afterEach, beforeEach, test } from "node:test"
import jwt from "jsonwebtoken"
import { login, register } from "../src/controllers/auth.controller.js"
import { resolveJwtExpiresIn } from "../src/config/jwt.js"
import { User } from "../src/models/User.js"

const originalJwtSecret = process.env.JWT_SECRET
const originalJwtExpiresIn = process.env.JWT_EXPIRES_IN
const originalFindOne = User.findOne
const originalCreate = User.create
const TEST_SECRET = "test-only-jwt-secret"
const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60

beforeEach(() => {
  process.env.JWT_SECRET = TEST_SECRET
  process.env.JWT_EXPIRES_IN = "7d"
})

afterEach(() => {
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET
  } else {
    process.env.JWT_SECRET = originalJwtSecret
  }

  if (originalJwtExpiresIn === undefined) {
    delete process.env.JWT_EXPIRES_IN
  } else {
    process.env.JWT_EXPIRES_IN = originalJwtExpiresIn
  }

  User.findOne = originalFindOne
  User.create = originalCreate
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

function assertSevenDayToken(token) {
  const payload = jwt.verify(token, TEST_SECRET)
  assert.equal(typeof payload.iat, "number")
  assert.equal(payload.exp - payload.iat, SEVEN_DAYS_IN_SECONDS)
  return payload
}

test("defaults a missing JWT_EXPIRES_IN to the existing seven-day lifetime", () => {
  delete process.env.JWT_EXPIRES_IN
  assert.equal(resolveJwtExpiresIn(), "7d")
})

test("accepts supported timespans and treats digit-only values as seconds", () => {
  assert.equal(resolveJwtExpiresIn(" 12h "), "12h")
  assert.equal(resolveJwtExpiresIn("3600"), 3600)
  assert.equal(resolveJwtExpiresIn(60), 60)
})

test("rejects malformed, zero, and unsafe expiration values", () => {
  for (const value of ["forever", "0", "0d", "-1h", "1 hour", "9007199254740992"]) {
    assert.throws(() => resolveJwtExpiresIn(value), /Invalid JWT_EXPIRES_IN/)
  }
})

test("registration creates a user response with a valid seven-day token", async () => {
  const createdAt = new Date("2026-01-01T00:00:00.000Z")
  User.findOne = async () => null
  User.create = async (data) => ({
    ...data,
    _id: "test-user-id",
    role: "teacher",
    createdAt,
    updatedAt: createdAt,
  })

  const response = createResponse()
  const errors = []
  await register(
    { body: { name: "QA User", email: "qa@example.com", password: "test-password" } },
    response,
    (error) => errors.push(error),
  )

  assert.deepEqual(errors, [])
  assert.equal(response.statusCode, 201)
  assert.equal(response.body.success, true)
  const payload = assertSevenDayToken(response.body.data.token)
  assert.equal(payload.id, "test-user-id")
})

test("login returns a valid seven-day token for a valid user", async () => {
  const createdAt = new Date("2026-01-01T00:00:00.000Z")
  const user = {
    _id: "test-user-id",
    name: "QA User",
    email: "qa@example.com",
    role: "teacher",
    createdAt,
    updatedAt: createdAt,
    comparePassword: async (password) => password === "test-password",
  }
  User.findOne = () => ({
    select: async () => user,
  })

  const response = createResponse()
  const errors = []
  await login(
    { body: { email: "qa@example.com", password: "test-password" } },
    response,
    (error) => errors.push(error),
  )

  assert.deepEqual(errors, [])
  assert.equal(response.statusCode, 200)
  assert.equal(response.body.success, true)
  const payload = assertSevenDayToken(response.body.data.token)
  assert.equal(payload.id, "test-user-id")
})
