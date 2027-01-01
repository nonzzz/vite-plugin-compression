import { execFileSync } from 'child_process'
import fs from 'fs'
import { create, destroy as _destory } from 'memdisk'
import os from 'os'
import path from 'path'
import url from 'url'
import { build } from 'vite'
import type { InlineConfig } from 'vite'
import { build as vite6Build } from 'vite6'
import type { InlineConfig as Vite6InlineConfig, Plugin as _Vite6Plugin } from 'vite6'

export const __filename = url.fileURLToPath(import.meta.url)

export const __dirname = path.dirname(__filename)

export function getId() {
  return Math.random().toString(36).substring(7)
}

export function sleep(delay: number) {
  return new Promise((resolve) => setTimeout(resolve, delay))
}

const namespace = 'compression-suite-'

// On Linux memdisk unmounts its disk and leaves the mount point, an empty directory that
// belongs to root. On the next run it takes that directory for a disk, and nothing can be
// written to it. A mount point with nothing mounted on it is on the device of its parent.
function isLeftoverMountPoint(dir: string) {
  return process.platform === 'linux' && fs.statSync(dir).dev === fs.statSync(path.dirname(dir)).dev
}

function removeMountPoint(dir: string) {
  try {
    fs.rmdirSync(dir)
  } catch {
    execFileSync('sudo', ['rmdir', dir], { stdio: 'ignore' })
  }
}

export function createDisk(p: string) {
  const name = namespace + p
  const size = 64 * 1024 * 1024
  let memoryDisk = true
  let dir: string
  try {
    dir = create.sync(name, size, { quiet: false })
    if (isLeftoverMountPoint(dir)) {
      removeMountPoint(dir)
      dir = create.sync(name, size, { quiet: false })
    }
  } catch {
    memoryDisk = false
    dir = fs.mkdtempSync(path.join(os.tmpdir(), `${namespace}${p}-`))
  }
  const root = dir

  fs.mkdirSync(root, { recursive: true })

  const destroy = () => {
    if (memoryDisk) {
      _destory.sync(dir, { quiet: false })
      if (isLeftoverMountPoint(dir)) { removeMountPoint(dir) }
    } else {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }

  return { destroy, root, dir }
}

export async function mockBuild(
  fixture: string,
  dest: string,
  options: InlineConfig,
  compact?: false
): Promise<{ output: string, bundle: Awaited<ReturnType<typeof build>> }>
export async function mockBuild(
  fixture: string,
  dest: string,
  options: Vite6InlineConfig,
  compact: true
): Promise<{ output: string, bundle: Awaited<ReturnType<typeof vite6Build>> }>
export async function mockBuild(
  fixture: string,
  dest: string,
  options: InlineConfig | Vite6InlineConfig = {},
  compact?: boolean
) {
  const id = getId()
  const output = path.join(dest, id)

  const fn = compact ? vite6Build : build
  const bundle = await fn({
    root: getFixturePath(fixture),
    configFile: false,
    logLevel: 'silent',
    ...options,
    // @ts-expect-error ignore
    build: {
      ...(options?.build || {}),
      outDir: output
    }
  })
  return { output, bundle }
}

export function typedForIn<T extends NonNullable<object>>(obj: T, callback: (key: keyof T, value: T[keyof T]) => void) {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      callback(key satisfies keyof T, obj[key satisfies keyof T])
    }
  }
}

export function getFixturePath(fixture: string) {
  return path.resolve(__dirname, '..', 'fixtures', fixture)
}

export type Vite6Plugin = _Vite6Plugin
