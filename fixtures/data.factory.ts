import { ApiClient } from '../helpers/api-client'
import { postCreateData } from '../data/post.data'
import { categoryCreateData } from '../data/category.data'
import { userCreateData } from '../data/user.data'

/**
 * Factory for creating test data via API (not UI).
 * Used for seeding data needed by tests (e.g., a post to edit/delete).
 */
export class DataFactory {
  constructor(private api: ApiClient) {}

  async createPost(overrides: Record<string, unknown> = {}) {
    const data = postCreateData(overrides)
    const res = await this.api.post('/post', data)
    return { ...data, response: res }
  }

  async createCategory(overrides: Record<string, unknown> = {}) {
    const data = categoryCreateData(overrides)
    const res = await this.api.post('/category', data)
    return { ...data, response: res }
  }

  async createUser(overrides: Record<string, unknown> = {}) {
    const data = userCreateData(overrides)
    const res = await this.api.post('/user', data)
    return { ...data, response: res }
  }
}
