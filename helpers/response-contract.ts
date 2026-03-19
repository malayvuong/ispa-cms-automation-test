import { expect } from '@playwright/test'
import type { CapturedExchange } from './request-capture.js'

/**
 * Validates API response shapes against expected contracts.
 */
export const ResponseContract = {
  /**
   * Assert standard success response shape: { status: 'success', data: ... }
   */
  assertSuccess(exchange: CapturedExchange) {
    const body = exchange.response.body as Record<string, unknown>
    expect(exchange.response.status).toBeLessThan(400)
    expect(body).toHaveProperty('status', 'success')
    expect(body).toHaveProperty('data')
  },

  /**
   * Assert paginated list response shape.
   * iSPA CMS uses camelCase keys: { status: 'success', data: { data: [...], currentPage, total, perPage, totalPages } }
   */
  assertPaginatedList(exchange: CapturedExchange) {
    const body = exchange.response.body as Record<string, unknown>
    expect(body).toHaveProperty('status', 'success')
    const data = body.data as Record<string, unknown>
    expect(data).toHaveProperty('data')
    expect(Array.isArray(data.data)).toBe(true)
    expect(data).toHaveProperty('currentPage')
    expect(data).toHaveProperty('total')
    expect(data).toHaveProperty('perPage')
  },

  /**
   * Assert validation error response shape.
   * iSPA CMS returns: { status: "error", message: string[], error_code: "VALIDATION_FAILED" }
   * with HTTP 406 (or 422 for some endpoints).
   */
  assertValidationError(res: CapturedExchange | Record<string, unknown>) {
    // Support both CapturedExchange (from network capture) and raw API response
    const body = 'response' in res
      ? (res as CapturedExchange).response.body as Record<string, unknown>
      : res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'error')
    expect(body).toHaveProperty('error_code', 'VALIDATION_FAILED')
    expect(body).toHaveProperty('message')
    const messages = (body as any).message
    expect(Array.isArray(messages), 'message should be an array of strings').toBe(true)
    expect(messages.length, 'Should have at least one validation error').toBeGreaterThan(0)
  },

  /**
   * Assert create success returns data with specific fields.
   */
  assertCreateSuccess(exchange: CapturedExchange, requiredFields: string[] = []) {
    ResponseContract.assertSuccess(exchange)
    const body = exchange.response.body as { data: Record<string, unknown> }
    for (const field of requiredFields) {
      expect(body.data, `Create response missing field: ${field}`).toHaveProperty(field)
    }
  },

  /**
   * Assert delete success response.
   */
  assertDeleteSuccess(exchange: CapturedExchange) {
    expect(exchange.response.status).toBeLessThan(400)
    const body = exchange.response.body as Record<string, unknown>
    expect(body.status).toBe('success')
  },

  /**
   * Assert bulk action response has success status.
   */
  assertBulkResponse(exchange: CapturedExchange) {
    ResponseContract.assertSuccess(exchange)
  },
}
