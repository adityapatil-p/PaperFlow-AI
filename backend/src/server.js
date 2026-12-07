import "dotenv/config"
import app from "./app.js"
import { connectDB } from "./config/db.js"
import { resolveJwtExpiresIn } from "./config/jwt.js"

const REQUIRED_ENV = ["PORT", "MONGO_URI", "JWT_SECRET"]

const missing = REQUIRED_ENV.filter((key) => !process.env[key])

if (missing.length > 0) {
  console.error(`Missing required environment variable(s): ${missing.join(", ")}`)
  console.error("Create a .env file based on .env.example before starting the server.")
  process.exit(1)
}

async function start() {
  try {
    resolveJwtExpiresIn()
    await connectDB()

    const port = process.env.PORT
    app.listen(port, () => {
      console.log(`PaperFlow API running on http://localhost:${port}`)
    })
  } catch (error) {
    console.error("Failed to start server:", error.message)
    process.exit(1)
  }
}

start()
