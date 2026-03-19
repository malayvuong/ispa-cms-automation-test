import { expect } from '@playwright/test'
import type { CapturedExchange } from './request-capture.js'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * UUID-first invariant assertions.
 * All uuid-first entities MUST return uuid on create/show/edit.
 */
export const UuidInvariant = {
  /**
   * Assert that a create response contains a valid UUID.
   */
  assertCreateReturnsUuid(exchange: CapturedExchange) {
    const body = exchange.response.body as { data: Record<string, unknown> }
    expect(body.data, 'Create response must contain data').toBeDefined()
    expect(body.data).toHaveProperty('uuid')
    expect(String(body.data.uuid)).toMatch(UUID_REGEX)
  },

  /**
   * Assert that a list response items all have UUIDs.
   */
  assertListItemsHaveUuid(exchange: CapturedExchange) {
    const body = exchange.response.body as { data: { data: Array<Record<string, unknown>> } }
    const items = body.data?.data || []
    for (const item of items) {
      expect(item, 'List item must have uuid').toHaveProperty('uuid')
      expect(String(item.uuid)).toMatch(UUID_REGEX)
    }
  },

  /**
   * Assert that a show/edit response has UUID.
   */
  assertShowReturnsUuid(exchange: CapturedExchange) {
    const body = exchange.response.body as { data: Record<string, unknown> }
    expect(body.data).toHaveProperty('uuid')
    expect(String(body.data.uuid)).toMatch(UUID_REGEX)
  },

  /**
   * Assert a URL uses UUID (not numeric ID) for a given resource.
   * Checks the segment immediately following the resource name in the path.
   * @param url - Full URL to check
   * @param resource - Resource name in the path (e.g., 'user', 'post', 'update')
   */
  assertUrlUsesUuid(url: string, resource: string = 'update') {
    const urlObj = new URL(url)
    const match = urlObj.pathname.match(new RegExp(`/${resource}/([^/]+)`))
    if (match) {
      expect(
        match[1],
        `URL "${urlObj.pathname}" uses numeric ID "${match[1]}" instead of UUID for "${resource}"`
      ).toMatch(UUID_REGEX)
    }
  },
}
