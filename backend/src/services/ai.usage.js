const GEMINI_PRICING_USD_PER_MILLION_TOKENS = {
  "gemini-4-hydrogen": { input: 1.5, output: 7.5 },
  "gemini-4-neon": { input: 3, output: 15 },
  "gemini-4-carbon": { input: 4, output: 20 },
}

export function estimateAIUsageCost(promptTokens, completionTokens, model) {
  const pricing = GEMINI_PRICING_USD_PER_MILLION_TOKENS[model]
  if (!pricing || (!promptTokens && !completionTokens)) return null

  const inputCost = (promptTokens / 1_000_000) * pricing.input
  const outputCost = (completionTokens / 1_000_000) * pricing.output
  return Number((inputCost + outputCost).toFixed(8))
}
