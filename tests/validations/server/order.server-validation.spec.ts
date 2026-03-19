import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Order Server Validation Contract', () => {
  test('empty POST /order returns validation error response', async ({ api }) => {
    const res = await api.post<any>('/order', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/order', {})
    const messages = (res as any).message as string[]

    const allMessages = messages.join(' ').toLowerCase()
    // order_code, total_amount, currency_code are required
    expect(allMessages).toContain('mã đơn hàng')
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
