import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('all starter workspaces are private and uniquely named', () => {
  const names = new Set()
  for (const path of ['.', 'apps/web','apps/api','apps/worker','packages/database','packages/contracts']) {
    const pkg = JSON.parse(readFileSync(path + '/package.json','utf8'))
    assert.equal(pkg.private,true,path)
    assert.ok(pkg.name && !names.has(pkg.name),path)
    names.add(pkg.name)
  }
})
