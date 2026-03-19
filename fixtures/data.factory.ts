import { ApiClient } from '../helpers/api-client'
import { RunManifest } from './run-manifest'
import { getPolicy } from '../config/identifier-policy'
import { postCreateData } from '../data/post.data'
import { categoryCreateData } from '../data/category.data'
import { userCreateData } from '../data/user.data'

/**
 * Factory for creating test data via API (not UI).
 * Records every created entity in the run manifest for cleanup.
 */
export class DataFactory {
  private manifest: RunManifest

  constructor(private api: ApiClient) {
    this.manifest = new RunManifest()
  }

  /**
   * Generic create: posts to an entity endpoint and records in manifest.
   */
  async create(entity: string, data: Record<string, unknown>) {
    const policy = getPolicy(entity)
    const res = await this.api.post(policy.apiPrefix, data)
    const responseData = (res as any)?.data

    if (responseData) {
      const idValue = policy.identifier === 'uuid' ? responseData.uuid
        : policy.identifier === 'code' ? (responseData.code || responseData.order_code)
        : responseData.id
      if (idValue) {
        this.manifest.record(entity, idValue)
      }
    }

    return { ...data, response: res, entity }
  }

  async createPost(overrides: Record<string, unknown> = {}) {
    const data = postCreateData(overrides)
    const res = await this.api.post('/post', data)

    // The store endpoint returns { status, message } without the entity.
    // Look up the created post by slug to get its uuid.
    let uuid: string | undefined
    if (res.status === 'success') {
      const slug = (data.slugs as any)?.slug
      if (slug) {
        const listRes = await this.api.get<any>(`/post?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const posts = listRes?.data?.data || []
        const match = posts.find((p: any) => p.name === data.name || p.slug === slug)
        if (match?.uuid) {
          uuid = match.uuid
          this.manifest.record('post', match.uuid)
        }
      }
    }

    return { ...data, uuid, response: res }
  }

  async createCategory(overrides: Record<string, unknown> = {}) {
    const data = categoryCreateData(overrides)
    const res = await this.api.post('/category', data)

    let id: number | undefined
    if (res.status === 'success') {
      const listRes = await this.api.get<any>(`/category?search=${encodeURIComponent(data.name)}&pageSize=5`)
      const categories = listRes?.data?.data || listRes?.data || []
      const items = Array.isArray(categories) ? categories : []
      const match = items.find((c: any) => c.name === data.name)
      if (match?.id) {
        id = match.id
        this.manifest.record('category', match.id)
      }
    }

    return { ...data, id, response: res }
  }

  async createUser(overrides: Record<string, unknown> = {}) {
    const data = userCreateData(overrides)
    const res = await this.api.post('/user', data)

    let uuid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uuid) {
        uuid = responseData.uuid
      } else {
        const listRes = await this.api.get<any>(`/user?keywords=${encodeURIComponent(data.name)}&pageSize=5`)
        const users = listRes?.data?.data || []
        const match = users.find((u: any) => u.email === data.email || u.name === data.name)
        if (match?.uuid) {
          uuid = match.uuid
        }
      }
      if (uuid) {
        this.manifest.record('user', uuid)
      }
    }

    return { ...data, uuid, response: res }
  }
}
