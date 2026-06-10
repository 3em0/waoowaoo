import { describe, expect, it } from 'vitest'
import {
  getConfiguredInternalTaskToken,
  getInternalTaskTokenRejectionReason,
  isAuthorizedInternalTaskRequest,
  isPublicDefaultInternalTaskToken,
} from '@/lib/internal-task-auth'

function env(token?: string) {
  return token === undefined ? {} : { INTERNAL_TASK_TOKEN: token }
}

function headers(values: Record<string, string>) {
  return new Headers(values)
}

describe('internal task authentication', () => {
  it('rejects missing internal task tokens', () => {
    expect(getConfiguredInternalTaskToken(env())).toBeNull()
    expect(getInternalTaskTokenRejectionReason(env())).toBe('INTERNAL_TASK_TOKEN is not configured')
    expect(isAuthorizedInternalTaskRequest(headers({ 'x-internal-user-id': 'victim' }), env())).toBe(false)
  })

  it('rejects public default internal task tokens even when the request matches', () => {
    const publicDefaults = [
      'please-change-this-task-token',
      'waoowaoo-docker-task-token',
    ]

    for (const token of publicDefaults) {
      expect(isPublicDefaultInternalTaskToken(token)).toBe(true)
      expect(getConfiguredInternalTaskToken(env(token))).toBeNull()
      expect(
        isAuthorizedInternalTaskRequest(
          headers({
            'x-internal-user-id': 'victim',
            'x-internal-task-token': token,
          }),
          env(token),
        ),
      ).toBe(false)
    }
  })

  it('authorizes requests only when a private token and user id are present', () => {
    const token = 'private-token-that-is-not-a-public-default'

    expect(
      isAuthorizedInternalTaskRequest(
        headers({
          'x-internal-user-id': 'victim',
          'x-internal-task-token': token,
        }),
        env(token),
      ),
    ).toBe(true)
    expect(
      isAuthorizedInternalTaskRequest(headers({ 'x-internal-task-token': token }), env(token)),
    ).toBe(false)
    expect(
      isAuthorizedInternalTaskRequest(
        headers({
          'x-internal-user-id': 'victim',
          'x-internal-task-token': 'wrong-token',
        }),
        env(token),
      ),
    ).toBe(false)
  })
})
