import { existsSync, mkdirSync } from "node:fs"
import net from "node:net"
import { spawn } from "node:child_process"
import { homedir } from "node:os"
import { join } from "node:path"

const mongoHost = "127.0.0.1"
const mongoPort = 27017
const mongoDataPath = join(process.env.TEMP ?? join(homedir(), "AppData", "Local", "Temp"), "paperflow-db")
const defaultMongoPath = join(
  process.env.LOCALAPPDATA ?? join(homedir(), "AppData", "Local"),
  "Temp",
  "mongodb",
  "mongodb-win32-x86_64-windows-8.0.12",
  "bin",
  "mongod.exe",
)
const mongoPath = process.env.MONGOD_PATH ?? defaultMongoPath

let mongoProcess
let backendProcess
let shuttingDown = false

function isPortOpen(port, host) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port })
    socket.once("connect", () => {
      socket.destroy()
      resolve(true)
    })
    socket.once("error", () => resolve(false))
  })
}

function waitForPort(port, host, timeoutMs = 15000) {
  const startedAt = Date.now()

  return new Promise((resolve, reject) => {
    const check = async () => {
      if (await isPortOpen(port, host)) {
        resolve()
        return
      }

      if (Date.now() - startedAt >= timeoutMs) {
        reject(new Error(`Timed out waiting for ${host}:${port}`))
        return
      }

      setTimeout(check, 250)
    }

    check()
  })
}

function stopProcess(child) {
  if (child && !child.killed) {
    child.kill()
  }
}

async function shutdown(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true

  stopProcess(backendProcess)
  if (mongoProcess) {
    stopProcess(mongoProcess)
  }

  process.exit(exitCode)
}

async function start() {
  const mongoAlreadyRunning = await isPortOpen(mongoPort, mongoHost)

  if (mongoAlreadyRunning) {
    console.log(`MongoDB already listening on ${mongoHost}:${mongoPort}`)
  } else {
    if (!existsSync(mongoPath)) {
      throw new Error(
        `mongod.exe was not found at ${mongoPath}. Set MONGOD_PATH to the portable executable path.`,
      )
    }

    mkdirSync(mongoDataPath, { recursive: true })
    mongoProcess = spawn(mongoPath, ["--dbpath", mongoDataPath, "--bind_ip", mongoHost, "--port", String(mongoPort)], {
      stdio: "inherit",
    })
    mongoProcess.once("error", (error) => {
      console.error(`Failed to start MongoDB: ${error.message}`)
      shutdown(1)
    })
    mongoProcess.once("exit", (code) => {
      if (!shuttingDown && code !== 0) {
        console.error(`MongoDB exited before the backend stopped (code ${code ?? "unknown"})`)
        shutdown(1)
      }
    })

    console.log(`Starting MongoDB from ${mongoPath}`)
    await waitForPort(mongoPort, mongoHost)
    console.log(`MongoDB ready on ${mongoHost}:${mongoPort}`)
  }

  if (await isPortOpen(Number(process.env.PORT ?? 5000), "127.0.0.1")) {
    throw new Error(`Backend port ${process.env.PORT ?? 5000} is already in use. Stop the existing backend first.`)
  }

  backendProcess = spawn(process.execPath, ["--watch", "src/server.js"], {
    stdio: "inherit",
  })
  backendProcess.once("exit", (code) => shutdown(code ?? 1))
}

process.on("SIGINT", () => shutdown(0))
process.on("SIGTERM", () => shutdown(0))

start().catch((error) => {
  console.error(`Development startup failed: ${error.message}`)
  shutdown(1)
})