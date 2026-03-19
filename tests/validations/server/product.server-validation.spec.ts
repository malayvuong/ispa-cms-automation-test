import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Product Server Validation Contract', () => {
  test('empty POST /product returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/product', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('validation requires name and sku', async ({ api }) => {
    const res = await api.post<any>('/product', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('sku')
  })

  test('validation rejects duplicate sku', async ({ api, factory }) => {
    const existing = await factory.createProduct()
    expect(existing.response.status).toBe('success')

    const res = await api.post<any>('/product', {
      name: `Dup SKU Test ${Date.now()}`,
      sku: existing.sku,
      status: 'published',
      language_id: 1,
    })

    // Should fail due to unique SKU constraint
    expect(res.status).not.toBe('success')
  })

  test('validation response shape is consistent', async ({ api }) => {
    const res = await api.post<any>('/product', { name: 'partial' })

    expect(res.status).toBe('error')
    const errors = (res as any).errors || (res as any).data?.errors
    expect(errors).toBeDefined()
    expect(typeof errors).toBe('object')
  })
})
