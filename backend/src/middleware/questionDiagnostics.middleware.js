export function authorizeQuestionDiagnostics(req, res, next) {
  const allowedEmails = (process.env.QUESTION_DIAGNOSTICS_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)

  const email = req.user?.email?.trim().toLowerCase()
  if (!email || !allowedEmails.includes(email)) {
    return res.status(403).json({
      success: false,
      message: "Not authorized.",
    })
  }

  return next()
}
