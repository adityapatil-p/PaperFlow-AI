import OpenAI from "openai"

const BLOOM_LEVELS = [
  "remember",
  "understand",
  "apply",
  "analyze",
  "evaluate",
  "create",
]

const BLOOM_DEFINITIONS = {
  remember: "Recall and recognize basic facts and terminology",
  understand: "Explain ideas and concepts in your own words",
  apply: "Use knowledge to solve problems in new situations",
  analyze: "Break information into parts and examine the relationships between them",
  evaluate: "Judge and justify decisions against defined criteria",
  create: "Produce original work by combining elements in novel ways",
}

let openai = null

function getOpenAIClient() {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY not configured. Please set it in .env")
    }
    openai = new OpenAI({ apiKey })
  }
  return openai
}

function buildBloomClassificationPrompt(questionText, subjectName, unit, existingBloom = null) {
  const levels = BLOOM_LEVELS.map((l) => `- ${l}: ${BLOOM_DEFINITIONS[l]}`).join("\n")
  const existingNote = existingBloom
    ? `\n\nCurrent teacher-assigned Bloom level: ${existingBloom}. Consider this but make your own independent assessment.`
    : ""
  return `You are an expert in educational assessment and Bloom's Taxonomy.

Classify the following question into ONE Bloom's Taxonomy level.

Subject: ${subjectName || "Unknown"}
Unit: ${unit || "Unknown"}
${existingNote}

Question: "${questionText}"

Bloom's Taxonomy Levels:
${levels}

Respond ONLY with a JSON object in this exact format:
{
  "bloomLevel": "one of: remember, understand, apply, analyze, evaluate, create",
  "rationale": "Brief explanation of why this level fits (max 2 sentences)",
  "confidence": number between 0 and 100,
  "detectedVerbs": ["action", "verbs", "found"]
}

Do not include any additional text, markdown, or explanation outside the JSON.`
}

function buildCoMappingPrompt(questionText, subjectName, courseOutcomes, existingCO = null) {
  const cos = courseOutcomes
    .map((co) => `- ${co.code}: ${co.description}`)
    .join("\n")

  const existingNote = existingCO
    ? `\n\nCurrent teacher-assigned Course Outcome: ${existingCO}. Consider this but make your own independent assessment.`
    : ""

  return `You are an expert in curriculum design and Course Outcome (CO) mapping.

Map the following question to the MOST APPROPRIATE Course Outcome from the provided list.

Subject: ${subjectName || "Unknown"}
${existingNote}

Question: "${questionText}"

Available Course Outcomes:
${cos}

Respond ONLY with a JSON object in this exact format:
{
  "coCode": "the CO code (e.g., CO1, CO2) or 'NONE' if no outcome fits well",
  "rationale": "Brief explanation of why this CO maps to the question (max 2 sentences)",
  "confidence": number between 0 and 100
}

If no CO is a good fit, return "NONE" for coCode and explain why.
Do not include any additional text, markdown, or explanation outside the JSON.`
}

async function callOpenAI(prompt, model = "gpt-4o-mini", maxTokens = 500) {
  const client = getOpenAIClient()
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: "You are a precise educational assessment assistant. Respond only with valid JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.1,
    max_tokens: maxTokens,
    response_format: { type: "json_object" },
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error("Empty response from AI provider")
  }

  const usage = response.usage
  const tokensUsed = usage ? {
    promptTokens: usage.prompt_tokens,
    completionTokens: usage.completion_tokens,
    totalTokens: usage.total_tokens,
  } : { promptTokens: 0, completionTokens: 0, totalTokens: 0 }

  try {
    const parsed = JSON.parse(content)
    return { ...parsed, tokensUsed }
  } catch (parseError) {
    throw new Error(`Failed to parse AI response as JSON: ${parseError.message}`)
  }
}

export async function classifyBloomLevel(questionText, subjectName, unit, existingBloom = null) {
  if (!questionText || typeof questionText !== "string") {
    throw new Error("Question text is required")
  }

  const prompt = buildBloomClassificationPrompt(questionText, subjectName, unit, existingBloom)
  const result = await callOpenAI(prompt)

  // Validate response
  if (!BLOOM_LEVELS.includes(result.bloomLevel)) {
    throw new Error(`Invalid bloom level returned: ${result.bloomLevel}`)
  }

  if (typeof result.confidence !== "number" || result.confidence < 0 || result.confidence > 100) {
    throw new Error("Invalid confidence value")
  }

  return {
    bloomLevel: result.bloomLevel,
    rationale: result.rationale || "",
    confidence: Math.round(result.confidence),
    detectedVerbs: Array.isArray(result.detectedVerbs) ? result.detectedVerbs : [],
    provider: "openai",
    model: "gpt-4o-mini",
    tokensUsed: result.tokensUsed || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
  }
}

export async function mapCourseOutcome(questionText, subjectName, courseOutcomes, existingCO = null) {
  if (!questionText || typeof questionText !== "string") {
    throw new Error("Question text is required")
  }
  if (!Array.isArray(courseOutcomes) || courseOutcomes.length === 0) {
    throw new Error("At least one course outcome is required")
  }

  const prompt = buildCoMappingPrompt(questionText, subjectName, courseOutcomes, existingCO)
  const result = await callOpenAI(prompt)

  // Validate response
  if (typeof result.coCode !== "string") {
    throw new Error("Invalid CO code in response")
  }

  if (typeof result.confidence !== "number" || result.confidence < 0 || result.confidence > 100) {
    throw new Error("Invalid confidence value")
  }

  return {
    coCode: result.coCode,
    rationale: result.rationale || "",
    confidence: Math.round(result.confidence),
    provider: "openai",
    model: "gpt-4o-mini",
    tokensUsed: result.tokensUsed || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
  }
}

