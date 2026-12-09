import { expect, test, type Page } from "@playwright/test"

const CNS_SUBJECT_ID = "cryptography-network-security"
const CNS_UNIT_TITLES = [
  "Introduction to Cryptography",
  "Symmetric Key Cryptography",
  "Asymmetric Key Cryptography",
  "Message Integrity and Authentication",
  "Network Security",
] as const

type MockQuestion = Record<string, unknown> & {
  _id: string
  subjectId: string
  questionText: string
  unit: string
  reviewStatus: string
  extractionStatus: string
}

type MockGeneratedPaper = Record<string, unknown> & {
  _id: string
  subjectId: string
  totalMarks: number
  questions: Array<Record<string, unknown>>
  questionGroups?: unknown
}

interface GenerationApiState {
  questions: MockQuestion[]
  sharedReads: string[]
  blueprintCreates: Array<Record<string, unknown>>
  generatedPapers: MockGeneratedPaper[]
  generatedPaperCreates: Array<Record<string, unknown>>
  generatedPaperReads: string[]
}

const testUser = {
  id: "qa-user",
  name: "QA User",
  email: "qa@example.test",
  role: "teacher",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
}

// A workspace whose stored units deliberately use generic labels that do not
// match the canonical CNS syllabus titles. Generation must still resolve the
// canonical subject units for the selected academic subject.
const workspace = {
  _id: "qa-cns-workspace",
  name: "CNS QA Workspace",
  description: "",
  owner: "qa-user",
  subject: "Cryptography and Network Security",
  course: "BTECHCSE701T",
  branch: "Computer Science and Engineering",
  semester: "Semester 7",
  examType: "University Examination",
  totalMarks: 70,
  difficulty: "",
  units: ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5"],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
}

function objectId(index: number): string {
  return index.toString(16).padStart(24, "0")
}

function createEligibleCnsQuestions(): MockQuestion[] {
  const questions: MockQuestion[] = []
  CNS_UNIT_TITLES.forEach((unit, unitIndex) => {
    for (let questionIndex = 0; questionIndex < 4; questionIndex += 1) {
      const sequence = unitIndex * 4 + questionIndex + 1
      questions.push({
        _id: objectId(sequence),
        subjectId: CNS_SUBJECT_ID,
        questionText: `Eligible CNS question ${sequence} for ${unit}`,
        modelAnswer: "",
        marks: 7,
        difficulty: "medium",
        unit,
        topic: unit,
        bloomLevel: "Understand",
        courseOutcome: `CO${unitIndex + 1}`,
        questionType: "Short Answer",
        keywords: [],
        questionNumber: String(questionIndex + 1),
        sourcePaperId: null,
        sourceInstitution: "RTMNU",
        sourceExamType: "University Examination",
        sourceSession: "Winter",
        sourceYear: 2025,
        sourcePage: "",
        extractionStatus: "Verified",
        reviewStatus: "Approved",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      })
    }
  })
  return questions
}

function createApiState(): GenerationApiState {
  return {
    questions: createEligibleCnsQuestions(),
    sharedReads: [],
    blueprintCreates: [],
    generatedPapers: [],
    generatedPaperCreates: [],
    generatedPaperReads: [],
  }
}

