/**
 * Behavior tests for package-manager detection and its install guidance.
 * Detection is pure over the env (plus PATH probing) so tests never need a
 * real npm/pnpm binary — the env-classified path is covered directly, and the
 * PATH probe path is covered with a fake binary on PATH.
 */

import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { detectPackageManager, detectPackageManagerFromPath, installCommandFor } from '../src/pm-detect.ts'

const NPM_UA = 'npm/10.8.2 node/v22.14.0 linux x64'
const PNPM_UA = 'pnpm/9.15.0 npm/? node/v22.14.0 linux x64'

describe('detectPackageManager', () => {
  it('classifies npm by its user agent', () => {
    expect(detectPackageManager({ npm_config_user_agent: NPM_UA })).toBe('npm')
  })

  it('classifies pnpm by its user agent', () => {
    expect(detectPackageManager({ npm_config_user_agent: PNPM_UA })).toBe('pnpm')
  })

  it('returns unknown when no package-manager hint is present', () => {
    expect(detectPackageManager({})).toBe('unknown')
  })

  it('prefers pnpm over npm when both appear in the user agent', () => {
    expect(detectPackageManager({ npm_config_user_agent: 'pnpm/9.0.0 npm/10.0.0 node/v22 linux' })).toBe('pnpm')
  })
})

describe('detectPackageManagerFromPath', () => {
  const extension = process.platform === 'win32' ? '.cmd' : ''
  let bin: string

  beforeEach(async () => { bin = await mkdtemp(join(tmpdir(), 'mimir-pm-')) })
  afterEach(async () => { await rm(bin, { recursive: true, force: true }) })

  it('falls back to pnpm on PATH when the env hint is absent', async () => {
    await writeFile(join(bin, `pnpm${extension}`), '')
    await writeFile(join(bin, `npm${extension}`), '')
    const PATH = [join(bin, 'missing'), bin].join(delimiter)
    expect(detectPackageManagerFromPath({ PATH })).toBe('pnpm')
  })

  it('falls back to npm when only npm is on PATH', async () => {
    await writeFile(join(bin, `npm${extension}`), '')
    expect(detectPackageManagerFromPath({ PATH: bin })).toBe('npm')
  })

  it('stays unknown when neither is on PATH', () => {
    expect(detectPackageManagerFromPath({ PATH: bin })).toBe('unknown')
  })
})

describe('installCommandFor', () => {
  it('emits a pnpm command for pnpm and an npm command for npm', () => {
    expect(installCommandFor('pnpm')).toBe('pnpm add -g digdig')
    expect(installCommandFor('npm')).toBe('npm install -g digdig')
    expect(installCommandFor('unknown')).toContain('npm install -g digdig')
  })
})
