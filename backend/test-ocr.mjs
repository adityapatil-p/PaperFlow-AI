import { PDFParse } from "pdf-parse"
import { createWorker } from "tesseract.js"
import { readFileSync } from "node:fs"

async function testOCR() {
  const dataBuffer = readFileSync("./uploads/cns-winter-2023.pdf")
  
  const parser = new PDFParse({ data: dataBuffer })
  try {
    const screenshotResult = await parser.getScreenshot({})
    await parser.destroy()

    console.log("PDF Pages:", screenshotResult.pages.length)
    
    const worker = await createWorker("eng")
    
    for (const page of screenshotResult.pages) {
      console.log(`\n========== PAGE ${page.pageNumber} ==========`)
      const result = await worker.recognize(page.data)
      const text = result.data.text || ""
      console.log("Confidence:", result.data.confidence)
      console.log("Text length:", text.length)
      console.log("--- FULL OCR TEXT ---")
      console.log(text)
      console.log("--- END PAGE ---")
    }
    
    await worker.terminate()
  } catch (error) {
    await parser.destroy()
    console.error("Error:", error)
  }
}

testOCR()