async function mockGenerationApi(page: Page, state: GenerationApiState, initialMarks = 70) {
  await page.addInitScript(({ workspaceId, marks }) => {
    localStorage.setItem("paperflow.token", "qa-test-token")
    localStorage.setItem("paperflow.activeWorkspaceId", workspaceId)
    localStorage.setItem("paperflow.activePaperMarks", String(marks))
    localStorage.setItem(
      "paperflow.activeSubjectId",
      JSON.stringify({
        year: 4,
        semester: 7,
        subjectId: "cryptography-network-security",
      }),
    )
  }, { workspaceId: workspace._id, marks: initialMarks })

  await page.route("**/api/**", async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname
    const method = request.method()

    if (path === "/api/auth/me") {
      await route.fulfill({ json: { success: true, data: { user: testUser } } })
      return
    }

    if (path === "/api/workspaces" && method === "GET") {
      await route.fulfill({ json: { success: true, data: { workspaces: [workspace] } } })
      return
    }

    if (path === "/api/questions/shared" && method === "GET") {
      const subjectId = url.searchParams.get("subjectId") ?? ""
      state.sharedReads.push(subjectId)
      const questions = state.questions.filter((question) => question.subjectId === subjectId)
      await route.fulfill({
        json: {
          success: true,
          data: {
            questions,
            pagination: { page: 1, limit: 100, total: questions.length, totalPages: 1 },
          },
        },
      })
      return
    }

    if (path === "/api/blueprints" && method === "POST") {
      const payload = request.postDataJSON() as Record<string, unknown>
      state.blueprintCreates.push(payload)
      await route.fulfill({
        status: 201,
        json: {
          success: true,
          data: {
            blueprint: {
              ...payload,
              _id: "qa-generation-blueprint-001",
              createdBy: testUser.id,
              createdAt: "2026-01-01T00:00:00.000Z",
              updatedAt: "2026-01-01T00:00:00.000Z",
            },
          },
        },
      })
      return
    }

    if (path === "/api/generated-papers" && method === "POST") {
      const payload = request.postDataJSON() as Record<string, unknown>
      state.generatedPaperCreates.push(payload)
      const paper: MockGeneratedPaper = {
        ...payload,
        _id: "qa-generated-paper-001",
        subjectId: String(payload.subjectId),
        totalMarks: Number(payload.totalMarks),
        questions: Array.isArray(payload.questions) ? payload.questions : [],
        generatedBy: testUser.id,
        generatedAt: "2026-01-01T00:00:00.000Z",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      }
      state.generatedPapers = [paper]
      await route.fulfill({ status: 201, json: { success: true, data: { paper } } })
      return
    }

    if (path.startsWith("/api/generated-papers/") && method === "GET") {
      const id = decodeURIComponent(path.split("/").pop() ?? "")
      state.generatedPaperReads.push(id)
      const paper = state.generatedPapers.find((item) => item._id === id)
      if (!paper) {
        await route.fulfill({
          status: 404,
          json: { success: false, message: "Generated paper not found" },
        })
        return
      }
      await route.fulfill({ json: { success: true, data: { paper } } })
      return
    }

    await route.fulfill({ json: { success: true, data: {} } })
  })
}

async function selectMarks(page: Page, marks: 35 | 50 | 70) {
  await expect(page.getByText(`Target: ${marks} marks`)).toBeVisible({ timeout: 10_000 })
}

async function generateAndExpectPaper(page: Page, marks: 35 | 50 | 70) {
  await selectMarks(page, marks)
  await page.getByRole("button", { name: /Generate Set A/ }).click()

  await expect(page.getByText("Unable to generate paper")).toHaveCount(0, { timeout: 12_000 })
  await expect(page.getByRole("button", { name: String(marks), exact: true }).first()).toBeVisible({ timeout: 12_000 })
  await expect(page.getByText("Eligible CNS question 1 for Introduction to Cryptography")).toBeVisible()
}

function attemptedMarks(payload: Record<string, unknown>): number {
  const groups = payload.questionGroups as Array<{
    type: string
    questions: Array<{ marks: number }>
  }>
  return groups.reduce(
    (sum, group) => sum + (group.type === "choice" ? group.questions[0]?.marks ?? 0 : group.questions.reduce((groupSum, question) => groupSum + question.marks, 0)),
    0,
  )
}

function selectedSourceIds(payload: Record<string, unknown>): string[] {
  const groups = payload.questionGroups as Array<{
    questions: Array<{ subQuestions: Array<{ sourceQuestionId?: string }> }>
  }>
  return groups.flatMap((group) =>
    group.questions.flatMap((question) =>
      question.subQuestions.map((subQuestion) => subQuestion.sourceQuestionId ?? ""),
    ),
  )
}

