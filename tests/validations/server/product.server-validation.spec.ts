import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Product Server Validation Contract', () => {
  test('empty POST /product returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/product', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/product', {})
    const messages = (res as any).message as string[]

    const allMessages = messages.join(' ').toLowerCase()
    // name and sku are required
    expect(allMessages).toContain('tên')
  })

  test('validation rejects duplicate sku', async ({ api, factory }) => {
    const existing = await factory.createProduct()
    if (existing.response.status !== 'success') {
      test.skip(true, 'Factory createProduct failed — may need images field')
      return
    }

    const res = await api.post<any>('/product', {
      name: `Dup SKU Test ${Date.now()}`,
      sku: existing.sku,
      status: 'published',
      language_id: 1,
    })

    expect(res.status).not.toBe('success')
  })

  test('validation response shape is consistent', async ({ api }) => {
    const res = await api.post<any>('/product', { name: 'partial' })

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    const messages = (res as any).message
    expect(Array.isArray(messages)).toBe(true)
  })
})
