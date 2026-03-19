import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Contact Server Validation Contract', () => {
  test('empty POST /contact returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/contact', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/contact', {})
    const messages = (res as any).message as string[]

    // Messages should mention name, email, mobile (in Vietnamese)
    const allMessages = messages.join(' ').toLowerCase()
    expect(allMessages).toContain('tên')
    expect(allMessages).toContain('email')
  })

  test('validation rejects invalid email format', async ({ api }) => {
    const res = await api.post<any>('/contact', {
      name: 'Validation Test',
      email: 'not-an-email',
      mobile: '0901234567',
    })

    expect(res.status).not.toBe('success')
  })
})
