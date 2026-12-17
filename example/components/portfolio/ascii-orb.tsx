'use client'

import { useEffect, useRef } from 'react'
import type { OrbMode } from './data'

const ROWS = 46
const COLS = ROWS * 2
const EXTENT = 1.28
const RING_RADIUS = 1.13
const RING_TEXT =
  ' BJORK133 · AES-256-CTR · HMAC-SHA256 · PBKDF2 · CHACHA20-POLY1305 · CONWAY-AES · VERNAM ·'
const HEX = '0123456789abcdef'
const RAMP = ' .,:;-=+*#%@'
const SPINES = ' .:|!lI[]#'
const FRAME_MS = 1000 / 30
const TRANSITION_MS = 900

function hash(a: number, b: number, c: number) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967295
}

function glyph(mode: OrbMode, b: number, h: number) {
  switch (mode) {
    case 'raft':
      if (b < 0.18) return ' '
      if (b < 0.32) return '.'
      return h < b ? '1' : '0'
    case 'encui':
      if (b < 0.18) return ' '
      if (b < 0.3) return ':'
      return HEX[Math.floor(h * 16)]
    case 'libcore':
      return SPINES[Math.min(SPINES.length - 1, Math.floor(b * SPINES.length))]
    default:
      return RAMP[Math.min(RAMP.length - 1, Math.floor(b * RAMP.length))]
  }
}

export function AsciiOrb({ mode }: { mode: OrbMode }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const orbRef = useRef<HTMLPreElement>(null)
  const ringRef = useRef<HTMLPreElement>(null)
  const state = useRef({ mode, prev: mode, changedAt: 0, lx: -0.45, ly: -0.5 })

  useEffect(() => {
    const s = state.current
    if (s.mode !== mode) {
      s.prev = s.mode
      s.mode = mode
      s.changedAt = performance.now()
    }
  }, [mode])

  useEffect(() => {
    const box = boxRef.current
    const orb = orbRef.current
    const ring = ringRef.current
    if (!box || !orb || !ring) return

    // the light rig hangs on the orb itself, so the highlight tracks the cursor
    // relative to the sphere's centre rather than to the middle of the viewport
    let centerX = 0
    let centerY = 0
    let radius = 1

    function measureOrb() {
      const r = box!.getBoundingClientRect()
      centerX = r.left + r.width / 2
      centerY = r.top + r.height / 2
      radius = Math.max(r.width, r.height) / 2 || 1
    }

    const resize = () => {
      const { width, height } = box.getBoundingClientRect()
      const size = Math.min(width / (COLS * 0.6), height / (ROWS * 1.2)) * 0.96
      box.style.setProperty('--orb-fs', `${size}px`)
      measureOrb()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    resize()

    const clampUnit = (v: number) => Math.max(-1, Math.min(1, v))

    const onPointer = (e: PointerEvent) => {
      const s = state.current
      s.lx = clampUnit((e.clientX - centerX) / radius)
      s.ly = clampUnit((e.clientY - centerY) / radius)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ringPerimeter = Math.round((2 * Math.PI * RING_RADIUS) / (EXTENT / (COLS / 2)))
    const band = (EXTENT / (ROWS / 2)) * 0.5
    const cosTilt = Math.cos(0.38)
    const sinTilt = Math.sin(0.38)

    let raf = 0
    let last = 0

    const draw = (now: number) => {
      const s = state.current
      const t = reduced ? 4 : now / 1000
      const spin = t * 0.35
      const cosS = Math.cos(spin)
      const sinS = Math.sin(spin)
      const epoch = Math.floor(t * 3)
      const progress = Math.min(1, (now - s.changedAt) / TRANSITION_MS)

      let lx = s.lx * 0.8
      let ly = s.ly * 0.8
      let lz = 0.75
      const ll = Math.hypot(lx, ly, lz)
      lx /= ll
      ly /= ll
      lz /= ll

      let orbOut = ''
      let ringOut = ''
      for (let r = 0; r < ROWS; r++) {
        const y = ((r + 0.5 - ROWS / 2) / (ROWS / 2)) * EXTENT
        for (let c = 0; c < COLS; c++) {
          const x = ((c + 0.5 - COLS / 2) / (COLS / 2)) * EXTENT
          const d2 = x * x + y * y
          const dist = Math.sqrt(d2)

          if (Math.abs(dist - RING_RADIUS) < band) {
            const angle = Math.atan2(y, x) / (2 * Math.PI) + 0.5 - t * 0.02
            const idx = Math.floor((((angle % 1) + 1) % 1) * ringPerimeter)
            ringOut += RING_TEXT[idx % RING_TEXT.length]
          } else {
            ringOut += ' '
          }

          if (d2 >= 1) {
            orbOut += ' '
            continue
          }

          const z = Math.sqrt(1 - d2)
          const ty = y * cosTilt - z * sinTilt
          const tz = y * sinTilt + z * cosTilt
          const ox = x * cosS - tz * sinS
          const oz = x * sinS + tz * cosS
          const lon = Math.atan2(ox, oz)
          const lat = Math.asin(Math.max(-1, Math.min(1, ty)))

          const lambert = Math.max(0, x * lx + y * ly + z * lz)
          let b = 0.12 + lambert * 0.88
          const onGrid = Math.abs(Math.sin(lon * 6)) < 0.1 || Math.abs(Math.sin(lat * 6)) < 0.1
          if (onGrid) b = Math.min(1, b * 1.35 + 0.08)

          const cellLon = Math.floor(((lon + Math.PI) / (2 * Math.PI)) * 48)
          const cellLat = Math.floor(((lat + Math.PI / 2) / Math.PI) * 24)
          const h = hash(cellLon, cellLat, epoch)
          const useNew = hash(c, r, 7) < progress
          orbOut += glyph(useNew ? s.mode : s.prev, b, h)
        }
        orbOut += '\n'
        ringOut += '\n'
      }
      orb.textContent = orbOut
      ring.textContent = ringOut
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (document.hidden) return
      if (now - last < FRAME_MS) return
      last = now
      draw(now)
    }

    if (reduced) {
      draw(performance.now())
    } else {
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <div
      ref={boxRef}
      className="relative flex h-full w-full items-center justify-center"
      aria-hidden="true"
    >
      <pre
        ref={ringRef}
        className="absolute m-0 select-none font-mono leading-[1.2] text-muted-foreground"
        style={{ fontSize: 'var(--orb-fs, 8px)' }}
      />
      <pre
        ref={orbRef}
        className="m-0 select-none font-mono leading-[1.2] text-primary"
        style={{ fontSize: 'var(--orb-fs, 8px)' }}
      />
    </div>
  )
}
