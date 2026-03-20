import fs from 'node:fs'
import path from 'node:path'
import { ApiClient } from '../helpers/api-client'
import { RunManifest } from './run-manifest'
import { getPolicy } from '../config/identifier-policy'
import { postCreateData } from '../data/post.data'
import { categoryCreateData } from '../data/category.data'
import { userCreateData } from '../data/user.data'
import { productCreateData } from '../data/product.data'
import { brandCreateData } from '../data/brand.data'
import { orderCreateData } from '../data/order.data'
import { reProjectCreateData, reInvestorCreateData, rePropertyCreateData } from '../data/real-estate.data'
import { eduSubjectCreateData, eduInstructorCreateData } from '../data/education.data'
import { roleCreateData } from '../data/role.data'
import { languageCreateData } from '../data/language.data'
import { contactCreateData } from '../data/contact.data'
import { emailCreateData } from '../data/email.data'
import { menuCreateData } from '../data/menu.data'
import { widgetCreateData } from '../data/widget.data'
import { settingCreateData } from '../data/setting.data'

/**
 * Factory for creating test data via API (not UI).
 * Records every created entity in the run manifest for cleanup.
 */
export class DataFactory {
  private manifest: RunManifest
  private callCount = 0

  constructor(private api: ApiClient) {
    this.manifest = new RunManifest()
  }

  /**
   * Throttle API calls to avoid hitting 500 req/min rate limit.
   * Adds a small delay every 10 calls.
   */
  private async throttle() {
    this.callCount++
    if (this.callCount % 10 === 0) {
      await new Promise((r) => setTimeout(r, 1000))
    }
  }

  /**
   * Generic create: posts to an entity endpoint and records in manifest.
   */
  async create(entity: string, data: Record<string, unknown>) {
    await this.throttle()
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
    await this.throttle()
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
    await this.throttle()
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
    await this.throttle()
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

  /**
   * Upload the 1x1 blank test image and return its upload ID.
   */
  async uploadBlankImage(): Promise<number | undefined> {
    const imgPath = path.resolve(process.cwd(), 'fixtures/blank-1x1.png')
    const fileBuffer = fs.readFileSync(imgPath)
    const blob = new Blob([fileBuffer], { type: 'image/png' })

    const formData = new FormData()
    formData.append('file', blob, 'e2e-blank-1x1.png')

    const res = await this.api.postFormData<any>('/upload/image', formData)
    return (res as any)?.data?.id || (res as any)?.data?.upload_id
  }

  async createProduct(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    // Upload a blank image first if images not provided
    let images = overrides.images as number[] | undefined
    if (!images) {
      const uploadId = await this.uploadBlankImage()
      if (uploadId) images = [uploadId]
    }

    const data = productCreateData({ ...overrides, ...(images ? { images } : {}) })
    const res = await this.api.post('/product', data)

    let uuid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uuid) {
        uuid = responseData.uuid
      } else {
        const listRes = await this.api.get<any>(`/product?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((p: any) => p.name === data.name || p.sku === data.sku)
        if (match?.uuid) uuid = match.uuid
      }
      if (uuid) this.manifest.record('product', uuid)
    }

    return { ...data, uuid, response: res }
  }

  async createBrand(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = brandCreateData(overrides)
    const res = await this.api.post('/brand', data)

    let uid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uid) {
        uid = responseData.uid
      } else {
        const listRes = await this.api.get<any>(`/brand?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((b: any) => b.name === data.name)
        if (match?.uid) uid = match.uid
        else if (match?.id) uid = String(match.id)
      }
      if (uid) this.manifest.record('brand', uid)
    }

    return { ...data, uid, response: res }
  }

  async createOrder(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = orderCreateData(overrides)
    const res = await this.api.post('/order', data)

    const orderCode = data.order_code
    if (res.status === 'success') {
      this.manifest.record('order', orderCode)
    }

    return { ...data, order_code: orderCode, response: res }
  }

  async createReProject(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = reProjectCreateData(overrides)
    const res = await this.api.post('/real-estate/project', data)

    let uuid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uuid) {
        uuid = responseData.uuid
      } else {
        const listRes = await this.api.get<any>(`/real-estate/project?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((p: any) => p.name === data.name)
        if (match?.uuid) uuid = match.uuid
      }
      if (uuid) this.manifest.record('re-project', uuid)
    }

    return { ...data, uuid, response: res }
  }

  async createReInvestor(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = reInvestorCreateData(overrides)
    const res = await this.api.post('/real-estate/investor', data)

    let uuid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uuid) {
        uuid = responseData.uuid
      } else {
        const listRes = await this.api.get<any>(`/real-estate/investor?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((i: any) => i.name === data.name)
        if (match?.uuid) uuid = match.uuid
      }
      if (uuid) this.manifest.record('re-investor', uuid)
    }

