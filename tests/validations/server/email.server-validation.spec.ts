import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Email Server Validation Contract', () => {
  test('empty POST /email returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/email', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/email', {})
    const messages = (res as any).message as string[]

    // Should mention subject, name, email, content
    const allMessages = messages.join(' ').toLowerCase()
    expect(allMessages).toContain('tiêu đề')
    expect(allMessages).toContain('tên')
    expect(allMessages).toContain('email')
    expect(allMessages).toContain('nội dung')
  })

  test('validation response shape is consistent with partial data', async ({ api }) => {
    const res = await api.post<any>('/email', { subject: 'partial' })

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    const messages = (res as any).message
    expect(Array.isArray(messages)).toBe(true)
  })
})
