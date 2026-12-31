import type { BigIntStats } from 'fs'
import fsp from 'fs/promises'
import path from 'path'
import type { FileNameFunctionMetadata } from './interface'

export function len<T extends ArrayLike<unknown>>(source: T) {
  return source.length
}

// [path][base].ext
// [path] is replaced with the directories to the original asset, included trailing
// [base] is replaced with the base ([name] + [ext]) of the original asset (image.png)
export function replaceFileName(
  staticPath: string,
  rule: string | ((id: string, metadata: FileNameFunctionMetadata) => string),
  metadata: FileNameFunctionMetadata
) {
  const template = typeof rule === 'function' ? rule(staticPath, metadata) : rule
  const { dir, base } = path.parse(staticPath)
  const p = dir ? dir + '/' : ''
  return template.replace(/\[path\]/, p).replace(/\[base\]/, base)
}

export function slash(path: string) {
  const isExtendedLengthPath = /^\\\\\?\\/.test(path)
  if (isExtendedLengthPath) { return path }
  return path.replace(/\\/g, '/')
}

export async function readAll(entry: string) {
  const paths = await Promise.all((await fsp.readdir(entry)).map((dir) => path.join(entry, dir)))
  let pos = 0
  const result: string[] = []
  while (pos !== len(paths)) {
    const dir = paths[pos]
    const stat = await fsp.stat(dir)
    if (stat.isDirectory()) {
      const dirs = await fsp.readdir(dir)
      paths.push(...dirs.map((sub) => path.join(dir, sub)))
    }
    if (stat.isFile()) {
      result.push(dir)
    }
    pos++
  }
  return result
}

const encoder = new TextEncoder()

export function stringToBytes(b: string | Uint8Array) {
  return typeof b === 'string' ? encoder.encode(b) : b
}

export function noop() {}

const NS_PER_MS = BigInt(1e6)

// fs.utimes takes seconds as a double, and a double this far from 1970 moves in steps of about
// 240 nanoseconds. Nanoseconds do not fit in it, and microseconds do not survive it: a time
// given as .488241 is stored as .488240 about half the time on Linux (Node 24), and as .4882416
// on Windows, where the file time is computed in doubles once more.
// Milliseconds survive. The quarter microsecond keeps the double nearest to a millisecond,
// which is below it as often as above, from being cut to the microsecond before it.
// A Date cannot be used either: the ones in a stat result are rounded to the nearest
// millisecond, so a time in the last half millisecond of a second becomes the next second.
function toSeconds(ns: bigint) {
  return Number(ns / NS_PER_MS) / 1e3 + 25e-8
}

// Give a file the access and modification times of another, to the millisecond.
export function setFileTimes(file: string, times: Pick<BigIntStats, 'atimeNs' | 'mtimeNs'>) {
  return fsp.utimes(file, toSeconds(times.atimeNs), toSeconds(times.mtimeNs))
}

export function captureViteLogger() {
  const msgs: string[] = []

  const originalStdWrite = process.stdout.write.bind(process.stdout) as typeof process.stdout.write

  const cleanup = () => process.stdout.write = originalStdWrite

  // @ts-expect-error overloaded methods
  process.stdout.write = function(...args: Parameters<typeof process.stdout.write>) {
    const [output] = args
    const str = typeof output === 'string' ? output : output.toString()
    if (str.includes('built in')) {
      msgs.push(str)
      return false
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return originalStdWrite.apply(this, args)
  }

  return { cleanup, msgs }
}
