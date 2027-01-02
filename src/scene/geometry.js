import { BoxGeometry, BufferAttribute, BufferGeometry } from 'three'

// Rounded boxes give every wall and piece of furniture soft, bevelled edges
// instead of sharp low-poly corners. Geometries are cached by size, so the
// many identical chairs, desks and walls share one copy each.
const cache = new Map()
const patterns = new Map()

// Every box with the same number of bevel steps has the same corners, triangles
// and normals; only the size differs. So that part is worked out once. It gives
// the same shape as three's RoundedBoxGeometry (see tests/geometry.test.js),
// which does all of it again for each box and took a third of the loading work
// on a slow phone.
function pattern(steps) {
  if (patterns.has(steps)) return patterns.get(steps)
  const segments = steps * 2 + 1 // odd: the middle strip becomes the flat side
  const grid = new BoxGeometry(1, 1, 1, segments, segments, segments)
  const at = grid.attributes.position
  const seen = new Map()
  const signs = [] // which corner of the box a point belongs to
  const normals = []
  const index = Array.from(grid.index.array, (i) => {
    const point = [at.getX(i), at.getY(i), at.getZ(i)]
    const key = point.map((v) => Math.round(v * segments * 2)).join()
    if (!seen.has(key)) {
      seen.set(key, seen.size)
      const side = point.map(Math.sign)
      const out = point.map((v, axis) => v - (side[axis] * 0.5) / segments)
      const length = Math.hypot(...out)
      signs.push(...side)
      normals.push(...out.map((v) => v / length))
    }
    return seen.get(key)
  })
  const made = {
    signs,
    normals,
    normal: new BufferAttribute(new Float32Array(normals), 3),
    index: new BufferAttribute(new Uint16Array(index), 1),
  }
  patterns.set(steps, made)
  return made
}

export function roundedBox(size, radius) {
  const thin = Math.min(...size)
  // The radius can't be more than half the thinnest side.
  const r = Math.max(Math.min(radius ?? 0.04, thin / 2 - 0.0005), 0.0001)
  const key = `${size.join('|')}|${r.toFixed(4)}`
  let geo = cache.get(key)
  if (!geo) {
    // Small bevels are about a pixel wide on screen, so two steps are plenty.
    const { signs, normals, normal, index } = pattern(r > 0.05 ? 4 : 2)
    const positions = new Float32Array(signs.length)
    for (let i = 0; i < signs.length; i++) positions[i] = signs[i] * (size[i % 3] / 2 - r) + normals[i] * r
    geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(positions, 3))
    geo.setAttribute('normal', normal)
    geo.setIndex(index)
    cache.set(key, geo)
  }
  return geo
}
