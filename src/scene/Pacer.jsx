import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

const SETTLE = 3000 // ms of full-rate frames after something changes
const INTRO = 5000 // ms for the lights to come on after loading
const IDLE = 250 // ms between frames at rest: enough for the server lights to blink
const CARD = 25 // ms between frames while a card is read: every second screen frame
const REST = 30_000 // ms without the visitor before everything stops

// Decides when the scene is drawn (the Canvas uses frameloop="demand"). It runs
// at full rate while something moves, at half rate while a card is read, slows
// down when only the server lights blink, and stops when nothing on screen changes or nobody has moved for a while.
// Shadows are redrawn only while something that casts one moves: every frame
// while a card opens, and every second for the small moves of a mascot after that.
export function Pacer({ hovered, selected, about, still }) {
  const { gl, clock, invalidate } = useThree()
  const awake = useRef(0)
  const shadows = useRef(0)
  const frame = useRef(0)
  const timer = useRef()

  const wake = useCallback(
    (ms) => {
      const now = performance.now()
      // forget the time spent resting, so animations don't jump ahead
      if (now > awake.current) clock.getDelta()
      awake.current = Math.max(awake.current, now + ms)
      clearTimeout(timer.current)
      invalidate()
    },
    [clock, invalidate]
  )

  useLayoutEffect(() => {
    gl.shadowMap.autoUpdate = false
    shadows.current = performance.now() + INTRO
    wake(INTRO)
    return () => clearTimeout(timer.current)
  }, [gl, wake])

  useLayoutEffect(() => {
    shadows.current = Math.max(shadows.current, performance.now() + SETTLE)
    wake(SETTLE)
  }, [selected, about, wake])

  useLayoutEffect(() => wake(SETTLE), [hovered, wake])

  // the camera drifts with the pointer
  useEffect(() => {
    if (still) return
    const onMove = () => wake(SETTLE)
    const kinds = ['pointermove', 'pointerdown', 'keydown']
    kinds.forEach((k) => window.addEventListener(k, onMove, { passive: true }))
    return () => kinds.forEach((k) => window.removeEventListener(k, onMove))
  }, [still, wake])

  useFrame(() => {
    const now = performance.now()
    frame.current++
    if (still || now < shadows.current || (selected && frame.current % 2 === 0)) gl.shadowMap.needsUpdate = true
    if (still) return
    clearTimeout(timer.current)
    if (now < awake.current) invalidate()
    else if (!about && now < awake.current + REST) timer.current = setTimeout(invalidate, selected ? CARD : IDLE)
  })

  return null
}
