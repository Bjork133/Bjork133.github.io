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
const COARSE_FRAME_MS = 1000 / 15
const TRANSITION_MS = 900
const TAU = Math.PI * 2
const TILT = 0.38
const RING_PERIMETER = Math.round((TAU * RING_RADIUS) / (EXTENT / (COLS / 2)))
const BAND = (EXTENT / (ROWS / 2)) * 0.5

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

// static geometry of every character cell: the spin is a pure yaw, so only
// the longitude changes per frame and the rest is computed once
type Cell = {
  ring: number
  inside: boolean
  x: number
  y: number
  z: number
  lon0: number
  latGrid: boolean
  cellLat: number
  order: number
}

function buildCells(): Cell[] {
  const cosTilt = Math.cos(TILT)
  const sinTilt = Math.sin(TILT)
  const cells: Cell[] = []
  for (let r = 0; r < ROWS; r++) {
    const y = ((r + 0.5 - ROWS / 2) / (ROWS / 2)) * EXTENT
    for (let c = 0; c < COLS; c++) {
      const x = ((c + 0.5 - COLS / 2) / (COLS / 2)) * EXTENT
      const d2 = x * x + y * y
      const dist = Math.sqrt(d2)
      const ring = Math.abs(dist - RING_RADIUS) < BAND ? Math.atan2(y, x) / TAU + 0.5 : -1
      if (d2 >= 1) {
        cells.push({ ring, inside: false, x: 0, y: 0, z: 0, lon0: 0, latGrid: false, cellLat: 0, order: 0 })
        continue
      }
      const z = Math.sqrt(1 - d2)
      const ty = y * cosTilt - z * sinTilt
      const tz = y * sinTilt + z * cosTilt
      const lat = Math.asin(Math.max(-1, Math.min(1, ty)))
      cells.push({
        ring,
        inside: true,
        x,
        y,
        z,
        lon0: Math.atan2(x, tz),
        latGrid: Math.abs(Math.sin(lat * 6)) < 0.1,
        cellLat: Math.floor(((lat + Math.PI / 2) / Math.PI) * 24),
        order: hash(c, r, 7),
      })
    }
  }
  return cells
}

const CELLS = buildCells()

export function AsciiOrb({ mode }: { mode: OrbMode }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const orbRef = useRef<HTMLPreElement>(null)
  const ringRef = useRef<HTMLPreElement>(null)
  const state = useRef({
    mode,
    prev: mode,
    changedAt: 0,
    lx: -0.45,
    ly: -0.5,
    ripple: null as { x: number; y: number; at: number } | null,
  })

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

    // touch screens do not hover: ignore finger drags and let the light wander
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const st = state.current
      st.lx = clampUnit((e.clientX - centerX) / radius)
      st.ly = clampUnit((e.clientY - centerY) / radius)
    }
    if (!coarse) window.addEventListener('pointermove', onPointer, { passive: true })

    let targetX = (Math.random() * 2 - 1) * 0.7
    let targetY = (Math.random() * 2 - 1) * 0.7
    let nextTarget = 0
    let prevDraw = 0
    let ringSpin = 0

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const frameMs = coarse ? COARSE_FRAME_MS : FRAME_MS

    // tapping the orb sends a bright ring out from the click point
    const onClick = (e: MouseEvent) => {
      if (reduced) return
      const r = box.getBoundingClientRect()
      const rad = Math.max(r.width, r.height) / 2 || 1
      state.current.ripple = {
        x: clampUnit((e.clientX - (r.left + r.width / 2)) / rad) * EXTENT,
        y: clampUnit((e.clientY - (r.top + r.height / 2)) / rad) * EXTENT,
        at: performance.now(),
      }
    }
    box.addEventListener('click', onClick)

    let raf = 0
    let last = 0

    const draw = (now: number) => {
      const st = state.current
      const t = reduced ? 4 : now / 1000
      const dt = prevDraw ? Math.min(0.1, (now - prevDraw) / 1000) : 0

      if (coarse && !reduced) {
        if (now >= nextTarget) {
          targetX = (Math.random() * 2 - 1) * 0.7
          targetY = (Math.random() * 2 - 1) * 0.7
          nextTarget = now + 1500 + Math.random() * 1500
        }
        const k = 1 - Math.exp(-dt * 1.1)
        st.lx += (targetX - st.lx) * k
        st.ly += (targetY - st.ly) * k
      }
      prevDraw = now

      const spin = t * 0.35
      const spinMod = ((spin % TAU) + TAU) % TAU
      const epoch = Math.floor(t * 3)
      const progress = Math.min(1, (now - st.changedAt) / TRANSITION_MS)
      // section change: a scan line sweeps the sphere and the ring spins up
      const sinceChange = st.changedAt ? (now - st.changedAt) / TRANSITION_MS : 2
      const kick = sinceChange >= 0 && sinceChange < 1 ? 1 - sinceChange : 0
      const scanY = kick > 0 ? 1.2 - (1 - kick) * 2.4 : 99
      ringSpin += dt * (0.02 + kick * 0.4)
      const rip = st.ripple
      let ripR = -1
      if (rip) {
        const elapsed = (now - rip.at) / 500
        if (elapsed >= 1) st.ripple = null
        else ripR = elapsed * 1.5
      }

      let lx = st.lx * 0.8
      let ly = st.ly * 0.8
      let lz = 0.75
      const ll = Math.hypot(lx, ly, lz)
      lx /= ll
      ly /= ll
      lz /= ll

      let orbOut = ''
      let ringOut = ''
      let i = 0
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = CELLS[i++]
          if (cell.ring >= 0) {
            let a = (cell.ring - ringSpin) % 1
            if (a < 0) a += 1
            ringOut += RING_TEXT[Math.floor(a * RING_PERIMETER) % RING_TEXT.length]
          } else {
            ringOut += ' '
          }

          if (!cell.inside) {
            orbOut += ' '
            continue
          }

          let lon = cell.lon0 - spinMod
          if (lon < -Math.PI) lon += TAU
          else if (lon > Math.PI) lon -= TAU

          const lambert = Math.max(0, cell.x * lx + cell.y * ly + cell.z * lz)
          let b = 0.12 + lambert * 0.88
          if (cell.latGrid || Math.abs(Math.sin(lon * 6)) < 0.1) b = Math.min(1, b * 1.35 + 0.08)
          if (kick > 0) {
            b = Math.min(1, b + kick * 0.25)
            if (Math.abs(cell.y - scanY) < 0.09) b = 1
          }
          if (rip && ripR >= 0 && Math.abs(Math.hypot(cell.x - rip.x, cell.y - rip.y) - ripR) < 0.1) b = 1

          const cellLon = Math.floor(((lon + Math.PI) / TAU) * 48)
          const h = hash(cellLon, cell.cellLat, epoch)
          orbOut += glyph(cell.order < progress ? st.mode : st.prev, b, h)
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
      if (now - last < frameMs) return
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
      box.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <div
      ref={boxRef}
      className="relative flex h-full w-full cursor-pointer items-center justify-center"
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
