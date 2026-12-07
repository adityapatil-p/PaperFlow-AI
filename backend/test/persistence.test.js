import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import {
  createQuestion,
  getQuestions,
  updateQuestion,
} from "../src/controllers/question.controller.js"
import {
  createBlueprint,
  getBlueprints,
  updateBlueprint,
} from "../src/controllers/blueprint.controller.js"
import { Question } from "../src/models/Question.js"
import { Blueprint } from "../src/models/Blueprint.js"

const USER_ID = "507f1f77bcf86cd799439011"
const BLUEPRINT_ID = "507f1f77bcf86cd799439012"

const originalQuestionMethods = {
  create: Question.create,
  find: Question.find,
  countDocuments: Question.countDocuments,
  findOneAndUpdate: Question.findOneAndUpdate,
}

const originalBlueprintMethods = {
  create: Blueprint.create,
  find: Blueprint.find,
  countDocuments: Blueprint.countDocuments,
  findOneAndUpdate: Blueprint.findOneAndUpdate,
}

afterEach(() => {
  Object.assign(Question, originalQuestionMethods)
  Object.assign(Blueprint, originalBlueprintMethods)
})

test("question schema retains model answers, difficulty, keywords, and supported types", async () => {
  const question = new Question({
    questionText: "Persist a complete question",
    modelAnswer: "The answer remains attached to the question.",
    subjectId: USER_ID,
    marks: 2,
    difficulty: "hard",
    questionType: "True / False",
    keywords: ["persistence", " schema "],
    createdBy: USER_ID,
  })

  await question.validate()
  const savedShape = question.toObject()
  assert.equal(savedShape.modelAnswer, "The answer remains attached to the question.")
  assert.equal(savedShape.difficulty, "hard")
  assert.equal(savedShape.questionType, "True / False")
  assert.deepEqual(savedShape.keywords, ["persistence", "schema"])

  const invalidQuestion = new Question({
    questionText: "Invalid difficulty",
    subjectId: USER_ID,
    marks: 2,
    difficulty: "impossible",
    createdBy: USER_ID,
  })
  await assert.rejects(invalidQuestion.validate(), /difficulty/)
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

function createBlueprintPayload() {
  return {
    name: "QA Blueprint",
    description: "",
    subjectId: USER_ID,
    totalMarks: 50,
    rows: [{ label: "Section A", questionCount: 5, marksPerQuestion: 10 }],
    sections: [{
      id: "section-a",
      label: "Section A",
      questionType: "short-answer",
      questionCount: 5,
      marksPerQuestion: 10,
      totalMarks: 50,
    }],
    questionGroups: [{ number: 1, unit: "Unit 1", totalMarks: 50 }],
    locked: true,
    lockedPatternValue: "custom",
    lockedTotalMarks: 50,
  }
}

test("question create, list, and update retain the selected workspace subject", async () => {
  const createdQuestion = {
    _id: BLUEPRINT_ID,
    subjectId: USER_ID,
    questionText: "Persist this question",
    modelAnswer: "Persist its model answer",
    marks: 2,
    difficulty: "hard",
    keywords: ["persistence"],
  }
  let savedPayload
  let listFilter
  let updateFilter
  let updatePayload

  Question.create = async (payload) => {
    savedPayload = payload
    return createdQuestion
  }
  Question.find = (filter) => {
    listFilter = filter
    return createQuery([createdQuestion])
  }
  Question.countDocuments = async () => 1
  Question.findOneAndUpdate = async (filter, payload) => {
    updateFilter = filter
    updatePayload = payload
    return { ...createdQuestion, ...payload }
  }

  const createResponseValue = createResponse()
  const errors = []
  await createQuestion(
    {
      body: {
        questionText: "Persist this question",
        modelAnswer: "Persist its model answer",
        subjectId: USER_ID,
        marks: 2,
        difficulty: "hard",
        keywords: ["persistence"],
        bloomLevel: "Understand",
        questionType: "Short Answer",
      },
      user: { _id: USER_ID },
    },
    createResponseValue,
    (error) => errors.push(error),
  )

  assert.deepEqual(errors, [])
  assert.equal(createResponseValue.statusCode, 201)
  assert.equal(savedPayload.subjectId, USER_ID)
  assert.equal(savedPayload.createdBy, USER_ID)
  assert.equal(savedPayload.modelAnswer, "Persist its model answer")
  assert.equal(savedPayload.difficulty, "hard")
  assert.deepEqual(savedPayload.keywords, ["persistence"])

  const listResponse = createResponse()
  await getQuestions(
    { query: { subjectId: USER_ID }, user: { _id: USER_ID } },
    listResponse,
    (error) => errors.push(error),
  )
  assert.equal(listFilter.createdBy, USER_ID)
  assert.equal(listFilter.subjectId, USER_ID)
  assert.equal(listResponse.body.data.questions[0].subjectId, USER_ID)

  const updateResponse = createResponse()
  await updateQuestion(
    {
      params: { id: BLUEPRINT_ID },
      body: {
        questionText: "Updated question",
        modelAnswer: "Updated model answer",
        subjectId: USER_ID,
        marks: 3,
        difficulty: "easy",
        keywords: ["updated"],
      },
      user: { _id: USER_ID },
    },
    updateResponse,
    (error) => errors.push(error),
  )
  assert.deepEqual(errors, [])
  assert.equal(updateFilter._id, BLUEPRINT_ID)
  assert.equal(updateFilter.createdBy, USER_ID)
  assert.equal(updatePayload.questionText, "Updated question")
  assert.equal(updatePayload.modelAnswer, "Updated model answer")
  assert.equal(updatePayload.subjectId, USER_ID)
  assert.equal(updatePayload.difficulty, "easy")
  assert.deepEqual(updatePayload.keywords, ["updated"])
  assert.equal(updateResponse.body.data.question.questionText, "Updated question")
})

test("blueprint create, list, and update preserve subject, marks, sections, and lock state", async () => {
  const payload = createBlueprintPayload()
  let savedPayload
  let listFilter
  let updateFilter
  let updatePayload

  Blueprint.create = async (data) => {
    savedPayload = data
    return { ...data, _id: BLUEPRINT_ID }
  }
  Blueprint.find = (filter) => {
    listFilter = filter
    return createQuery([{ ...payload, _id: BLUEPRINT_ID }])
  }
  Blueprint.countDocuments = async () => 1
  Blueprint.findOneAndUpdate = async (filter, data) => {
    updateFilter = filter
    updatePayload = data
    return { ...payload, ...data, _id: BLUEPRINT_ID }
  }

  const createResponseValue = createResponse()
  const errors = []
  await createBlueprint(
    { body: payload, user: { _id: USER_ID } },
    createResponseValue,
    (error) => errors.push(error),
  )
  assert.deepEqual(errors, [])
  assert.equal(createResponseValue.statusCode, 201)
  assert.equal(savedPayload.subjectId, USER_ID)
  assert.equal(savedPayload.totalMarks, 50)
  assert.equal(savedPayload.locked, true)
  assert.equal(savedPayload.lockedTotalMarks, 50)
  assert.equal(savedPayload.sections[0].totalMarks, 50)

  const listResponse = createResponse()
  await getBlueprints(
    { query: { subjectId: USER_ID }, user: { _id: USER_ID } },
    listResponse,
    (error) => errors.push(error),
  )
  assert.equal(listFilter.createdBy, USER_ID)
  assert.equal(listFilter.subjectId, USER_ID)
  assert.equal(listResponse.body.data.blueprints[0].subjectId, USER_ID)

  const updateResponse = createResponse()
  await updateBlueprint(
    {
      params: { id: BLUEPRINT_ID },
      body: { locked: false, lockedTotalMarks: 50 },
      user: { _id: USER_ID },
    },
    updateResponse,
    (error) => errors.push(error),
  )
  assert.deepEqual(errors, [])
  assert.equal(updateFilter._id, BLUEPRINT_ID)
  assert.equal(updateFilter.createdBy, USER_ID)
  assert.equal(updatePayload.locked, false)
  assert.equal(updatePayload.lockedTotalMarks, 50)
  assert.equal(updateResponse.body.data.blueprint.totalMarks, 50)
})

test("disabled blueprint distributions do not require a marks total", async () => {
  const payload = {
    ...createBlueprintPayload(),
    unitDistribution: [],
    bloomDistribution: [],
    coDistribution: [],
    unitDistributionEnabled: false,
    bloomDistributionEnabled: false,
    coDistributionEnabled: false,
  }
  let savedPayload
  let createCount = 0
  Blueprint.create = async (data) => {
    createCount += 1
    savedPayload = data
    return { ...data, _id: BLUEPRINT_ID }
  }

  const response = createResponse()
  await createBlueprint(
    { body: payload, user: { _id: USER_ID } },
    response,
    (error) => assert.fail(error),
  )

  assert.equal(response.statusCode, 201)
  assert.equal(savedPayload.totalMarks, 50)
  assert.equal(savedPayload.unitDistributionEnabled, false)
  assert.equal(savedPayload.bloomDistributionEnabled, false)
  assert.equal(savedPayload.coDistributionEnabled, false)
  assert.deepEqual(savedPayload.unitDistribution, [])

  const invalidResponse = createResponse()
  await createBlueprint(
    {
      body: {
        ...payload,
        unitDistributionEnabled: true,
        unitDistribution: [{ unitId: "unit-1", unitLabel: "Unit 1", marks: 10 }],
      },
      user: { _id: USER_ID },
    },
    invalidResponse,
    (error) => assert.fail(error),
  )

  assert.equal(invalidResponse.statusCode, 400)
  assert.match(invalidResponse.body.message, /Unit distribution total \(10\)/)
  assert.equal(createCount, 1)
})
