import { QA_MANUAL_CHALLENGES } from './challenges/qaManualChallenges.mjs'
import { IT_MADE_EASY_CHALLENGES } from './challenges/itMadeEasyChallenges.mjs'
import { SECURITY_TESTING_CHALLENGES } from './challenges/securityTestingChallenges.mjs'
import { AGENTIC_KIT_CHALLENGES } from './challenges/agenticKitChallenges.mjs'

/**
 * Unified Bilingual Interactive Challenge Registry (RO & EN)
 * Easily extensible for Playwright PRO, n8n RAG, and future courses.
 */
export const INTERACTIVE_CHALLENGES = {
  ...QA_MANUAL_CHALLENGES,
  ...IT_MADE_EASY_CHALLENGES,
  ...SECURITY_TESTING_CHALLENGES,
  ...AGENTIC_KIT_CHALLENGES
}

export function getInteractiveChallenge(id) {
  return INTERACTIVE_CHALLENGES[id] || null
}

export function getInteractiveChallengeCount() {
  return Object.keys(INTERACTIVE_CHALLENGES).length
}