const VALID_QUESTION_TYPES = [
  "MCQ",
  "Short Answer",
  "Long Answer",
  "Essay",
  "Problem Solving",
  "Case Study",
  "Diagram",
  "Derivation",
  "Proof",
  "Programming",
  "Other",
]

function buildQuestionGenerationPrompt(params) {
  const { subjectName, unit, syllabusContext, questionType, marks, bloomLevel, courseOutcome, count, coOptions } = params
  
  const coInfo = courseOutcome 
    ? `Course Outcome: ${courseOutcome}` 
    : (coOptions && coOptions.length > 0 
      ? `Available Course Outcomes:\n${coOptions.map(co => `- ${co.code}: ${co.description}`).join("\n")}\nMap to the most relevant CO if applicable, otherwise use "Unmapped"`
      : "Course Outcome: Unmapped")

  return `You are an expert question paper setter for university examinations.

Generate ${count} question(s) for the following requirements:

Subject: ${subjectName || "Unknown"}
Unit: ${unit || "Unknown"}
${syllabusContext ? `Syllabus Context: ${syllabusContext}` : ""}

Question Type: ${questionType}
Marks per Question: ${marks}
Bloom Level: ${bloomLevel} (${BLOOM_DEFINITIONS[bloomLevel] || ""})
${coInfo}

Requirements:
1. Each question must be appropriate for the specified marks and question type
2. Bloom level must be exactly: ${bloomLevel}
3. Questions must be relevant to the unit and subject
4. Use appropriate academic language and depth
5. For sub-questions (parts), distribute marks appropriately
6. If questionType allows sub-parts, include 2-3 sub-parts with appropriate marks distribution

Respond ONLY with a JSON object in this exact format:
{
  "questions": [
    {
      "questionText": "Main question text",
      "marks": ${marks},
      "unit": "${unit}",
      "bloomLevel": "${bloomLevel}",
      "courseOutcome": "CO code or Unmapped",
      "questionType": "${questionType}",
      "subQuestions": [
        { "label": "a", "text": "Sub-question text", "marks": X },
        { "label": "b", "text": "Sub-question text", "marks": Y }
      ],
      "rationale": "Brief explanation of why this question matches the requirements"
    }
  ]
}

Do not include any additional text, markdown, or explanation outside the JSON.`
}

async function generateQuestions(params) {
  const { subjectName, unit, syllabusContext, questionType, marks, bloomLevel, courseOutcome, count, coOptions } = params
  
  if (!subjectName || !unit || !questionType || !marks || !bloomLevel) {
    throw new Error("Missing required parameters: subjectName, unit, questionType, marks, bloomLevel")
  }

  if (!BLOOM_LEVELS.includes(bloomLevel)) {
    throw new Error(`Invalid bloom level: ${bloomLevel}`)
  }

  if (!VALID_QUESTION_TYPES.includes(questionType)) {
    throw new Error(`Invalid question type: ${questionType}`)
  }

  const prompt = buildQuestionGenerationPrompt({ subjectName, unit, syllabusContext, questionType, marks, bloomLevel, courseOutcome, count, coOptions })
  const result = await callOpenAI(prompt, "gpt-4o-mini", 2000)

  // Validate response structure
  if (!result.questions || !Array.isArray(result.questions)) {
    throw new Error("Invalid AI response: missing questions array")
  }

  if (result.questions.length !== count) {
    throw new Error(`Expected ${count} questions, got ${result.questions.length}`)
  }

  // Validate each question
  for (const q of result.questions) {
    if (!q.questionText || typeof q.questionText !== "string") {
      throw new Error("Invalid question: missing questionText")
    }
    if (typeof q.marks !== "number" || q.marks !== marks) {
      throw new Error("Invalid question: marks mismatch")
    }
    if (!BLOOM_LEVELS.includes(q.bloomLevel)) {
      throw new Error(`Invalid bloom level in generated question: ${q.bloomLevel}`)
    }
    if (!VALID_QUESTION_TYPES.includes(q.questionType)) {
      throw new Error(`Invalid question type in generated question: ${q.questionType}`)
    }
    if (q.subQuestions && Array.isArray(q.subQuestions)) {
      for (const sq of q.subQuestions) {
        if (!sq.label || !sq.text || typeof sq.marks !== "number") {
          throw new Error("Invalid sub-question structure")
        }
      }
    }
  }

  return {
    questions: result.questions.map(q => ({
      questionText: q.questionText,
      marks: q.marks,
      unit: q.unit || unit,
      bloomLevel: q.bloomLevel,
      courseOutcome: q.courseOutcome || "Unmapped",
      questionType: q.questionType,
      subQuestions: q.subQuestions || [],
      rationale: q.rationale || ""
    })),
    provider: "openai",
    model: "gpt-4o-mini",
  }
}

export { BLOOM_LEVELS, BLOOM_DEFINITIONS, VALID_QUESTION_TYPES, generateQuestions }