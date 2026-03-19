import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Setting Server Validation Contract', () => {
  test('empty POST /setting returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/setting', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/setting', {})
    const messages = (res as any).message as string[]

    const allMessages = messages.join(' ').toLowerCase()
    // group_name, name, type
    expect(allMessages).toContain('tên')
  })

  test('validation response shape is consistent with partial data', async ({ api }) => {
    const res = await api.post<any>('/setting', { group_name: 'test' })

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    const messages = (res as any).message
    expect(Array.isArray(messages)).toBe(true)
  })
})
