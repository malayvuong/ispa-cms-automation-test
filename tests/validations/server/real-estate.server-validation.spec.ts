import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Real Estate Server Validation Contract', () => {
  test('empty POST /real-estate/project returns validation error', async ({ api }) => {
    const res = await api.post<any>('/real-estate/project', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('project validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/real-estate/project', {})
    const messages = (res as any).message as string[]

    const allMessages = messages.join(' ').toLowerCase()
    expect(allMessages).toContain('tên')
  })

  test('empty POST /real-estate/property returns validation error', async ({ api }) => {
    const res = await api.post<any>('/real-estate/property', {})

    expect(res).toHaveProperty('status', 'error')
    expect(res).toHaveProperty('error_code', 'VALIDATION_FAILED')
    ResponseContract.assertValidationError(res)
  })

  test('property validation messages reference required fields', async ({ api }) => {
    const res = await api.post<any>('/real-estate/property', {})
    const messages = (res as any).message as string[]

    const allMessages = messages.join(' ').toLowerCase()
    expect(allMessages).toContain('tên')
  })

  test('property rejects invalid direction value', async ({ api }) => {
    const res = await api.post<any>('/real-estate/property', {
      name: 'Validation Test',
      direction: 'upward',
      content: [{ type: 'text', body: '<p>test</p>' }],
      slugs: { slug: 'val-test' },
    })

    expect(res.status).not.toBe('success')
  })

  test('property rejects bedrooms exceeding max', async ({ api }) => {
    const res = await api.post<any>('/real-estate/property', {
      name: 'Validation Test Bedrooms',
      bedrooms: 100,
      content: [{ type: 'text', body: '<p>test</p>' }],
      slugs: { slug: 'val-test-bedrooms' },
    })

    expect(res.status).not.toBe('success')
  })
})
