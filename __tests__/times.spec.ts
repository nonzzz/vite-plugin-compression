import fs from 'fs'
import path from 'path'
import type { Plugin } from 'vite'
import { afterAll, describe, expect, it } from 'vitest'
import { compression } from '../src'
import { readAll, setFileTimes } from '../src/shared'
import { createDisk, mockBuild } from './shared/kit.mjs'
import type { Vite6Plugin } from './shared/kit.mjs'

const NS_PER_MS = BigInt(1e6)

// A time no build gives a file, in the last half millisecond of its second:
// carried as the Date of a stat result it would end up in the next second.
const AGED_SECOND = Date.UTC(2001, 1, 3, 4, 5, 6) / 1000
const AGED = AGED_SECOND + 0.9996
const AGED_MS = BigInt(AGED_SECOND) * BigInt(1e3) + BigInt(999)

const COMPRESSED = /\.(gz|br)$/

function mtimeNs(file: string) {
  return fs.statSync(file, { bigint: true }).mtimeNs
}

function expectSameMillisecond(file: string, source: string) {
  expect(mtimeNs(file) / NS_PER_MS, `${path.basename(file)} is in the millisecond of its source`).toBe(mtimeNs(source) / NS_PER_MS)
}

// Gives every file the bundler wrote the aged time. It runs before the compression
// plugin, which is enforce: 'post', and it is synchronous, so the plugin finds the
// sources already aged.
function ageSources(): Plugin {
  const age = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        age(file)
      } else if (!COMPRESSED.test(file)) {
        fs.utimesSync(file, AGED, AGED)
      }
    }
  }
  return {
    name: 'age-sources',
    writeBundle(outputOptions) {
      if (outputOptions.dir) { age(outputOptions.dir) }
    }
  }
}

async function expectAgedPairs(output: string, count: number) {
  const compressed = (await readAll(output)).filter((file) => COMPRESSED.test(file))
  expect(compressed.length).toBe(count)
  for (const file of compressed) {
    const source = file.replace(COMPRESSED, '')
    expect(mtimeNs(source) / NS_PER_MS).toBe(AGED_MS)
    expectSameMillisecond(file, source)
  }
}

describe('file times', () => {
  const { root, destroy } = createDisk('file-times')
  afterAll(destroy)

  it('a file takes the millisecond of another', async () => {
    const source = path.join(root, 'source.txt')
    const target = path.join(root, 'target.txt')
    fs.writeFileSync(source, 'source')
    fs.writeFileSync(target, 'target')
    // Several, because the double nearest to a millisecond is below it for some and above it for others.
    for (const fraction of [0.0006, 0.0346, 0.1236, 0.4126, 0.4726, 0.8046, 0.9996]) {
      fs.utimesSync(source, AGED_SECOND + fraction, AGED_SECOND + fraction)
      await setFileTimes(target, fs.statSync(source, { bigint: true }))
      expectSameMillisecond(target, source)
    }
  })

  it('bundled files', async () => {
    const { output } = await mockBuild('normal', root, {
      plugins: [ageSources(), compression({ skipIfLargerOrEqual: false })]
    })
    await expectAgedPairs(output, 6)
  })

  it('bundled files with rollup', async () => {
    const { output } = await mockBuild('normal', root, {
      plugins: [ageSources() as unknown as Vite6Plugin, compression({ skipIfLargerOrEqual: false }) as unknown as Vite6Plugin]
    }, true)
    await expectAgedPairs(output, 6)
  })

  it('public files', async () => {
    const { output } = await mockBuild('public-assets-nest', root, {
      plugins: [ageSources(), compression({ skipIfLargerOrEqual: false, algorithms: ['gzip'], exclude: /\.(html)$/ })]
    })
    await expectAgedPairs(output, 6)
  })

  it('a public file that is deleted after compression', async () => {
    const { output } = await mockBuild('public-assets', root, {
      plugins: [
        ageSources(),
        compression({ skipIfLargerOrEqual: false, algorithms: ['gzip'], include: /\.(yaml)$/, deleteOriginalAssets: true })
      ]
    })
    const compressed = (await readAll(output)).filter((file) => COMPRESSED.test(file))
    expect(compressed.length).toBe(1)
    expect(fs.existsSync(compressed[0].replace(COMPRESSED, ''))).toBe(false)
    expect(mtimeNs(compressed[0]) / NS_PER_MS).toBe(AGED_MS)
  })
})
