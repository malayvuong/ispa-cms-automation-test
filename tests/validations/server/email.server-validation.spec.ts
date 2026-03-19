import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Email Server Validation Contract', () => {
  test('empty POST /email returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/email', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('validation requires subject, name, email, content', async ({ api }) => {
    const res = await api.post<any>('/email', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('subject')
    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('email')
    expect(errorKeys).toContain('content')
  })

  test('validation response shape is consistent with partial data', async ({ api }) => {
    const res = await api.post<any>('/email', { subject: 'partial' })

    expect(res.status).toBe('error')
    const errors = (res as any).errors || (res as any).data?.errors
    expect(errors).toBeDefined()
    expect(typeof errors).toBe('object')
  })
})
