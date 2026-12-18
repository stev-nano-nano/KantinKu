import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { basename, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'))
const pkg = read('package.json')
const lock = read('package-lock.json')
const manifest = read('dist/.vite/manifest.json')
const assets = new Set()
for (const entry of Object.values(manifest)) {
  for (const file of [entry.file, ...(entry.css || []), ...(entry.assets || [])]) {
    if (!/^assets\/[\w.-]+$/.test(file)) throw new Error('Path aset build tidak valid: ' + file)
    assets.add('dist/' + file)
  }
}
if (!manifest['index.html']?.isEntry) throw new Error('Build React belum lengkap.')
const files = [
  'dist/index.html', 'dist/kantinku-logo.png', ...assets,
  ...['start', 'config', 'app', 'auth', 'security', 'database', 'demo-catalog', 'maintenance', 'catalog', 'read-model', 'orders'].map(name => 'server/' + name + '.mjs'),
  'server/migrations/001-initial.sql'
]
const runtime = {
  name: pkg.name, version: pkg.version, private: true, type: 'module', kantinkuHosting: true,
  engines: pkg.engines, dependencies: pkg.dependencies,
  scripts: {start: 'node --max-old-space-size=96 server/start.mjs'}
}
// The production dependency tree is platform independent and uses the same pinned versions.
const packages = Object.fromEntries(Object.entries(lock.packages).filter(([name, data]) => name && !data.dev))
const {name, version, dependencies, engines} = runtime
const runtimeLock = {...lock, packages: {'': {name, version, dependencies, engines}, ...packages}}
const dir = mkdtempSync(join(tmpdir(), 'kantinku-release-'))
const archive = basename('kantinku-' + version + '-' + new Date().toISOString().replace(/[:.]/g, '-') + '.tar.gz')
const target = join(root, 'release', archive)
try {
  writeFileSync(join(dir,'package.json'), JSON.stringify(runtime, null, 2) + '\n')
  writeFileSync(join(dir,'package-lock.json'), JSON.stringify(runtimeLock, null, 2) + '\n')
  const packed = join(dir,archive)
  const result = spawnSync('tar', ['-czf', packed, '-C', root, ...files, '-C', dir, 'package.json','package-lock.json'], {stdio:'inherit', windowsHide:true})
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('Gagal membuat arsip rilis.')
  mkdirSync(join(root,'release'), {recursive:true})
  copyFileSync(packed,target,constants.COPYFILE_EXCL)
  console.log('Paket hosting · ' + target + ' · ' + statSync(target).size + ' byte')
} finally {
  for (const name of [archive,'package.json','package-lock.json']) {
    if (existsSync(join(dir,name))) unlinkSync(join(dir,name))
  }
  rmdirSync(dir)
}
