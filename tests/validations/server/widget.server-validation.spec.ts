import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Widget Server Validation Contract', () => {
  test('empty POST /widget returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/widget', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/widget', {})
    const messages = (res as any).message as string[]

    const allMessages = messages.join(' ').toLowerCase()
    expect(allMessages).toContain('tên')
    expect(allMessages).toContain('template')
  })

  test('validation rejects empty template array', async ({ api }) => {
    const res = await api.post<any>('/widget', {
      name: 'Validation Test',
      template: [],
    })

    expect(res.status).not.toBe('success')
  })
})
