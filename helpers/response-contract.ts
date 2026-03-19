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
   * Expected: 422 status with { message, errors: { field: [messages] } }
   */
  assertValidationError(exchange: CapturedExchange) {
    expect(exchange.response.status).toBe(422)
    const body = exchange.response.body as Record<string, unknown>
    expect(body).toHaveProperty('errors')
    expect(typeof body.errors).toBe('object')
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