test("CNS automatic generation resolves canonical units, preserves OR structure, and persists 70 marks", async ({ page }) => {
  const state = createApiState()
  await mockGenerationApi(page, state)

  await page.goto("/workspace/generate-paper")
  await expect.poll(() => state.sharedReads.includes(CNS_SUBJECT_ID)).toBe(true)

  await generateAndExpectPaper(page, 70)

  await expect.poll(() => state.generatedPaperCreates.length).toBe(1)
  const payload = state.generatedPaperCreates[0]
  expect(payload.subjectId).toBe(CNS_SUBJECT_ID)
  expect(payload.totalMarks).toBe(70)
  expect(attemptedMarks(payload)).toBe(70)

  const groups = payload.questionGroups as Array<{
    unit: string
    type: string
    questions: Array<{ marks: number; subQuestions: Array<{ marks: number }> }>
  }>
  expect(groups).toHaveLength(5)
  expect(groups.every((group) => group.type === "choice" && group.questions.length === 2)).toBe(true)
  expect(groups.every((group) => group.questions.every((question) => question.marks === 14))).toBe(true)
  expect(groups.every((group) => group.questions.every((question) => question.subQuestions.map((subQuestion) => subQuestion.marks).join(",") === "7,7"))).toBe(true)

  const sourceIds = selectedSourceIds(payload)
  expect(sourceIds).toHaveLength(20)
  expect(new Set(sourceIds).size).toBe(20)
  expect(sourceIds.every((id) => /^[0-9a-f]{24}$/.test(id))).toBe(true)

  await expect.poll(() => state.generatedPapers.length).toBe(1)
  const readBack = await page.evaluate(async () => {
    const paperId = "qa-generated-paper-001"
    const response = await fetch(`/api/generated-papers/${paperId}`)
    return response.json()
  })
  expect(readBack).toMatchObject({
    success: true,
    data: {
      paper: {
        _id: "qa-generated-paper-001",
        subjectId: CNS_SUBJECT_ID,
        totalMarks: 70,
      },
    },
  })
  expect(state.generatedPaperReads).toContain("qa-generated-paper-001")
})

test("CNS automatic generation produces exact 35-mark and 50-mark totals", async ({ page }) => {
  const state = createApiState()
  await mockGenerationApi(page, state, 35)

  await page.goto("/workspace/generate-paper")
  await expect.poll(() => state.sharedReads.includes(CNS_SUBJECT_ID)).toBe(true)

  await generateAndExpectPaper(page, 35)
  await expect.poll(() => state.generatedPaperCreates.length).toBe(1)
  expect(state.generatedPaperCreates[0].totalMarks).toBe(35)
  expect(attemptedMarks(state.generatedPaperCreates[0])).toBe(35)

  const groups35 = state.generatedPaperCreates[0].questionGroups as Array<{
    questions: Array<{ marks: number; subQuestions: Array<{ marks: number }> }>
  }>
  expect(groups35.every((group) => group.questions.every((question) => question.marks === 7))).toBe(true)
  expect(groups35.every((group) => group.questions.every((question) => question.subQuestions.map((subQuestion) => subQuestion.marks).join(",") === "3,4"))).toBe(true)

  const sourceIds35 = selectedSourceIds(state.generatedPaperCreates[0])
  expect(new Set(sourceIds35).size).toBe(20)

  await mockGenerationApi(page, state, 50)
  await page.goto("/workspace/generate-paper")
  await expect.poll(() => state.sharedReads.filter((subjectId) => subjectId === CNS_SUBJECT_ID).length).toBeGreaterThan(1)

  await generateAndExpectPaper(page, 50)
  await expect.poll(() => state.generatedPaperCreates.length).toBe(2)
  expect(state.generatedPaperCreates[1].totalMarks).toBe(50)
  expect(attemptedMarks(state.generatedPaperCreates[1])).toBe(50)

  const groups50 = state.generatedPaperCreates[1].questionGroups as Array<{
    questions: Array<{ marks: number; subQuestions: Array<{ marks: number }> }>
  }>
  expect(groups50.every((group) => group.questions.every((question) => question.marks === 10))).toBe(true)
  expect(groups50.every((group) => group.questions.every((question) => question.subQuestions.map((subQuestion) => subQuestion.marks).join(",") === "5,5"))).toBe(true)

  const sourceIds50 = selectedSourceIds(state.generatedPaperCreates[1])
  expect(new Set(sourceIds50).size).toBe(20)
})

test("unit normalization accepts zero-padded and typographic-dash unit labels", async ({ page }) => {
  const state = createApiState()
  state.questions = state.questions.map((question, index) => {
    const unitNumber = Math.floor(index / 4) + 1
    const roman = ["I", "II", "III", "IV", "V"][unitNumber - 1]
    return {
      ...question,
      unit: unitNumber % 2 === 0 ? `Unit 0${unitNumber}` : `Unit – ${roman}`,
    }
  })
  await mockGenerationApi(page, state)

  await page.goto("/workspace/generate-paper")
  await expect.poll(() => state.sharedReads.includes(CNS_SUBJECT_ID)).toBe(true)

  await generateAndExpectPaper(page, 70)
  await expect.poll(() => state.generatedPaperCreates.length).toBe(1)
  expect(attemptedMarks(state.generatedPaperCreates[0])).toBe(70)
  expect(new Set(selectedSourceIds(state.generatedPaperCreates[0])).size).toBe(20)
})
