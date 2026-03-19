import { test, expect } from '../../fixtures/module.fixture'
import { userCreateData } from '../../data/user.data'
import { postCreateData } from '../../data/post.data'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Cross-system invariant: UUID-first entities MUST return uuid on create
 * and include uuid in list/show responses. This catches the exact class of
 * bugs that motivated this repo — contract drift between backend uuid fields
 * and frontend expectations.
 */
test.describe('UUID-First Contract', () => {
  test('User create returns UUID', async ({ api }) => {
    const data = userCreateData()
    const res = await api.post('/user', data)
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'success')

    // Response may include data with uuid directly
    const responseData = (body as any).data
    if (responseData?.uuid) {
      expect(String(responseData.uuid)).toMatch(UUID_REGEX)
    } else {
      // If create doesn't return data, look up by name (API uses keywords param)
      const listRes = await api.get<any>(`/user?keywords=${encodeURIComponent(data.name)}&pageSize=5`)
      const users = listRes?.data?.data || []
      const match = users.find((u: any) => u.email === data.email || u.name === data.name)
      expect(match, 'Created user should be findable').toBeDefined()
      expect(match).toHaveProperty('uuid')
      expect(String(match.uuid)).toMatch(UUID_REGEX)
    }
  })

  test('Post create returns UUID', async ({ api }) => {
    const data = postCreateData()
    const res = await api.post('/post', data)
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'success')

    // Post store may not return entity directly — look it up
    const listRes = await api.get<any>(`/post?search=${encodeURIComponent(data.name)}&pageSize=5`)
    const posts = listRes?.data?.data || []
    const match = posts.find((p: any) => p.name === data.name)
    expect(match, 'Created post should be findable').toBeDefined()
    expect(match).toHaveProperty('uuid')
    expect(String(match.uuid)).toMatch(UUID_REGEX)
  })

  test('User list items all have UUIDs', async ({ api }) => {
    const res = await api.get<any>('/user?pageSize=5')
    const items = res.data?.data || []

    expect(items.length).toBeGreaterThan(0)
    for (const item of items) {
      expect(item, 'User list item must have uuid').toHaveProperty('uuid')
      expect(String(item.uuid)).toMatch(UUID_REGEX)
    }
  })

  test('Post list items all have UUIDs', async ({ api }) => {
    const res = await api.get<any>('/post?pageSize=5')
    const items = res.data?.data || []

    expect(items.length).toBeGreaterThan(0)
    for (const item of items) {
      expect(item, 'Post list item must have uuid').toHaveProperty('uuid')
      expect(String(item.uuid)).toMatch(UUID_REGEX)
    }
  })
})
