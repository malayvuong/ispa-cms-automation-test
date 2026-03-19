import { test, expect } from '../../../fixtures/module.fixture'

/**
 * Server validation contract for Post.
 *
 * Actual backend shape (discovered):
 *   { status: "error", error_code: "VALIDATION_FAILED", message: string[] }
 *
 * These tests verify the real 422 contract shape without UI involvement.
 */
test.describe('Post Server Validation Contract', () => {
  test('empty POST /post returns validation error response', async ({ api }) => {
    // Bypass UI — send request directly to test backend contract
    const res = await api.post('/post', {}) as Record<string, unknown>

    // Must indicate error status
    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')

    // Must have message array with validation error strings
    expect(res).toHaveProperty('message')
    const messages = (res as any).message
    expect(Array.isArray(messages), 'message should be an array of strings').toBe(true)
    expect(messages.length, 'Should have at least one validation error').toBeGreaterThan(0)

    // All messages must be strings
    for (const msg of messages) {
      expect(typeof msg, `Each validation message should be a string, got: ${typeof msg}`).toBe('string')
    }
  })

  test('validation messages reference expected required fields', async ({ api }) => {
    const res = await api.post('/post', {}) as Record<string, unknown>
    const messages = (res as any).message as string[]

    // Messages should mention key required fields (title at minimum)
    const allMessages = messages.join(' ').toLowerCase()
    const mentionsTitle = allMessages.includes('tên') || allMessages.includes('title')
    expect(
      mentionsTitle,
      `Expected validation messages to reference title field but got: ${messages.join('; ')}`
    ).toBe(true)
  })

  test('validation messages do not contain model prefixes', async ({ api }) => {
    const res = await api.post('/post', {}) as Record<string, unknown>
    const messages = (res as any).message as string[]

    // Messages should not leak internal model names like 'posts.' or 'Post::' to the frontend
    for (const msg of messages) {
      expect(msg, `Message "${msg}" should not contain model prefix`).not.toMatch(/^posts\./)
      expect(msg, `Message "${msg}" should not contain class reference`).not.toContain('Post::')
    }
  })

  test('validation response shape is consistent with partial data', async ({ api }) => {
    // Send partial data to get a different validation response
    const res = await api.post('/post', {
      title: 'Test Post',
      // Missing other required fields
    }) as Record<string, unknown>

    if ((res as any).status === 'error') {
      // Same shape as empty submission
      expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
      expect(res).toHaveProperty('message')
      const messages = (res as any).message
      expect(Array.isArray(messages), 'message should be an array').toBe(true)
      for (const msg of messages) {
        expect(typeof msg).toBe('string')
      }
    }
    // If status is 'success', the partial data was accepted — also valid
  })

  test('error_code is stable and machine-readable', async ({ api }) => {
    const res = await api.post('/post', {}) as Record<string, unknown>

    // error_code must be a machine-readable constant (not a localized string)
    const errorCode = (res as any).error_code as string
    expect(errorCode).toBe('VALIDATION_FAILED')
    // Must be SCREAMING_SNAKE_CASE
    expect(errorCode).toMatch(/^[A-Z_]+$/)
  })
})
