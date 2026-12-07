import mongoose from "mongoose"

export async function connectDB() {
  const uri = process.env.MONGO_URI

  if (!uri) {
    throw new Error("Missing required environment variable: MONGO_URI")
  }

  mongoose.connection.on("error", (err) => {
    console.error(`MongoDB connection error: ${err.message}`)
  })

  await mongoose.connect(uri)

  const { host, port, name } = mongoose.connection
  console.log(`MongoDB connected: ${host}:${port}/${name}`)

  return mongoose.connection
}
