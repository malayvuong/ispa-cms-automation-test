/**
 * Classifies each API endpoint's expected response shape.
 * Contract tests reference this to apply the correct assertion.
 *
 * Usage:
 *   import { getEndpointType, ENDPOINT_TYPES } from '@config/endpoint-types'
 *   const type = getEndpointType('GET', '/post')  // 'paginated-list'
 */

export type EndpointType =
  | 'paginated-list'    // { data: { data: [...], current_page, total, per_page } }
  | 'plain-list'        // { data: [...] } or { data: { data: [...] } } without pagination
  | 'options-list'      // { data: [...] } for dropdown options
  | 'tree'              // { data: [...] } with nested children
  | 'detail-object'     // { data: { ...entity } }
  | 'mutation-success'  // { status: 'success', data: { ...entity } }
  | 'mutation-message'  // { status: 'success', message: '...' }
  | 'dashboard-summary' // { data: { ...stats } } — freeform shape
  | 'validation-error'  // 422: { message, errors: { field: [msgs] } }

export const ENDPOINT_TYPES: Record<string, EndpointType> = {
  // ── Paginated lists (standard CRUD index) ─────────────────────────
  'GET /post':               'paginated-list',
  'GET /user':               'paginated-list',
  'GET /category':           'paginated-list',
  'GET /product':            'paginated-list',
  'GET /order':              'paginated-list',
  'GET /contact':            'paginated-list',
  'GET /email':              'paginated-list',
  'GET /brand':              'paginated-list',
  'GET /banner':             'paginated-list',
  'GET /gallery':            'paginated-list',
  'GET /tag':                'paginated-list',
  'GET /setting':            'paginated-list',
  'GET /language':           'paginated-list',
  'GET /role':               'paginated-list',
  'GET /permission':         'paginated-list',
  'GET /enumerate':          'paginated-list',
  'GET /education/subjects':       'paginated-list',
  'GET /education/instructors':    'paginated-list',
  'GET /education/period-classes': 'paginated-list',
  'GET /education/assessments':    'paginated-list',
  'GET /real-estate/project':      'paginated-list',
  'GET /real-estate/property':     'paginated-list',
  'GET /real-estate/investor':     'paginated-list',
  'GET /cms-management/domains':   'paginated-list',
  'GET /cms-management/customers': 'paginated-list',

  // ── Tree endpoints ────────────────────────────────────────────────
  'GET /category/tree':      'tree',
  'GET /category/menu':      'tree',
  'GET /storage/tree':       'tree',

  // ── Options / search endpoints ────────────────────────────────────
  'GET /category/search':    'options-list',
  'GET /user/search':        'options-list',
  'GET /tag/search':         'options-list',
  'GET /brand/search':       'options-list',
  'GET /product/search':     'options-list',
  'GET /place/search':       'options-list',
  'GET /real-estate/project/options':  'options-list',
  'GET /real-estate/investor/options': 'options-list',

  // ── Dashboard / summary endpoints ─────────────────────────────────
  'GET /dashboard/server':   'dashboard-summary',
  'GET /user/dashboard':     'dashboard-summary',
  'GET /product/dashboard':  'dashboard-summary',
  'GET /order/dashboard':    'dashboard-summary',
  'GET /upload/dashboard':   'dashboard-summary',
  'GET /contact/dashboard':  'dashboard-summary',

  // ── Detail objects ────────────────────────────────────────────────
  'GET /post/:id':           'detail-object',
  'GET /user/:uuid':         'detail-object',
  'GET /order/:code':        'detail-object',
}

/**
 * Look up the expected response type for a given HTTP method + path.
 * Returns undefined if the endpoint is not classified.
 */
export function getEndpointType(method: string, path: string): EndpointType | undefined {
  return ENDPOINT_TYPES[`${method} ${path}`]
}
