import securityLabs from '../data/securityLabs.json'

export const SECURITY_LABS = securityLabs

export function getSecurityLabById(id) {
  if (!id || typeof id !== 'string') return null
  return SECURITY_LABS[id] || null
}
