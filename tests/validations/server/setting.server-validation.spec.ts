import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Setting Server Validation Contract', () => {
  test('empty POST /setting returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/setting', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('validation requires group_name, name, type', async ({ api }) => {
    const res = await api.post<any>('/setting', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('group_name')
    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('type')
  })

  test('validation response shape is consistent with partial data', async ({ api }) => {
    const res = await api.post<any>('/setting', { group_name: 'test' })

    expect(res.status).toBe('error')
    const errors = (res as any).errors || (res as any).data?.errors
    expect(errors).toBeDefined()
    expect(typeof errors).toBe('object')
  })
})
