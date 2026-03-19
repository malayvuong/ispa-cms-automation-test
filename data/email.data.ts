import { uniqueTitle, uniqueEmail } from './shared.data'

export function emailCreateData(overrides: Record<string, unknown> = {}) {
  return {
    subject: uniqueTitle('Email'),
    name: uniqueTitle('Sender'),
    email: uniqueEmail(),
    content: `<p>Test email content ${Date.now()}</p>`,
    ...overrides,
  }
}
