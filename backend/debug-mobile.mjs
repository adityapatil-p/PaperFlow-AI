import { PDFParse } from "pdf-parse";
import { createWorker } from "tesseract.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function cleanText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\t/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/[ \u00a0]{2,}/g, " ")
    .trim();
}

async function debugMobile() {
  const filepath = join(process.cwd(), 'downloads', 'mobile-computing-winter-2023.pdf');
  const dataBuffer = readFileSync(filepath);
  
  // Try direct text extraction
  const parser = new PDFParse({ data: dataBuffer });
  const textResult = await parser.getText();
  await parser.destroy();
  console.log('=== Direct text extraction ===');
  console.log('Pages:', textResult.totalPages);
  console.log('Text length:', textResult.text?.length || 0);
  console.log('First 2000 chars:');
  console.log(textResult.text?.substring(0,2000));
  
  // If insufficient, try OCR
  if (!textResult.text || textResult.text.trim().length < 50) {
    console.log('\n=== Trying OCR ===');
    const parser2 = new PDFParse({ data: dataBuffer });
    const screenshotResult = await parser2.getScreenshot({});
    await parser2.destroy();
    console.log('Screenshot pages:', screenshotResult.pages?.length);
    const worker = await createWorker("eng");
    for (const page of screenshotResult.pages) {
      const result = await worker.recognize(page.data);
      console.log(`\n--- Page ${page.pageNumber} OCR ---`);
      console.log(result.data.text?.substring(0,2000));
    }
    await worker.terminate();
  }
}

debugMobile().catch(console.error);