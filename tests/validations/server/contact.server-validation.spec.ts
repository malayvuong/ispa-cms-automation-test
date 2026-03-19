import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Contact Server Validation Contract', () => {
  test('empty POST /contact returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/contact', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('validation requires name, email, mobile', async ({ api }) => {
    const res = await api.post<any>('/contact', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('email')
    expect(errorKeys).toContain('mobile')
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
