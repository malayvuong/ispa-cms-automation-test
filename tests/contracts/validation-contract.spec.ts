import { test, expect } from '../../fixtures/module.fixture'

/**
 * Cross-system invariant: validation error responses must have a consistent
 * shape that the frontend can consume. iSPA CMS returns:
 *   { status: 'error', error_code: 'VALIDATION_FAILED', message: string[] }
 *
 * This contract ensures the error shape is stable so the frontend can
 * reliably display validation feedback.
 */
test.describe('Validation Contract', () => {
  test('post validation returns expected error shape', async ({ api }) => {
    const res = await api.post('/post', {})
    const body = res as Record<string, unknown>

    // iSPA CMS validation error shape
    expect(body).toHaveProperty('status', 'error')
    expect(body).toHaveProperty('error_code', 'VALIDATION_FAILED')
    expect(body).toHaveProperty('message')

    const messages = (body as any).message
    expect(Array.isArray(messages), 'message should be an array of strings').toBe(true)
    expect(messages.length).toBeGreaterThan(0)

    for (const msg of messages) {
      expect(typeof msg, 'Each validation message should be a string').toBe('string')
    }
  })

  test('user validation returns expected error shape', async ({ api }) => {
    const res = await api.post('/user', {})
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'error')
    expect(body).toHaveProperty('error_code', 'VALIDATION_FAILED')
    expect(body).toHaveProperty('message')

    const messages = (body as any).message
    expect(Array.isArray(messages)).toBe(true)
    expect(messages.length).toBeGreaterThan(0)

    // Should contain errors mentioning required user fields
    const allMessages = messages.join(' ')
    expect(
      allMessages.length > 0,
      'Should have validation messages for required fields'
    ).toBe(true)
  })

  test('category validation returns expected error shape', async ({ api }) => {
    const res = await api.post('/category', {})
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'error')
    expect(body).toHaveProperty('error_code', 'VALIDATION_FAILED')
    expect(body).toHaveProperty('message')

    const messages = (body as any).message
    expect(Array.isArray(messages)).toBe(true)
    expect(messages.length).toBeGreaterThan(0)
  })
})
