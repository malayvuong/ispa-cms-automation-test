import dotenv from 'dotenv'
import path from 'node:path'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const API_BASE = process.env.API_BASE_URL || process.env.BASE_URL || 'http://localhost:8000'
const ADMIN_AUTH_KEY = process.env.ADMIN_AUTH_KEY || ''

interface ApiResponse<T = unknown> {
  status: string
  data: T
  message?: string
}

/**
 * Direct HTTP client for API calls outside of Playwright browser context.
 * Used for test setup/teardown (seeding data, cleanup) without UI.
 */
export class ApiClient {
  private token: string = ''
  private baseUrl: string

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || API_BASE
  }

  setToken(token: string) {
    this.token = token
  }

  /**
   * Parse response with graceful error handling for non-JSON bodies (e.g., 500 HTML pages).
   */
  private async parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
    if (!res.ok && res.status >= 500) {
      const text = await res.text().catch(() => 'Unknown server error')
      throw new Error(`API ${res.status} ${res.url}: ${text.substring(0, 200)}`)
    }
    return res.json() as Promise<ApiResponse<T>>
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'ISPA-ADMIN-AUTH-KEY': ADMIN_AUTH_KEY,
    }
    if (this.token) {
      h['Authorization'] = `Bearer ${this.token}`
    }
    return h
  }

  async get<T = unknown>(path: string): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'GET',
      headers: this.headers(),
    })
    return this.parseResponse<T>(res)
  }

  async post<T = unknown>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'POST',
      headers: this.headers(),
      body: body ? JSON.stringify(body) : undefined,
    })
    return this.parseResponse<T>(res)
  }

  async put<T = unknown>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'PUT',
      headers: this.headers(),
      body: body ? JSON.stringify(body) : undefined,
    })
    return this.parseResponse<T>(res)
  }

  async delete<T = unknown>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'DELETE',
      headers: this.headers(),
      body: body ? JSON.stringify(body) : undefined,
    })
    return this.parseResponse<T>(res)
  }

  /**
   * POST with multipart/form-data (for file uploads).
   */
  async postFormData<T = unknown>(path: string, formData: FormData): Promise<ApiResponse<T>> {
    const h: Record<string, string> = {
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'ISPA-ADMIN-AUTH-KEY': ADMIN_AUTH_KEY,
    }
    if (this.token) {
      h['Authorization'] = `Bearer ${this.token}`
    }
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'POST',
      headers: h,
      body: formData,
    })
    return this.parseResponse<T>(res)
  }

  /**
   * Login and store token. Returns the auth response.
   */
  async login(username?: string, password?: string): Promise<ApiResponse> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin/auth/sign-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ISPA-ADMIN-AUTH-KEY': ADMIN_AUTH_KEY,
      },
      body: JSON.stringify({
        username: username || process.env.ADMIN_USERNAME,
        password: password || process.env.ADMIN_PASSWORD,
      }),
    })
    const data = await res.json() as ApiResponse<{ token: string }>
    if (data.status === 'success' && data.data?.token) {
      this.token = data.data.token
    }
    return data
  }
}

export const apiClient = new ApiClient()
