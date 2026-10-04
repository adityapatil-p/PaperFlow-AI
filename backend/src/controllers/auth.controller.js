import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { User, toPublicUser } from "../models/User.js"

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/

function signToken(userId) {
  return jwt.sign({ id: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  })
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {}

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ success: false, message: "Name is required" })
    }

    if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
      return res.status(400).json({ success: false, message: "A valid email is required" })
    }

    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: "Password must be at least 6 characters" })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      })
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    })

    const token = signToken(user._id)

    return res.status(201).json({ success: true, data: { user: toPublicUser(user), token } })
  } catch (error) {
    return next(error)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {}

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ success: false, message: "Email and password are required" })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({ email: normalizedEmail }).select("+password")
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" })
    }

    const token = signToken(user._id)

    return res.status(200).json({ success: true, data: { user: toPublicUser(user), token } })
  } catch (error) {
    return next(error)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" })
    }
    return res.status(200).json({ success: true, data: { user: toPublicUser(user) } })
  } catch (error) {
    return next(error)
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body ?? {}

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ success: false, message: "Name is required" })
    }

    if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
      return res.status(400).json({ success: false, message: "A valid email is required" })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user._id } })
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      })
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name: name.trim(), email: normalizedEmail },
      { new: true, runValidators: true }
    )

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" })
    }

    return res.status(200).json({ success: true, data: { user: toPublicUser(user) } })
  } catch (error) {
    return next(error)
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body ?? {}

    if (typeof currentPassword !== "string" || typeof newPassword !== "string" || typeof confirmPassword !== "string") {
      return res.status(400).json({ success: false, message: "All password fields are required" })
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: "New passwords do not match" })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" })
    }

    const user = await User.findById(req.user._id).select("+password")
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" })
    }

    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" })
    }

    user.password = newPassword
    await user.save()

    return res.status(200).json({ success: true, data: { message: "Password changed successfully" } })
  } catch (error) {
    return next(error)
  }
}