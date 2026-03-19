import { test, expect } from '../../../fixtures/module.fixture'
import { ResponseContract } from '../../../helpers/response-contract'

test.describe('Real Estate Server Validation Contract', () => {
  test('empty POST /real-estate/project returns validation error', async ({ api }) => {
    const res = await api.post<any>('/real-estate/project', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('project validation requires name', async ({ api }) => {
    const res = await api.post<any>('/real-estate/project', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
  })

  test('empty POST /real-estate/property returns validation error', async ({ api }) => {
    const res = await api.post<any>('/real-estate/property', {})

    expect(res.status).toBe('error')
    ResponseContract.assertValidationError(res)
  })

  test('property validation requires name', async ({ api }) => {
    const res = await api.post<any>('/real-estate/property', {})
    const errors = (res as any).errors || (res as any).data?.errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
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
