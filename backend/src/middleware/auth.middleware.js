import jwt from "jsonwebtoken"
import { User } from "../models/User.js"

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. No token provided.",
      })
    }

    const token = header.split(" ")[1]

    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Invalid or expired token.",
      })
    }

    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. User no longer exists.",
      })
    }

    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}