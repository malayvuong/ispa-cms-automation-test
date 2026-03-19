import { test, expect } from '../../../fixtures/module.fixture'

/**
 * Education module uses standard Laravel 422 validation format:
 * { message: string, errors: { field: [messages] } }
 * This differs from most iSPA modules which use { status: "error", message: string[], error_code: "VALIDATION_FAILED" }
 */
test.describe('Education Server Validation Contract', () => {
  test('empty POST /education/subjects returns validation error', async ({ api }) => {
    const res = await api.post<any>('/education/subjects', {})

    // Education uses standard Laravel 422 format
    const errors = (res as any).errors
    expect(errors, 'Expected errors object in response').toBeDefined()
    expect(typeof errors).toBe('object')
  })

  test('subject validation requires code and name', async ({ api }) => {
    const res = await api.post<any>('/education/subjects', {})
    const errors = (res as any).errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('code')
    expect(errorKeys).toContain('name')
  })

  test('subject rejects duplicate code', async ({ api, factory }) => {
    const existing = await factory.createEduSubject()
    // Skip if factory failed (may need specific setup)
    if (existing.response.status !== 'success') {
      test.skip(true, 'Factory createEduSubject failed — check if education module is active')
      return
    }

    const res = await api.post<any>('/education/subjects', {
      code: existing.code,
      name: `Dup Code Test ${Date.now()}`,
      status: 'published',
    })

    expect(res.status).not.toBe('success')
  })

  test('empty POST /education/instructors returns validation error', async ({ api }) => {
    const res = await api.post<any>('/education/instructors', {})

    const errors = (res as any).errors
    expect(errors, 'Expected errors object in response').toBeDefined()
    expect(typeof errors).toBe('object')
  })

  test('instructor validation requires name and status', async ({ api }) => {
    const res = await api.post<any>('/education/instructors', {})
    const errors = (res as any).errors || {}
    const errorKeys = Object.keys(errors)

    expect(errorKeys).toContain('name')
    expect(errorKeys).toContain('status')
  })
})
