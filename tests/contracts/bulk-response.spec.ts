import { test, expect } from '../../fixtures/module.fixture'

/**
 * Cross-system invariant: mutation endpoints (create, update, delete) that
 * bulk actions rely on must return a consistent success response shape:
 *   { status: 'success', ... }
 *
 * Bulk actions in iSPA CMS iterate selected items and call individual
 * mutation endpoints per item. This contract verifies each mutation type
 * returns the expected shape so bulk operations can reliably detect
 * success/failure per item.
 */
test.describe('Bulk Response Contract', () => {
  test('post create returns success shape', async ({ api }) => {
    const { postCreateData } = await import('../../data/post.data')
    const data = postCreateData()
    const res = await api.post('/post', data)
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'success')
  })

  test('post update returns success shape', async ({ factory, api }) => {
    const post = await factory.createPost()
    expect(post.uuid, 'DataFactory.createPost() failed — backend or auth may be broken').toBeTruthy()

    // Post update endpoint uses numeric ID, not UUID — look up the ID
    const listRes = await api.get<any>(`/post?search=${encodeURIComponent(post.name)}&pageSize=5`)
    const posts = listRes?.data?.data || []
    const match = posts.find((p: any) => p.uuid === post.uuid || p.name === post.name)
    expect(match?.id, 'Could not find post numeric ID — list API may be broken').toBeTruthy()

    // Update requires full payload with required fields
    const { postCreateData } = await import('../../data/post.data')
    const updateData = postCreateData({ name: `${post.name} updated` })
    const res = await api.put(`/post/${match.id}`, updateData)
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'success')
  })

  test('post delete returns success shape', async ({ factory, api }) => {
    const post = await factory.createPost()
    expect(post.uuid, 'DataFactory.createPost() failed — backend or auth may be broken').toBeTruthy()

    const res = await api.delete(`/post/${post.uuid}`)
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'success')
  })

  test('user delete returns success shape', async ({ factory, api }) => {
    const user = await factory.createUser()
    expect(user.uuid, 'DataFactory.createUser() failed — backend or auth may be broken').toBeTruthy()

    const res = await api.delete(`/user/${user.uuid}`)
    const body = res as Record<string, unknown>

    expect(body).toHaveProperty('status', 'success')
  })
})