    return { ...data, uuid, response: res }
  }

  async createReProperty(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = rePropertyCreateData(overrides)
    const res = await this.api.post('/real-estate/property', data)

    let uuid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uuid) {
        uuid = responseData.uuid
      } else {
        const listRes = await this.api.get<any>(`/real-estate/property?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((p: any) => p.name === data.name)
        if (match?.uuid) uuid = match.uuid
      }
      if (uuid) this.manifest.record('re-property', uuid)
    }

    return { ...data, uuid, response: res }
  }

  async createEduSubject(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = eduSubjectCreateData(overrides)
    const res = await this.api.post('/education/subjects', data)

    let uuid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uuid) {
        uuid = responseData.uuid
      } else {
        const listRes = await this.api.get<any>(`/education/subjects?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((s: any) => s.code === data.code || s.name === data.name)
        if (match?.uuid) uuid = match.uuid
      }
      if (uuid) this.manifest.record('edu-subject', uuid)
    }

    return { ...data, uuid, response: res }
  }

  async createEduInstructor(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = eduInstructorCreateData(overrides)
    const res = await this.api.post('/education/instructors', data)

    let uuid: string | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.uuid) {
        uuid = responseData.uuid
      } else {
        const listRes = await this.api.get<any>(`/education/instructors?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((i: any) => i.name === data.name)
        if (match?.uuid) uuid = match.uuid
      }
      if (uuid) this.manifest.record('edu-instructor', uuid)
    }

    return { ...data, uuid, response: res }
  }

  async createRole(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = roleCreateData(overrides)
    const res = await this.api.post('/role', data)

    let id: number | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.id) {
        id = responseData.id
      } else {
        const listRes = await this.api.get<any>(`/role?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || listRes?.data || []
        const arr = Array.isArray(items) ? items : []
        const match = arr.find((r: any) => r.name === data.name)
        if (match?.id) id = match.id
      }
      if (id) this.manifest.record('role', id)
    }

    return { ...data, id, response: res }
  }

  async createLanguage(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = languageCreateData(overrides)
    const res = await this.api.post('/language', data)

    let id: number | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.id) {
        id = responseData.id
      } else {
        const listRes = await this.api.get<any>(`/language?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || listRes?.data || []
        const arr = Array.isArray(items) ? items : []
        const match = arr.find((l: any) => l.name === data.name)
        if (match?.id) id = match.id
      }
      if (id) this.manifest.record('language', id)
    }

    return { ...data, id, response: res }
  }

  async createContact(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = contactCreateData(overrides)
    const res = await this.api.post('/contact', data)

    let id: number | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.id) {
        id = responseData.id
      } else {
        const listRes = await this.api.get<any>(`/contact?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((c: any) => c.name === data.name || c.email === data.email)
        if (match?.id) id = match.id
      }
      if (id) this.manifest.record('contact', id)
    }

    return { ...data, id, response: res }
  }

  async createEmail(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = emailCreateData(overrides)
    const res = await this.api.post('/email', data)

    let id: number | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.id) {
        id = responseData.id
      } else {
        const listRes = await this.api.get<any>(`/email?search=${encodeURIComponent(data.subject)}&pageSize=5`)
        const items = listRes?.data?.data || []
        const match = items.find((e: any) => e.subject === data.subject)
        if (match?.id) id = match.id
      }
      if (id) this.manifest.record('email', id)
    }

    return { ...data, id, response: res }
  }

  async createMenu(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = menuCreateData(overrides)
    const res = await this.api.post('/menu', data)

    let id: number | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.id) {
        id = responseData.id
      } else {
        const listRes = await this.api.get<any>(`/menu?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || listRes?.data || []
        const arr = Array.isArray(items) ? items : []
        const match = arr.find((m: any) => m.name === data.name)
        if (match?.id) id = match.id
      }
      if (id) this.manifest.record('menu', id)
    }

    return { ...data, id, response: res }
  }

  async createWidget(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = widgetCreateData(overrides)
    const res = await this.api.post('/widget', data)

    let id: number | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.id) {
        id = responseData.id
      } else {
        const listRes = await this.api.get<any>(`/widget?search=${encodeURIComponent(data.name)}&pageSize=5`)
        const items = listRes?.data?.data || listRes?.data || []
        const arr = Array.isArray(items) ? items : []
        const match = arr.find((w: any) => w.name === data.name)
        if (match?.id) id = match.id
      }
      if (id) this.manifest.record('widget', id)
    }

    return { ...data, id, response: res }
  }

  async createSetting(overrides: Record<string, unknown> = {}) {
    await this.throttle()
    const data = settingCreateData(overrides)
    const res = await this.api.post('/setting', data)

    let id: number | undefined
    if (res.status === 'success') {
      const responseData = (res as any).data
      if (responseData?.id) {
        id = responseData.id
      }
      if (id) this.manifest.record('setting', id)
    }

    return { ...data, id, response: res }
  }
}
