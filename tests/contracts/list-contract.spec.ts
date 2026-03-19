import { test, expect } from '../../fixtures/module.fixture'

/**
 * Cross-system invariant: all paginated list endpoints return a consistent
 * pagination shape. iSPA CMS uses camelCase keys:
 *   { status: 'success', data: { data: [...], currentPage, total, perPage } }
 *
 * This contract ensures new modules follow the same pagination contract
 * and catches regressions if the response shape changes.
 */
test.describe('List Pagination Contract', () => {
  const paginatedEndpoints = [
    { name: 'Post', endpoint: '/post' },
    { name: 'User', endpoint: '/user' },
  ]

  for (const { name, endpoint } of paginatedEndpoints) {
    test(`GET ${endpoint} returns paginated shape (${name})`, async ({ api }) => {
      const res = await api.get<any>(`${endpoint}?pageSize=5`)

      expect(res).toHaveProperty('status', 'success')
      expect(res).toHaveProperty('data')

      const data = res.data as Record<string, unknown>

      // Must have items array
      expect(data).toHaveProperty('data')
      expect(Array.isArray(data.data)).toBe(true)

      // Must have pagination metadata
      expect(data).toHaveProperty('currentPage')
      expect(data).toHaveProperty('total')
      expect(data).toHaveProperty('perPage')

      // Pagination values must be numbers
      expect(typeof data.currentPage).toBe('number')
      expect(typeof data.total).toBe('number')
      expect(typeof data.perPage).toBe('number')
    })
  }

  // Category may use tree structure — test separately
  test('GET /category returns list or tree shape', async ({ api }) => {
    const res = await api.get<any>('/category?pageSize=5')

    expect(res).toHaveProperty('status', 'success')
    expect(res).toHaveProperty('data')

    const data = res.data

    // Category may return either paginated list or flat/tree array
    if (Array.isArray(data)) {
      // Tree/flat list shape — each item should have id and name
      for (const item of data.slice(0, 5)) {
        expect(item).toHaveProperty('id')
        expect(item).toHaveProperty('name')
      }
    } else {
      // Paginated shape
      const pData = data as Record<string, unknown>
      expect(pData).toHaveProperty('data')
      expect(Array.isArray(pData.data)).toBe(true)
    }
  })
})
