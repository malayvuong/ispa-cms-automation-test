import { uniqueTitle, uniqueId } from './shared.data'

export function eduSubjectCreateData(overrides: Record<string, unknown> = {}) {
  const ts = Date.now()
  return {
    code: `E2E-SUB-${ts}`,
    name: uniqueTitle('Subject'),
    name_english: `E2E Subject ${ts}`,
    credits: 3,
    department: 'E2E Department',
    status: 'published',
    ...overrides,
  }
}

export function eduInstructorCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('Instructor'),
    email: `e2e-inst-${Date.now()}@test.ispa.io`,
    phone: '0901234567',
    status: 'published',
    ...overrides,
  }
}
