import assert from "node:assert/strict"
import { test } from "node:test"
import { GoogleAuthError, verifyGoogleCredential } from "../src/services/google-auth.service.js"
import { User } from "../src/models/User.js"

test("Google sign-in requires a configured Web Client ID", async () => {
  let verifierCalled = false
  await assert.rejects(
    verifyGoogleCredential("test-credential", {
      clientId: "",
      client: {
        verifyIdToken: async () => {
          verifierCalled = true
        },
      },
    }),
    (error) => error instanceof GoogleAuthError && error.status === 503,
  )
  assert.equal(verifierCalled, false)
})

test("Google ID tokens are verified for the configured audience and normalized", async () => {
  let verificationOptions
  const identity = await verifyGoogleCredential("test-credential", {
    clientId: "test-web-client",
    client: {
      verifyIdToken: async (options) => {
        verificationOptions = options
        return {
          getPayload: () => ({
            sub: "google-user-id",
            email: "QA.User@GMAIL.COM",
            email_verified: true,
            name: " QA User ",
            hd: "gmail.com",
          }),
        }
      },
    },
  })

  assert.deepEqual(verificationOptions, {
    idToken: "test-credential",
    audience: "test-web-client",
  })
  assert.deepEqual(identity, {
    subject: "google-user-id",
    email: "qa.user@gmail.com",
    name: "QA User",
    hostedDomain: "gmail.com",
  })
})

test("Google sign-in rejects unverified email claims", async () => {
  await assert.rejects(
    verifyGoogleCredential("test-credential", {
      clientId: "test-web-client",
      client: {
        verifyIdToken: async () => ({
          getPayload: () => ({
            sub: "google-user-id",
            email: "qa.user@example.com",
            email_verified: false,
          }),
        }),
      },
    }),
    (error) => error instanceof GoogleAuthError && error.status === 401,
  )
})

test("Google verification distinguishes invalid credentials from service outages", async () => {
  await assert.rejects(
    verifyGoogleCredential("test-credential", {
      clientId: "test-web-client",
      client: {
        verifyIdToken: async () => {
          throw new Error("invalid token")
        },
      },
    }),
    (error) => error instanceof GoogleAuthError && error.status === 401,
  )

  await assert.rejects(
    verifyGoogleCredential("test-credential", {
      clientId: "test-web-client",
      client: {
        verifyIdToken: async () => {
          const error = new Error("temporary network failure")
          error.code = "ECONNRESET"
          throw error
        },
      },
    }),
    (error) => error instanceof GoogleAuthError && error.status === 503,
  )
})

test("Google-only accounts can be created without a password and cannot use password login", async () => {
  const user = new User({
    name: "QA User",
    email: "qa.user@gmail.com",
    googleSub: "google-user-id",
  })

  await user.validate()
  assert.equal(await user.comparePassword("unused-test-password"), false)
})
