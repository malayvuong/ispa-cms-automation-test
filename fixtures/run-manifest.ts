import fs from 'node:fs'
import path from 'node:path'
import { getPolicy, type IdentifierType } from '../config/identifier-policy'

interface ManifestEntry {
  entity: string
  identifierType: IdentifierType
  identifierValue: string | number
  apiPrefix: string
  createdAt: string
}

const MANIFEST_PATH = path.join(process.cwd(), '.run-manifest.json')

/**
 * Tracks every entity created during a test run.
 * Cleanup uses this manifest for precise, targeted deletion.
 *
 * Format: JSON array of ManifestEntry objects.
 * Persisted to .run-manifest.json (gitignored).
 */
export class RunManifest {
  private entries: ManifestEntry[] = []

  constructor() {
    if (fs.existsSync(MANIFEST_PATH)) {
      try {
        this.entries = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'))
      } catch {
        this.entries = []
      }
    }
  }

  /**
   * Record a created entity. Call after every successful create.
   */
  record(entity: string, identifierValue: string | number) {
    const policy = getPolicy(entity)
    this.entries.push({
      entity,
      identifierType: policy.identifier,
      identifierValue,
      apiPrefix: policy.apiPrefix,
      createdAt: new Date().toISOString(),
    })
    this.save()
  }

  /**
   * Get all entries for cleanup, ordered newest-first (delete newest first).
   */
  all(): ManifestEntry[] {
    return [...this.entries].reverse()
  }

  /**
   * Remove an entry after successful deletion.
   */
  remove(entity: string, identifierValue: string | number) {
    this.entries = this.entries.filter(
      (e) => !(e.entity === entity && e.identifierValue === identifierValue)
    )
    this.save()
  }

  /**
   * Clear the manifest file.
   */
  clear() {
    this.entries = []
    if (fs.existsSync(MANIFEST_PATH)) {
      fs.unlinkSync(MANIFEST_PATH)
    }
  }

  private save() {
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(this.entries, null, 2))
  }
}
