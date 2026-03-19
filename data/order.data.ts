import { uniqueId } from './shared.data'

export function orderCreateData(overrides: Record<string, unknown> = {}) {
  return {
    order_code: `E2E-${Date.now()}`,
    total_amount: 100000,
    currency_code: 'VND',
    status: 'pending',
    order_status: 'pending',
    payment_status: 'unpaid',
    fulfillment_status: 'unfulfilled',
    notes: `Test order ${uniqueId()}`,
    ...overrides,
  }
}
