import { ApiClient } from '../helpers/api-client'
import { RunManifest } from './run-manifest'
import { getPolicy } from '../config/identifier-policy'
import { TestPrefix } from '../data/shared.data'

/**
 * Cleanup strategy:
 * 1. MANIFEST-FIRST: Delete all entities tracked in the run manifest.
 * 2. SWEEP-SECOND: Search for any remaining entities with test prefix.
 *
 * Manifest cleanup is precise and fast.
 * Sweep cleanup catches anything the manifest missed.
 */
export class Cleanup {
  private manifest: RunManifest

  constructor(private api: ApiClient) {
    this.manifest = new RunManifest()
  }

  /**
   * Phase 1: Delete all manifest-tracked entities by their exact identifier.
   */
  async cleanupByManifest() {
    const entries = this.manifest.all()
    for (const entry of entries) {
      try {
        await this.api.delete(`${entry.apiPrefix}/${entry.identifierValue}`)
        this.manifest.remove(entry.entity, entry.identifierValue)
      } catch {
        console.warn(`[cleanup] Failed to delete ${entry.entity}/${entry.identifierValue}`)
      }
    }
  }

  /**
   * Phase 2: Sweep remaining test data by prefix search.
   * Only targets entities where search-by-prefix is reliable.
   */
  async cleanupBySweep() {
    const sweepableEntities = [
      'post', 'user', 'category', 'product', 'brand',
      're-project', 're-investor', 're-property',
      'edu-subject', 'edu-instructor',
      'role', 'language',
      'contact', 'email', 'menu', 'widget',
    ]

    for (const entityName of sweepableEntities) {
      try {
        const policy = getPolicy(entityName)
        const res = await this.api.get<{ data: Array<Record<string, unknown>> }>(
          `${policy.apiPrefix}?search=${TestPrefix}&per_page=100`
        )
        const items = (res.data as any)?.data || []

        for (const item of items) {
          const searchValue = String(item[policy.searchField] || '')
          if (!searchValue.includes(TestPrefix)) continue

          const idValue = policy.identifier === 'uuid' ? item.uuid
            : policy.identifier === 'code' ? item.code
            : item.id

          if (!idValue) {
            console.warn(`[cleanup-sweep] ${entityName} missing ${policy.identifier} — skipping`)
            continue
          }

          await this.api.delete(`${policy.apiPrefix}/${idValue}`).catch(() => {})
        }
      } catch {
        // Sweep failures are non-fatal
      }
    }
  }

  /**
   * Run full cleanup: manifest first, then sweep.
   */
  async cleanupAll() {
    await this.cleanupByManifest()
    await this.cleanupBySweep()
    this.manifest.clear()
  }
}
