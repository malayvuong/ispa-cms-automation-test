import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Order Server Validation Contract', () => {
  test('empty POST /order returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/order', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('validation requires order_code, total_amount, currency_code', async ({ api }) => {
    const res = await api.post<any>('/order', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('order_code')
    expect(errorKeys).toContain('total_amount')
    expect(errorKeys).toContain('currency_code')
  })

  test('validation rejects invalid currency code format', async ({ api }) => {
    const res = await api.post<any>('/order', {
      order_code: `VAL-${Date.now()}`,
      total_amount: 100,
      currency_code: 'invalid',
    })

    expect(res.status).not.toBe('success')
  })

  test('validation rejects negative total_amount', async ({ api }) => {
    const res = await api.post<any>('/order', {
      order_code: `VAL-NEG-${Date.now()}`,
      total_amount: -100,
      currency_code: 'VND',
    })

    expect(res.status).not.toBe('success')
  })
})
