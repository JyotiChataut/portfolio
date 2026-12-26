'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const COLS = 14
const ROWS = 9
const GRID_WIDTH = 15.6
const GRID_HEIGHT = 8.8
const PULSE_COUNT = 26

const BG_COLOR = 0x001e2b
const THREAD_COLOR = 0x134e4a
const NODE_COLOR = 0x00ed64

const NODE_COUNT = COLS * ROWS
const HORIZONTAL_SEGMENTS = ROWS * (COLS - 1)
const VERTICAL_SEGMENTS = COLS * (ROWS - 1)
const TOTAL_SEGMENTS = HORIZONTAL_SEGMENTS + VERTICAL_SEGMENTS

function createPulseTexture(): THREE.CanvasTexture | null {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(0, 237, 100, 1)')
  gradient.addColorStop(0.28, 'rgba(0, 237, 100, 0.72)')
  gradient.addColorStop(0.65, 'rgba(0, 237, 100, 0.16)')
  gradient.addColorStop(1, 'rgba(0, 237, 100, 0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function sampleWaveZ(x: number, y: number, time: number, amplitude: number): number {
  const primary = Math.sin(x * 0.55 + time * 0.85) * 0.52
  const cross = Math.cos(y * 0.72 - time * 0.65) * 0.4
  const weave = Math.sin((x + y) * 0.9 + time * 1.1) * 0.16
  return (primary + cross + weave) * amplitude
}

export default function WovenInferenceLoom() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const heroSection = container.closest('#hero') as HTMLElement | null
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const prefersReducedMotion = reducedMotionQuery.matches

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(BG_COLOR, 0.045)

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 60)
    camera.position.set(0, 0, 12.2)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setClearColor(BG_COLOR, 1)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(width, height)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const loomGroup = new THREE.Group()
    loomGroup.rotation.x = -0.22
    scene.add(loomGroup)

    const baseX = new Float32Array(NODE_COUNT)
    const baseY = new Float32Array(NODE_COUNT)
    const nodeZ = new Float32Array(NODE_COUNT)

    const halfW = GRID_WIDTH / 2
    const halfH = GRID_HEIGHT / 2
    const stepX = GRID_WIDTH / (COLS - 1)
    const stepY = GRID_HEIGHT / (ROWS - 1)

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c
        baseX[idx] = -halfW + c * stepX
        baseY[idx] = -halfH + r * stepY
      }
    }

    // Draw call 1: 14x9 warp-and-weft LineSegments
    const linePositions = new Float32Array(TOTAL_SEGMENTS * 2 * 3)
    const lineGeometry = new THREE.BufferGeometry()
    const linePositionAttr = new THREE.BufferAttribute(linePositions, 3)
    lineGeometry.setAttribute('position', linePositionAttr)
    const lineMaterial = new THREE.LineBasicMaterial({
      color: THREAD_COLOR,
      transparent: true,
      opacity: 0.9,
    })
    const lineSegments = new THREE.LineSegments(lineGeometry, lineMaterial)
    loomGroup.add(lineSegments)

    // Draw call 2: InstancedMesh intersection nodes
    const nodeGeometry = new THREE.SphereGeometry(0.055, 8, 8)
    const nodeMaterial = new THREE.MeshBasicMaterial({
      color: NODE_COLOR,
      transparent: true,
      opacity: 0.85,
    })
    const nodeInstances = new THREE.InstancedMesh(nodeGeometry, nodeMaterial, NODE_COUNT)
    loomGroup.add(nodeInstances)

    // Draw call 3: Signal pulses along warp and weft lines
    const pulsePositions = new Float32Array(PULSE_COUNT * 3)
    const pulseAxis = new Uint8Array(PULSE_COUNT) // 0 = horizontal, 1 = vertical
    const pulseLineIndex = new Uint8Array(PULSE_COUNT)
    const pulseProgress = new Float32Array(PULSE_COUNT)
    const pulseSpeed = new Float32Array(PULSE_COUNT)
    const pulseDirection = new Int8Array(PULSE_COUNT)

    for (let i = 0; i < PULSE_COUNT; i++) {
      const isHorizontal = i % 2 === 0
      pulseAxis[i] = isHorizontal ? 0 : 1
      pulseLineIndex[i] = isHorizontal ? (i * 3) % ROWS : (i * 5) % COLS
      pulseProgress[i] = ((i * 0.37) % 1)
      pulseSpeed[i] = 0.08 + ((i * 17) % 10) * 0.011
      pulseDirection[i] = i % 3 === 0 ? -1 : 1
    }

    const pulseGeometry = new THREE.BufferGeometry()
    const pulsePositionAttr = new THREE.BufferAttribute(pulsePositions, 3)
    pulseGeometry.setAttribute('position', pulsePositionAttr)

    const pulseTexture = createPulseTexture()
    const pulseMaterial = new THREE.PointsMaterial({
      color: NODE_COLOR,
      size: 0.55,
      map: pulseTexture ?? undefined,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
    const pulsePoints = new THREE.Points(pulseGeometry, pulseMaterial)
    loomGroup.add(pulsePoints)

    // Pre-allocated scratch object for zero per-frame allocations
    const dummy = new THREE.Object3D()

    let targetPointerX = 0
    let targetPointerY = 0
    let currentPointerX = 0
    let currentPointerY = 0

    let targetTension = 0
    let currentTension = 0

    let isVisible = true
    let isTabVisible = document.visibilityState === 'visible'
    let rafId: number | null = null
    let lastTimestamp = performance.now()
    let elapsedTime = 0

    const updateScrollTension = () => {
      const heroHeight = heroSection?.offsetHeight || window.innerHeight || 1
      const progress = window.scrollY / heroHeight
      targetTension = progress < 0 ? 0 : progress > 1 ? 1 : progress
    }

    const updateGeometry = (time: number, dt: number) => {
      const amplitude = 1 - currentTension

      for (let i = 0; i < NODE_COUNT; i++) {
        const x = baseX[i]
        const y = baseY[i]
        const z = sampleWaveZ(x, y, time, amplitude)
        nodeZ[i] = z

        const scale = 0.85 + amplitude * 0.25 + (z + 1.0) * 0.08 * amplitude
        dummy.position.set(x, y, z)
        dummy.scale.setScalar(scale)
        dummy.updateMatrix()
        nodeInstances.setMatrixAt(i, dummy.matrix)
      }
      nodeInstances.instanceMatrix.needsUpdate = true

      let offset = 0
      // Horizontal (weft) segments
      for (let r = 0; r < ROWS; r++) {
        const rowStart = r * COLS
        for (let c = 0; c < COLS - 1; c++) {
          const a = rowStart + c
          const b = a + 1
          linePositions[offset++] = baseX[a]
          linePositions[offset++] = baseY[a]
          linePositions[offset++] = nodeZ[a]
          linePositions[offset++] = baseX[b]
          linePositions[offset++] = baseY[b]
          linePositions[offset++] = nodeZ[b]
        }
      }
      // Vertical (warp) segments
      for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 1; r++) {
          const a = r * COLS + c
          const b = a + COLS
          linePositions[offset++] = baseX[a]
          linePositions[offset++] = baseY[a]
          linePositions[offset++] = nodeZ[a]
          linePositions[offset++] = baseX[b]
          linePositions[offset++] = baseY[b]
          linePositions[offset++] = nodeZ[b]
        }
      }
      linePositionAttr.needsUpdate = true

      // Signal pulses riding along grid threads
      for (let i = 0; i < PULSE_COUNT; i++) {
        let t = pulseProgress[i] + pulseSpeed[i] * pulseDirection[i] * dt
        if (t > 1) t -= 1
        else if (t < 0) t += 1
        pulseProgress[i] = t

        let px: number
        let py: number
        if (pulseAxis[i] === 0) {
          const row = pulseLineIndex[i]
          px = -halfW + t * GRID_WIDTH
          py = -halfH + row * stepY
        } else {
          const col = pulseLineIndex[i]
          px = -halfW + col * stepX
          py = -halfH + t * GRID_HEIGHT
        }
        const pz = sampleWaveZ(px, py, time, amplitude) + 0.04

        const pOffset = i * 3
        pulsePositions[pOffset] = px
        pulsePositions[pOffset + 1] = py
        pulsePositions[pOffset + 2] = pz
      }
      pulsePositionAttr.needsUpdate = true
    }

    const renderFrame = (time: number, dt: number) => {
      currentPointerX += (targetPointerX - currentPointerX) * 0.06
      currentPointerY += (targetPointerY - currentPointerY) * 0.06
      currentTension += (targetTension - currentTension) * 0.08

      loomGroup.rotation.y = currentPointerX * 0.14
      loomGroup.rotation.x = -0.22 * (1 - currentTension * 0.55) + currentPointerY * 0.08
      loomGroup.position.x = currentPointerX * 0.35
      loomGroup.position.y = -currentPointerY * 0.2

      updateGeometry(time, dt)
      renderer.render(scene, camera)
    }

    const tick = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = null
        return
      }
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05)
      lastTimestamp = now
      elapsedTime += dt
      renderFrame(elapsedTime, dt)
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (prefersReducedMotion || rafId !== null || !isVisible || !isTabVisible) return
      lastTimestamp = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      targetPointerX = (e.clientX / (window.innerWidth || 1)) * 2 - 1
      targetPointerY = (e.clientY / (window.innerHeight || 1)) * 2 - 1
    }

    const handleScroll = () => {
      updateScrollTension()
      if (prefersReducedMotion) {
        currentTension = targetTension
        renderFrame(0, 0)
      }
    }

    const handleResize = () => {
      const nextWidth = container.clientWidth || window.innerWidth
      const nextHeight = container.clientHeight || window.innerHeight
      camera.aspect = nextWidth / nextHeight
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setSize(nextWidth, nextHeight)
      if (prefersReducedMotion) {
        renderFrame(0, 0)
      }
    }

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible'
      if (isTabVisible) {
        startLoop()
      } else {
        stopLoop()
      }
    }

    updateScrollTension()
    currentTension = targetTension

    if (prefersReducedMotion) {
      // Render one static frame; never start animation loop
      renderFrame(0, 0)
    } else {
      renderFrame(0, 0)
      startLoop()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        isVisible = entry ? entry.isIntersecting : true
        if (isVisible) {
          startLoop()
        } else {
          stopLoop()
        }
      },
      { threshold: 0.01 },
    )
    observer.observe(heroSection ?? container)

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stopLoop()
      observer.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      lineGeometry.dispose()
      lineMaterial.dispose()
      nodeGeometry.dispose()
      nodeMaterial.dispose()
      pulseGeometry.dispose()
      pulseMaterial.dispose()
      pulseTexture?.dispose()
      renderer.dispose()

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    />
  )
}
