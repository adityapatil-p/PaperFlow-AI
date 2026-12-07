import { expect, test, type Page } from "@playwright/test"

const workspace = {
  _id: "qa-workspace-001",
  name: "QA Workspace",
  description: "",
  owner: "qa-user",
  subject: "QA Data Mining",
  course: "DM-101",
  branch: "computer-science",
  semester: "semester-6",
  examType: "80",
  totalMarks: 50,
  difficulty: "",
  units: ["Unit 1"],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
}

const testUser = {
  id: "qa-user",
  name: "QA User",
  email: "qa@example.test",
  role: "teacher",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
}

type MockQuestion = Record<string, unknown> & {
  _id: string
  subjectId: string
  questionText: string
}

type MockBlueprint = Record<string, unknown> & {
  _id: string
  subjectId: string
}

interface ApiState {
  questions: MockQuestion[]
  blueprints: MockBlueprint[]
  questionReads: string[]
  blueprintReads: string[]
  questionCreatePayloads: Record<string, unknown>[]
  questionUpdatePayloads: Record<string, unknown>[]
  blueprintCreatePayloads: Record<string, unknown>[]
}

async function mockApi(page: Page, state: ApiState) {
  await page.addInitScript((workspaceId) => {
    localStorage.setItem("paperflow.token", "qa-test-token")
    localStorage.setItem("paperflow.activeWorkspaceId", workspaceId)
    localStorage.setItem(
      "paperflow.activeSubjectId",
      JSON.stringify({
        year: 4,
        semester: 7,
        subjectId: "software-engineering",
      }),
    )
  }, workspace._id)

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
      await route.fulfill({
        json: { success: true, data: { workspaces: [workspace] } },
      })
      return
    }

    if (path === "/api/questions" && method === "GET") {
      const subjectId = url.searchParams.get("subjectId") ?? ""
      state.questionReads.push(subjectId)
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

    if (path === "/api/questions" && method === "POST") {
      const payload = request.postDataJSON() as Record<string, unknown>
      state.questionCreatePayloads.push(payload)
      const question: MockQuestion = {
        ...payload,
        _id: "qa-question-001",
        subjectId: String(payload.subjectId),
        questionText: String(payload.questionText),
        createdAt: "2026-01-02T00:00:00.000Z",
        updatedAt: "2026-01-02T00:00:00.000Z",
      }
      state.questions = [question, ...state.questions]
      await route.fulfill({
        status: 201,
        json: { success: true, data: { question } },
      })
      return
    }

    if (path.startsWith("/api/questions/") && method === "PUT") {
      const id = path.split("/").pop() ?? ""
      const payload = request.postDataJSON() as Record<string, unknown>
      state.questionUpdatePayloads.push(payload)
      const existing = state.questions.find((question) => question._id === id)
      if (!existing) {
        await route.fulfill({
          status: 404,
          json: { success: false, message: "Question not found" },
        })
        return
      }
      const question = { ...existing, ...payload, updatedAt: "2026-01-03T00:00:00.000Z" }
      state.questions = state.questions.map((item) => item._id === id ? question : item)
      await route.fulfill({ json: { success: true, data: { question } } })
      return
    }

    if (path === "/api/blueprints" && method === "GET") {
      const subjectId = url.searchParams.get("subjectId") ?? ""
      state.blueprintReads.push(subjectId)
      const blueprints = state.blueprints.filter((item) => item.subjectId === subjectId)
      await route.fulfill({
        json: {
          success: true,
          data: {
            blueprints,
            pagination: { page: 1, limit: 100, total: blueprints.length, totalPages: 1 },
          },
        },
      })
      return
    }

    if (path === "/api/blueprints" && method === "POST") {
      const payload = request.postDataJSON() as Record<string, unknown>
      state.blueprintCreatePayloads.push(payload)
      const rows = Array.isArray(payload.rows)
        ? payload.rows as Record<string, unknown>[]
        : []
      const blueprint: MockBlueprint = {
        ...payload,
        _id: "qa-blueprint-001",
        rows: rows.map((row, index) => ({
          ...row,
          _id: `qa-row-${index + 1}`,
          totalMarks: Number(row.questionCount) * Number(row.marksPerQuestion),
        })),
        calculatedTotal: Number(payload.totalMarks),
        isValid: true,
        createdBy: testUser.id,
        createdAt: "2026-01-02T00:00:00.000Z",
        updatedAt: "2026-01-02T00:00:00.000Z",
      }
      state.blueprints = [blueprint, ...state.blueprints]
      await route.fulfill({
        status: 201,
        json: { success: true, data: { blueprint } },
      })
      return
    }

    if (path.startsWith("/api/blueprints/") && method === "PUT") {
      const id = path.split("/").pop() ?? ""
      const payload = request.postDataJSON() as Record<string, unknown>
      const existing = state.blueprints.find((item) => item._id === id)
      if (!existing) {
        await route.fulfill({
          status: 404,
          json: { success: false, message: "Blueprint not found" },
        })
        return
      }
      const blueprint = { ...existing, ...payload, updatedAt: "2026-01-03T00:00:00.000Z" }
      state.blueprints = state.blueprints.map((item) => item._id === id ? blueprint : item)
      await route.fulfill({ json: { success: true, data: { blueprint } } })
      return
    }

    await route.fulfill({ json: { success: true, data: {} } })
  })
}

