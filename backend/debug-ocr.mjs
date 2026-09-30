import { PDFParse } from "pdf-parse"
import { createWorker } from "tesseract.js"
import { readFileSync } from "node:fs"

async function debugOCR() {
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
      console.log("--- LINES ---")
      const lines = text.split("\n").map((l, i) => `${i+1}: "${l.trim()}"`)
      lines.forEach(l => console.log(l))
      console.log("--- END PAGE ---")
    }
    
    await worker.terminate()
  } catch (error) {
    await parser.destroy()
    console.error("Error:", error)
  }
}

debugOCR()