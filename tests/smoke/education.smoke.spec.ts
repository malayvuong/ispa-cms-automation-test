import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Education Smoke', () => {
  const pages = [
    { name: 'Subjects', path: '/iPanel/education/subjects' },
    { name: 'Semesters', path: '/iPanel/education/semesters' },
    { name: 'Instructors', path: '/iPanel/education/instructors' },
    { name: 'Period Classes', path: '/iPanel/education/period-classes' },
    { name: 'Assessments', path: '/iPanel/education/assessments' },
    { name: 'Grades', path: '/iPanel/education/grades' },
    { name: 'Research Periods', path: '/iPanel/education/research-periods' },
  ]

  for (const { name, path } of pages) {
    test(`${name} page loads`, async ({ page }) => {
      const errors = UiAssert.startCollectingErrors(page)

      await page.goto(path)
      await WaitHelpers.waitPageReady(page)

      await expect(page).not.toHaveURL(/sign-in/)
      await expect(page.locator('body')).not.toBeEmpty()

      UiAssert.assertNoErrors(errors)
    })
  }
})
