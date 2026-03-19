import { uniqueTitle } from './shared.data'

export function menuCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('Menu'),
    group_key: 'e2e_menu',
    language_id: 1,
    status: 'published',
    items: [
      {
        name: 'E2E Home',
        title: 'E2E Home',
        url: '/',
        type: 'link',
      },
    ],
    ...overrides,
  }
}
