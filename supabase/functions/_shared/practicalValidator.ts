export interface PracticalValidatorRules {
  requiredPatterns?: string[]
  anyOfPatterns?: string[]
  forbiddenPatterns?: string[]
  maxLength?: number
}

/**
 * Pure server-side evaluator for in-browser practical exam submissions.
 * Never trusts client pass/fail flags — always validates the actual submitted artifact.
 */
export function evaluatePracticalSubmission(
  rawSubmission: unknown,
  rules: PracticalValidatorRules | null | undefined
): { passed: boolean; reason: string } {
  if (typeof rawSubmission !== 'string') {
    return { passed: false, reason: 'EMPTY_SUBMISSION' }
  }
  const submission = rawSubmission.trim()
  if (!submission) {
    return { passed: false, reason: 'EMPTY_SUBMISSION' }
  }
  const maxLen = rules?.maxLength || 1000
  if (submission.length > maxLen) {
    return { passed: false, reason: 'SUBMISSION_TOO_LONG' }
  }

  for (const pat of rules?.forbiddenPatterns || []) {
    if (new RegExp(pat, 'im').test(submission)) {
      return { passed: false, reason: 'FORBIDDEN_PATTERN' }
    }
  }

  for (const pat of rules?.requiredPatterns || []) {
    if (!new RegExp(pat, 'im').test(submission)) {
      return { passed: false, reason: 'MISSING_REQUIRED_ELEMENT' }
    }
  }

  const anyOf = rules?.anyOfPatterns || []
  if (anyOf.length > 0) {
    const matchedAny = anyOf.some((pat) => new RegExp(pat, 'im').test(submission))
    if (!matchedAny) {
      return { passed: false, reason: 'MISSING_EXPECTED_SOLUTION' }
    }
  }

  return { passed: true, reason: 'OK' }
}
