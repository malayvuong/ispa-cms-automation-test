import fs from 'node:fs'
import path from 'node:path'
import type { CapturedExchange } from './request-capture'

interface FailureContext {
  testName: string
  timestamp: string
  currentUrl: string
  lastApiExchange: CapturedExchange | undefined
  allApiExchanges: CapturedExchange[]
  selectorAttempted?: string
  errorMessage: string
  screenshot?: string
}

const FAILURE_DIR = path.join(process.cwd(), 'reports', 'failures')

/**
 * Captures structured failure context for triage.
 * Dumps: route, endpoint, payload, response body, selector fail point.
 *
 * Playwright's HTML report shows pass/fail but not the cross-system evidence
 * needed to debug contract drift quickly.
 */
export class FailureReporter {
  /**
   * Dump failure context to a JSON file for post-mortem analysis.
   */
  static async dump(context: FailureContext) {
    fs.mkdirSync(FAILURE_DIR, { recursive: true })

    const safeName = context.testName.replace(/[^a-z0-9]/gi, '-').toLowerCase()
    const filename = `${safeName}-${Date.now()}.json`
    const filepath = path.join(FAILURE_DIR, filename)

    const apiSummary = context.lastApiExchange
      ? {
          method: context.lastApiExchange.request.method,
          url: context.lastApiExchange.request.url,
          requestPayload: context.lastApiExchange.request.postData,
          responseStatus: context.lastApiExchange.response.status,
          responseBody: context.lastApiExchange.response.body,
        }
      : null

    const report = {
      test: context.testName,
      timestamp: context.timestamp,
      currentRoute: context.currentUrl,
      error: context.errorMessage,
      selectorAttempted: context.selectorAttempted,
      lastApiCall: apiSummary,
      totalApiCalls: context.allApiExchanges.length,
      allApiCalls: context.allApiExchanges.map((e) => ({
        method: e.request.method,
        url: e.request.url,
        status: e.response.status,
      })),
      screenshot: context.screenshot,
    }

    fs.writeFileSync(filepath, JSON.stringify(report, null, 2))
    console.log(`[failure-reporter] Saved: ${filepath}`)

    return filepath
  }
}
