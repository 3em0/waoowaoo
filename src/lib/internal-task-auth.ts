type InternalTaskEnv = {
  [key: string]: string | undefined
}

const PUBLIC_DEFAULT_INTERNAL_TASK_TOKENS = new Set([
  'please-change-this-task-token',
  'waoowaoo-docker-task-token',
])

function normalizeToken(value: string | undefined) {
  return (value || '').trim()
}

export function isPublicDefaultInternalTaskToken(token: string) {
  return PUBLIC_DEFAULT_INTERNAL_TASK_TOKENS.has(token.trim().toLowerCase())
}

export function getInternalTaskTokenRejectionReason(env: InternalTaskEnv = process.env): string | null {
  const token = normalizeToken(env.INTERNAL_TASK_TOKEN)
  if (!token) {
    return 'INTERNAL_TASK_TOKEN is not configured'
  }
  if (isPublicDefaultInternalTaskToken(token)) {
    return 'INTERNAL_TASK_TOKEN uses a public default value'
  }
  return null
}

export function getConfiguredInternalTaskToken(env: InternalTaskEnv = process.env): string | null {
  if (getInternalTaskTokenRejectionReason(env)) return null
  return normalizeToken(env.INTERNAL_TASK_TOKEN)
}

export function getInternalTaskUserId(headers: Pick<Headers, 'get'>): string | null {
  const userId = (headers.get('x-internal-user-id') || '').trim()
  return userId || null
}

export function isAuthorizedInternalTaskHeaders(
  headers: Pick<Headers, 'get'>,
  env: InternalTaskEnv = process.env,
) {
  const expectedToken = getConfiguredInternalTaskToken(env)
  if (!expectedToken) return false

  const incomingToken = (headers.get('x-internal-task-token') || '').trim()
  return incomingToken === expectedToken
}

export function isAuthorizedInternalTaskRequest(
  headers: Pick<Headers, 'get'>,
  env: InternalTaskEnv = process.env,
) {
  return !!getInternalTaskUserId(headers) && isAuthorizedInternalTaskHeaders(headers, env)
}
