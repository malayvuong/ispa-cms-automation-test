import { Page, Response } from '@playwright/test'

export interface CapturedRequest {
  url: string
  method: string
  postData: unknown | null
  headers: Record<string, string>
}

export interface CapturedResponse {
  url: string
  status: number
  body: unknown
  headers: Record<string, string>
}

export interface CapturedExchange {
  request: CapturedRequest
  response: CapturedResponse
}

/**
 * Intercepts and captures real API exchanges for contract assertions.
 * Does NOT mock — traffic flows through to the real backend.
 */
export class RequestCapture {
  private exchanges: CapturedExchange[] = []
  private page: Page
  private handler: ((response: Response) => Promise<void>) | null = null

  constructor(page: Page) {
    this.page = page
  }

  /**
   * Start capturing API requests matching the given pattern.
   * Guards against double-start — calling start() again is a no-op.
   * @param urlPattern - regex to match URLs (default: all /api/ calls)
   */
  async start(urlPattern: RegExp = /\/api\//) {
    if (this.handler) return // already started
    this.exchanges = []

    this.handler = async (response: Response) => {
      const request = response.request()
      const url = request.url()

      if (!urlPattern.test(url)) return

      try {
        const body = await response.json().catch(() => null)
        this.exchanges.push({
          request: {
            url,
            method: request.method(),
            postData: request.postDataJSON?.() ?? request.postData(),
            headers: request.headers(),
          },
          response: {
            url,
            status: response.status(),
            body,
            headers: response.headers(),
          },
        })
      } catch {
        // Skip non-JSON responses
      }
    }

    this.page.on('response', this.handler)
  }

  /**
   * Stop capturing and remove the listener.
   */
  stop() {
    if (this.handler) {
      this.page.removeListener('response', this.handler)
      this.handler = null
    }
  }

  /**
   * Get all captured exchanges.
   */
  all(): CapturedExchange[] {
    return [...this.exchanges]
  }

  /**
   * Find exchanges matching a URL pattern and optional method.
   */
  find(urlPattern: string | RegExp, method?: string): CapturedExchange[] {
    const regex = typeof urlPattern === 'string' ? new RegExp(urlPattern) : urlPattern
    return this.exchanges.filter((e) => {
      const urlMatch = regex.test(e.request.url)
      const methodMatch = method ? e.request.method === method.toUpperCase() : true
      return urlMatch && methodMatch
    })
  }

  /**
   * Get the last exchange matching a pattern.
   */
  last(urlPattern: string | RegExp, method?: string): CapturedExchange | undefined {
    const matches = this.find(urlPattern, method)
    return matches[matches.length - 1]
  }

  /**
   * Assert that at least one request was made matching the pattern.
   */
  assertCalled(urlPattern: string | RegExp, method?: string): CapturedExchange {
    const matches = this.find(urlPattern, method)
    if (matches.length === 0) {
      throw new Error(
        `Expected API call matching ${urlPattern}${method ? ` [${method}]` : ''} but none found.\n` +
        `Captured URLs: ${this.exchanges.map((e) => `${e.request.method} ${e.request.url}`).join('\n')}`
      )
    }
    return matches[matches.length - 1]
  }

  /**
   * Clear captured exchanges.
   */
  clear() {
    this.exchanges = []
  }
}
