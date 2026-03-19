import { ApiClient } from '../helpers/api-client'
import { TestPrefix } from '../data/shared.data'

/**
 * Cleanup utility to remove test-created data after suite runs.
 * Searches for records with the test prefix and deletes them.
 */
export class Cleanup {
  constructor(private api: ApiClient) {}

  /**
   * Delete all posts with test prefix in title.
   */
  async cleanupPosts() {
    try {
      const res = await this.api.get<{ data: Array<{ id: number; title: string; uuid?: string }> }>(
        `/post?search=${TestPrefix}&per_page=100`
      )
      const posts = res.data?.data || []
      for (const post of posts) {
        if (post.title?.includes(TestPrefix)) {
          if (!post.uuid) {
            console.warn(`[cleanup] Post "${post.title}" has no UUID — skipping (UUID-first violation)`)
            continue
          }
          await this.api.delete(`/post/${post.uuid}`).catch(() => {})
        }
      }
    } catch {
      // Cleanup failures are non-fatal
    }
  }

  /**
   * Delete all categories with test prefix.
   */
  async cleanupCategories() {
    try {
      const res = await this.api.get<{ data: Array<{ id: number; title: string }> }>(
        `/category?search=${TestPrefix}&per_page=100`
      )
      const items = res.data?.data || []
      for (const item of items) {
        if (item.title?.includes(TestPrefix)) {
          await this.api.delete(`/category/${item.id}`).catch(() => {})
        }
      }
    } catch {}
  }

  /**
   * Delete all test users.
   */
  async cleanupUsers() {
    try {
      const res = await this.api.get<{ data: Array<{ id: number; uuid: string; name: string }> }>(
        `/user?search=${TestPrefix}&per_page=100`
      )
      const items = res.data?.data || []
      for (const item of items) {
        if (item.name?.includes(TestPrefix)) {
          await this.api.delete(`/user/${item.uuid}`).catch(() => {})
        }
      }
    } catch {}
  }

  /**
   * Run all cleanup routines.
   */
  async cleanupAll() {
    await Promise.allSettled([
      this.cleanupPosts(),
      this.cleanupCategories(),
      this.cleanupUsers(),
    ])
  }
}
