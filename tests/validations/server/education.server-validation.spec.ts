import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Education Server Validation Contract', () => {
  test('empty POST /education/subjects returns validation error', async ({ api }) => {
    const res = await api.post<any>('/education/subjects', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('subject validation requires code and name', async ({ api }) => {
    const res = await api.post<any>('/education/subjects', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('code')
    expect(errorKeys).toContain('name')
  })

  test('subject rejects duplicate code', async ({ api, factory }) => {
    const existing = await factory.createEduSubject()
    expect(existing.response.status).toBe('success')

    const res = await api.post<any>('/education/subjects', {
      code: existing.code,
      name: `Dup Code Test ${Date.now()}`,
      status: 'published',
    })

    expect(res.status).not.toBe('success')
  })

  test('empty POST /education/instructors returns validation error', async ({ api }) => {
    const res = await api.post<any>('/education/instructors', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('instructor validation requires name and status', async ({ api }) => {
    const res = await api.post<any>('/education/instructors', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('status')
  })
})
