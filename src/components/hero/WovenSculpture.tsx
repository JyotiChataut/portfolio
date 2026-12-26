'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;

    float wave = sin(uv.x * 18.8495559 + uTime * 0.9 + uPointer.x * 0.6) * 0.032
               + cos(uv.x * 12.5663706 - uTime * 0.65 + uPointer.y * 0.6) * 0.022;
    vec3 displaced = position + normal * wave;

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhaseOffset;
  uniform vec3 uColorCoreDeep;
  uniform vec3 uColorCoreMid;
  uniform vec3 uColorEmerald;
  uniform vec3 uColorMint;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    float ndotv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndotv, 3.0);

    // Core silk shading: deep dark teal blending slightly brighter on facing curves
    float coreMix = smoothstep(0.15, 0.92, ndotv);
    vec3 baseColor = mix(uColorCoreDeep, uColorCoreMid, coreMix);

    // Subtle traveling light sheen gliding smoothly along the thread length
    float sheenWave = sin(vUv.x * 12.0 - uTime * 1.4 + uPhaseOffset) * 0.5 + 0.5;
    float sheen = pow(sheenWave, 4.0);

    // Soft mint accent blended into the emerald Fresnel rim
    vec3 rimColor = mix(uColorEmerald, uColorMint, 0.25 + 0.45 * sheen);

    vec3 color = baseColor;
    color += rimColor * fresnel * (0.95 + 0.55 * sheen);
    color += uColorMint * sheen * (0.14 + 0.22 * (1.0 - ndotv));

    float alpha = clamp(0.88 + fresnel * 0.12, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`

interface StrandConfig {
  p: number
  q: number
  scaleX: number
  scaleY: number
  scaleZ: number
  radius: number
  phase: number
  tiltX: number
  tiltY: number
  tiltZ: number
}

const STRANDS: StrandConfig[] = [
  { p: 2, q: 3, scaleX: 1.55, scaleY: 1.42, scaleZ: 0.72, radius: 0.14, phase: 0.0, tiltX: 0.18, tiltY: 0.12, tiltZ: 0.0 },
  { p: 3, q: 2, scaleX: 1.62, scaleY: 1.38, scaleZ: 0.78, radius: 0.105, phase: 1.25, tiltX: -0.32, tiltY: 0.28, tiltZ: 0.42 },
  { p: 2, q: 5, scaleX: 1.28, scaleY: 1.24, scaleZ: 0.62, radius: 0.072, phase: 2.5, tiltX: 0.46, tiltY: -0.22, tiltZ: -0.3 },
  { p: 3, q: 4, scaleX: 1.4, scaleY: 1.34, scaleZ: 0.68, radius: 0.088, phase: 3.75, tiltX: -0.15, tiltY: -0.45, tiltZ: 0.68 },
  { p: 1, q: 3, scaleX: 1.72, scaleY: 1.52, scaleZ: 0.85, radius: 0.062, phase: 5.0, tiltX: 0.26, tiltY: 0.54, tiltZ: -0.52 },
]

function buildClosedCurve(config: StrandConfig): THREE.CatmullRomCurve3 {
  const sampleCount = 96
  const points: THREE.Vector3[] = []
  const euler = new THREE.Euler(config.tiltX, config.tiltY, config.tiltZ, 'XYZ')

  for (let i = 0; i < sampleCount; i++) {
    const t = (i / sampleCount) * Math.PI * 2
    const r = 1.0 + 0.34 * Math.cos(config.q * t + config.phase)
    const x = Math.cos(config.p * t) * r * config.scaleX * 0.72
    const y = Math.sin(config.p * t) * r * config.scaleY * 0.72
    const z = Math.sin(config.q * t + config.phase * 0.7) * config.scaleZ * 0.95

    const point = new THREE.Vector3(x, y, z).applyEuler(euler)
    points.push(point)
  }

  return new THREE.CatmullRomCurve3(points, true, 'centripetal')
}

export default function WovenSculpture() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const heroSection = container.closest('#hero') as HTMLElement | null
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    const width = container.clientWidth || 540
    const height = container.clientHeight || 540

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40)
    camera.position.set(0, 0, 7.6)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(width, height)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const sculptureGroup = new THREE.Group()
    sculptureGroup.position.set(0.18, 0, 0)
    scene.add(sculptureGroup)

    const sharedCoreDeep = new THREE.Color('#022634')
    const sharedCoreMid = new THREE.Color('#043947')
    const sharedEmerald = new THREE.Color('#00ED64')
    const sharedMint = new THREE.Color('#5EEAD4')

    const geometries: THREE.TubeGeometry[] = []
    const materials: THREE.ShaderMaterial[] = []

    for (const config of STRANDS) {
      const curve = buildClosedCurve(config)
      const geometry = new THREE.TubeGeometry(curve, 220, config.radius, 24, true)
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uPhaseOffset: { value: config.phase },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uColorCoreDeep: { value: sharedCoreDeep },
          uColorCoreMid: { value: sharedCoreMid },
          uColorEmerald: { value: sharedEmerald },
          uColorMint: { value: sharedMint },
        },
        transparent: true,
        depthWrite: true,
      })

      const mesh = new THREE.Mesh(geometry, material)
      sculptureGroup.add(mesh)
      geometries.push(geometry)
      materials.push(material)
    }

    let targetPointerX = 0
    let targetPointerY = 0
    let currentPointerX = 0
    let currentPointerY = 0

    let isVisible = true
    let isTabVisible = document.visibilityState === 'visible'
    let rafId: number | null = null
    let lastTimestamp = performance.now()
    let elapsedTime = 0

    const updateFrame = (time: number) => {
      currentPointerX += (targetPointerX - currentPointerX) * 0.03
      currentPointerY += (targetPointerY - currentPointerY) * 0.03

      sculptureGroup.rotation.y = time * 0.14 + currentPointerX * 0.35
      sculptureGroup.rotation.x = Math.sin(time * 0.11) * 0.12 + currentPointerY * 0.24
      sculptureGroup.rotation.z = time * 0.05

      for (const material of materials) {
        material.uniforms.uTime.value = time
        material.uniforms.uPointer.value.set(currentPointerX, currentPointerY)
      }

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
      updateFrame(elapsedTime)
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

    const handleResize = () => {
      const nextWidth = container.clientWidth || 540
      const nextHeight = container.clientHeight || 540
      camera.aspect = nextWidth / nextHeight
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setSize(nextWidth, nextHeight)
      if (prefersReducedMotion) {
        updateFrame(0)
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

    updateFrame(0)
    if (!prefersReducedMotion) {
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
    window.addEventListener('resize', handleResize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stopLoop()
      observer.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) material.dispose()
      renderer.dispose()

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    />
  )
}