function createApiState(): ApiState {
  return {
    questions: [],
    blueprints: [],
    questionReads: [],
    blueprintReads: [],
    questionCreatePayloads: [],
    questionUpdatePayloads: [],
    blueprintCreatePayloads: [],
  }
}

test("active workspace subject replaces stale catalog subject throughout the dashboard and Question Bank", async ({ page }) => {
  const state = createApiState()
  await mockApi(page, state)

  await page.goto("/workspace")
  const selector = page.locator('[aria-label="Subject selection"]')
  await expect(selector.getByText("QA Data Mining")).toBeVisible()
  await expect(selector.getByText("Software Engineering")).toHaveCount(0)

  const selectedSubject = await page.evaluate(() => {
    const value = localStorage.getItem("paperflow.activeSubjectId")
    return value ? JSON.parse(value).subjectId : null
  })
  expect(selectedSubject).toBe(workspace._id)

  await page.goto("/workspace/question-bank")
  await expect.poll(() => state.questionReads.includes(workspace._id)).toBe(true)
  expect(state.questionReads).not.toContain("software-engineering")
})

test("Question Bank creates and edits questions through the API and reloads server data", async ({ page }) => {
  const state = createApiState()
  await mockApi(page, state)

  await page.goto("/workspace/question-bank")
  await page.getByRole("button", { name: "Add Question" }).first().click()
  await page.getByTestId("question-text").fill("Explain a testable persistence flow.")
  await page.getByLabel("Model Answer").fill("Save the answer with the question.")
  await page.getByLabel("Keywords").fill("persistence, API")
  await page.getByTestId("question-save-btn").click()

  await expect(page.getByRole("status")).toContainText("Question saved successfully.")
  await expect(page.getByText("Explain a testable persistence flow.").first()).toBeVisible()
  expect(state.questionCreatePayloads).toHaveLength(1)
  expect(state.questionCreatePayloads[0]).toMatchObject({
    subjectId: workspace._id,
    questionText: "Explain a testable persistence flow.",
    modelAnswer: "Save the answer with the question.",
    difficulty: "medium",
    keywords: ["persistence", "API"],
    marks: 2,
    bloomLevel: "Understand",
    questionType: "Short Answer",
  })

  await page.reload()
  await expect(page.getByText("Explain a testable persistence flow.").first()).toBeVisible()
  await page.getByTestId("question-edit-btn").click()
  await expect(page.getByLabel("Model Answer")).toHaveValue("Save the answer with the question.")
  await expect(page.getByLabel("Keywords")).toHaveValue("persistence, API")
  await page.getByTestId("question-text").fill("Explain the persisted update flow.")
  await page.getByLabel("Model Answer").fill("Update the saved answer.")
  await page.getByTestId("question-save-btn").click()

  await expect(page.getByRole("status")).toContainText("Question updated successfully.")
  await expect(page.getByText("Explain the persisted update flow.").first()).toBeVisible()
  expect(state.questionUpdatePayloads).toHaveLength(1)
  expect(state.questionUpdatePayloads[0]).toMatchObject({
    subjectId: workspace._id,
    questionText: "Explain the persisted update flow.",
    modelAnswer: "Update the saved answer.",
    difficulty: "medium",
    keywords: ["persistence", "API"],
  })

  await page.reload()
  await expect(page.getByText("Explain the persisted update flow.").first()).toBeVisible()
})

test("locked blueprint is restored from the API after local session state is cleared", async ({ page }) => {
  const state = createApiState()
  await mockApi(page, state)

  await page.goto("/workspace/blueprint")
  await page.getByRole("button", { name: "Custom", exact: true }).click()
  await page.getByRole("spinbutton", { name: "Custom total marks" }).fill("50")
  await page.getByRole("button", { name: "Custom Structure" }).click()
  await page.getByRole("button", { name: "Auto-distribute" }).click()
  await page.getByRole("button", { name: "Lock Blueprint" }).click()

  await expect(page.getByText("50-mark blueprint is locked and ready for paper generation.")).toBeVisible()
  expect(state.blueprintCreatePayloads).toHaveLength(1)
  expect(state.blueprintCreatePayloads[0]).toMatchObject({
    subjectId: workspace._id,
    totalMarks: 50,
    locked: true,
    lockedTotalMarks: 50,
  })
  expect(state.blueprintCreatePayloads[0].sections).toHaveLength(1)

  await page.evaluate(() => sessionStorage.clear())
  await page.reload()

  await expect(page.getByText("50-mark blueprint is locked and ready for paper generation.")).toBeVisible()
  await expect(page.getByText("Selected: 50 marks")).toBeVisible()
  expect(state.blueprintReads).toContain(workspace._id)
})
