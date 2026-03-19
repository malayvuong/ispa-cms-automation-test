import { uniqueTitle } from './shared.data'

export function widgetCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('Widget'),
    description: 'E2E test widget',
    template: [
      {
        name: 'default',
        content: '<div>{{ title }}</div>',
        css: '',
      },
    ],
    ...overrides,
  }
}
