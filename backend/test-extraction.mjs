import mongoose from "mongoose"
import { readFileSync } from "node:fs"
import { extractQuestionsFromPdfBuffer } from "./src/services/extraction.service.js"
import { Question } from "./src/models/Question.js"
import { PreviousPaper } from "./src/models/PreviousPaper.js"
import { User } from "./src/models/User.js"

async function runTest() {
  await mongoose.connect("mongodb://127.0.0.1:27017/paperflow")
  console.log("Connected to MongoDB")

  const testUser = await User.findOne()
  if (!testUser) {
    console.log("No user found, creating test user")
    const newUser = await User.create({
      email: "test@test.com",
      password: "test123",
      name: "Test User",
    })
    console.log("Created user:", newUser._id)
  }
  const user = await User.findOne()
  console.log("Using user:", user._id)

  const paperId = "6abb99bd5af195e54a54a193"
  let paper = await PreviousPaper.findById(paperId)
  if (!paper) {
    console.log("Paper not found, creating it...")
    paper = await PreviousPaper.create({
      _id: paperId,
      title: "Cryptography and Network Security - Winter 2023",
      subjectId: "cryptography-network-security",
      courseCode: "",
      examType: "Regular",
      session: "Winter",
      year: 2023,
      sourceUrl: "https://www.rtmnuonline.com",
      sourceName: "RTMNUOnline",
      verified: true,
      institution: "RTMNU",
      institutionType: "University",
      university: "RTMNU",
      branchFull: "Computer Engineering",
      scheme: "CBCS",
      totalMarks: 70,
      verificationNote: "",
      createdBy: user._id,
    })
    console.log("Created paper:", paper._id)
  }

  // Clean up old test questions for this paper (disabled for non-destructive test)
  // console.log("Cleaning up old questions...")
  // const deleteResult = await Question.deleteMany({ sourcePaperId: paperId, createdBy: user._id })
  // console.log(`Deleted ${deleteResult.deletedCount} old questions`)

  const sourceInfo = {
    sourcePaperId: paperId,
    subjectId: paper.subjectId,
    sourceInstitution: paper.institution,
    sourceExamType: paper.examType,
    sourceSession: paper.session,
    sourceYear: paper.year,
  }

  console.log("Source info:", sourceInfo)

  const dataBuffer = readFileSync("./uploads/cns-winter-2023.pdf")

  console.log("\n=== FIRST EXTRACTION RUN ===")
  const result1 = await extractQuestionsFromPdfBuffer(dataBuffer, sourceInfo, user._id)
  console.log("Result:", JSON.stringify(result1, null, 2))

  console.log("\n=== QUESTIONS IN DB AFTER FIRST RUN ===")
  const questions1 = await Question.find({ sourcePaperId: paperId, createdBy: user._id }).sort({ questionNumber: 1 })
  for (const q of questions1) {
    console.log(`--- Q${q.questionNumber} (${q._id}) ---`)
    console.log(`  sourcePage: ${q.sourcePage}`)
    console.log(`  marks: ${q.marks}`)
    console.log(`  questionType: ${q.questionType}`)
    console.log(`  extractionStatus: ${q.extractionStatus}`)
    console.log(`  reviewStatus: ${q.reviewStatus}`)
    console.log(`  questionText: ${q.questionText.substring(0, 200)}...`)
  }
  console.log(`Total: ${questions1.length}`)

  console.log("\n=== SECOND EXTRACTION RUN (should skip all) ===")
  const result2 = await extractQuestionsFromPdfBuffer(dataBuffer, sourceInfo, user._id)
  console.log("Result:", JSON.stringify(result2, null, 2))

  console.log("\n=== QUESTIONS IN DB AFTER SECOND RUN ===")
  const questions2 = await Question.find({ sourcePaperId: paperId, createdBy: user._id }).sort({ questionNumber: 1 })
  for (const q of questions2) {
    console.log(`--- Q${q.questionNumber} (${q._id}) ---`)
    console.log(`  sourcePage: ${q.sourcePage}`)
    console.log(`  marks: ${q.marks}`)
    console.log(`  questionType: ${q.questionType}`)
    console.log(`  extractionStatus: ${q.extractionStatus}`)
    console.log(`  reviewStatus: ${q.reviewStatus}`)
    console.log(`  questionText: ${q.questionText.substring(0, 200)}...`)
  }
  console.log(`Total: ${questions2.length}`)

  await mongoose.disconnect()
  console.log("\nDone")
}

runTest().catch(console.error)