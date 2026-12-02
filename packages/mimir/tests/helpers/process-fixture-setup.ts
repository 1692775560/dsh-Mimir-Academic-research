/**
 * Install portable execFile fixtures and prevent tests from using system SSH.
 * @module dsh-mimir/tests/helpers/process-fixture-setup
 */

import { afterEach, vi } from 'vitest'
import { clearProcessFixtures } from './process-fixture.ts'

vi.mock('node:child_process', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:child_process')>()
  const { fixtureExecFile } = await import('./process-fixture.ts')
  return { ...actual, execFile: fixtureExecFile(actual.execFile) }
})

afterEach(clearProcessFixtures)
