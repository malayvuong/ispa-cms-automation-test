import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Widget Server Validation Contract', () => {
  test('empty POST /widget returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/widget', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('validation requires name and template', async ({ api }) => {
    const res = await api.post<any>('/widget', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('template')
  })

  test('validation requires template items to have name and content', async ({ api }) => {
    const res = await api.post<any>('/widget', {
      name: 'Validation Test',
      template: [{ name: '' }],
    })

    expect(res.status).not.toBe('success')
  })

  test('validation rejects empty template array', async ({ api }) => {
    const res = await api.post<any>('/widget', {
      name: 'Validation Test',
      template: [],
    })

    expect(res.status).not.toBe('success')
  })
})
