import type { NextRequest } from 'next/server'
import { isAuthorizedInternalTaskRequest } from '@/lib/internal-task-auth'

/**
 * Whether current request is executed by internal task worker.
 * Keep consistent with internal auth rules in `api-auth`.
 */
export function isInternalTaskExecution(request: NextRequest): boolean {
  return isAuthorizedInternalTaskRequest(request.headers)
}
