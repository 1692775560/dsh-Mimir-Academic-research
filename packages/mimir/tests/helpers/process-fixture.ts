/**
 * Run registered command fixtures as real Node child processes on every OS.
 * @module dsh-mimir/tests/helpers/process-fixture
 */

import type { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const commands = new Map<string, string>()

/** Replace a command's executable with a local Node script for this test. */
export function registerProcessFixture(command: string, script: string): string {
  commands.set(command, script)
  return command
}

/** Remove per-test fixtures. */
export function clearProcessFixtures(): void {
  commands.clear()
}

/** Match the SSH lifecycle fixtures that echo output, delay, exit, or flood. */
export function registerJobFixture(): void {
  registerProcessFixture('ssh', `
const command = process.argv.at(-1);
console.log('fake-ssh stdout: ' + command);
console.error('fake-ssh stderr line');
if (command.includes('mimir-fail')) process.exitCode = 3;
if (command.includes('mimir-flood')) process.stdout.write('x'.repeat(65536));
if (command.includes('mimir-slow')) setTimeout(() => {}, 600);
if (command.includes('mimir-defer')) setTimeout(() => {}, 250);
`)
}

/** Redirect execFile and its custom promisified variant, leaving other commands alone. */
export function fixtureExecFile(actual: typeof execFile): typeof execFile {
  const wrap = (invoke: CallableFunction) => (command: string, ...parameters: unknown[]): unknown => {
    const script = commands.get(command) ?? (command === 'ssh'
      ? 'console.error("test SSH fixture not registered"); process.exitCode = 255;'
      : undefined)
    if (script === undefined) return Reflect.apply(invoke, undefined, [command, ...parameters]) as unknown
    const [args, ...rest] = parameters
    if (!Array.isArray(args)) throw new Error('process fixture requires an argv array')
    return Reflect.apply(invoke, undefined, [
      process.execPath, ['--input-type=commonjs', '-e', script, '--', ...args], ...rest,
    ]) as unknown
  }
  return Object.assign(wrap(actual), {
    [promisify.custom]: wrap(Reflect.get(actual, promisify.custom) as CallableFunction),
  }) as typeof execFile
}
