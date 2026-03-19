import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Menu Server Validation Contract', () => {
  test('empty POST /menu returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/menu', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/menu', {})
    const messages = (res as any).message as string[]

    const allMessages = messages.join(' ').toLowerCase()
    // Should mention name, group_key, language, status
    expect(allMessages).toContain('tên')
    expect(allMessages).toContain('group key')
    expect(allMessages).toContain('ngôn ngữ')
    expect(allMessages).toContain('trạng thái')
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
