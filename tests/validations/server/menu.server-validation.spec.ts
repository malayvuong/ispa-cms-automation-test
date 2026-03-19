import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Menu Server Validation Contract', () => {
  test('empty POST /menu returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/menu', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('validation requires name, group_key, language_id, status', async ({ api }) => {
    const res = await api.post<any>('/menu', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('group_key')
    expect(errorKeys).toContain('language_id')
    expect(errorKeys).toContain('status')
  })

  test('validation rejects invalid language_id', async ({ api }) => {
    const res = await api.post<any>('/menu', {
      name: 'Validation Test',
      group_key: 'e2e_test',
      language_id: 99999,
      status: 'published',
      items: [],
    })

    expect(res.status).not.toBe('success')
  })
})
