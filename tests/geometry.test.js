import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { roundedBox } from '../src/scene/geometry.js'

// Sizes from the scene: a wall, the floor slab, a small part, a thin screen.
test('roundedBox has the same triangles as three.js RoundedBoxGeometry', () => {
  for (const [size, r, steps] of [[[7, 1.4, 0.2], 0.04, 2], [[23, 0.7, 15], 0.3, 4], [[0.12, 0.06, 1.8], 0.03, 2], [[0.9, 0.5, 0.02], 0.04, 2]]) {
    const ours = roundedBox(size, r)
    const theirs = new RoundedBoxGeometry(...size, steps, Math.min(r, Math.min(...size) / 2 - 0.0005))
    assert.equal(ours.index.count, theirs.attributes.position.count)
    for (const name of ['position', 'normal'])
      for (let i = 0; i < ours.index.count; i++)
        for (const axis of ['getX', 'getY', 'getZ']) {
          const a = ours.attributes[name][axis](ours.index.getX(i))
          const b = theirs.attributes[name][axis](i)
          assert.ok(Math.abs(a - b) < 1e-5, `${size} ${name} ${i}: ${a} is not ${b}`)
        }
  }
})
