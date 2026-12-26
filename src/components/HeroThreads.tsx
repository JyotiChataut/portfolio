'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

type HeroThreadsProps = {
  reduceMotion: boolean
}

type ThreadSpec = {
  curve: THREE.CatmullRomCurve3
  color: string
  radius: number
  ribbonWidth: number
  kind: 'tube' | 'ribbon'
  opacity: number
  emissive: number
  phase: number
  speed: number
  amplitude: number
  base: [number, number, number]
  rotation: [number, number, number]
}

const BRAND_GREEN = '#00ED64'
const TEAL_COLORS = ['#1E6B5E', '#175A50', '#2A7F73', '#0F4F45']

function createThreads(): ThreadSpec[] {
  const specs: ThreadSpec[] = []
  const bands = [-2.8, -1.9, -1, -0.1, 0.8, 1.7, 2.6]

  bands.forEach((y, index) => {
    const isGreen = index === 1 || index === 4 || index === 6
    const points = Array.from({ length: 7 }, (_, pointIndex) => {
      const x = -8.5 + pointIndex * (17 / 6)
      const wave = Math.sin(pointIndex * 1.25 + index * 0.85) * (0.55 + (index % 3) * 0.16)
      const z = Math.cos(pointIndex * 0.9 + index * 1.15) * 1.05 + (index % 2 === 0 ? -0.25 : 0.25)
      return new THREE.Vector3(x, wave, z)
    })

    specs.push({
      curve: new THREE.CatmullRomCurve3(points, false, 'centripetal'),
      color: isGreen ? BRAND_GREEN : TEAL_COLORS[index % TEAL_COLORS.length],
      radius: isGreen ? 0.05 : 0.038,
      ribbonWidth: 0,
      kind: 'tube',
      opacity: isGreen ? 0.92 : 0.72,
      emissive: isGreen ? 0.22 : 0.08,
      phase: index * 0.7,
      speed: 0.42 + (index % 3) * 0.08,
      amplitude: 0.16 + (index % 3) * 0.04,
      base: [0, y, 0],
      rotation: [0, 0, (index % 2 === 0 ? 1 : -1) * 0.045],
    })
  })

  const warpX = [-5, -3.2, -1.6, 0, 1.6, 3.2, 5]

  warpX.forEach((x, index) => {
    const points = Array.from({ length: 6 }, (_, pointIndex) => {
      const y = -4.4 + pointIndex * (8.8 / 5)
      const wave = Math.cos(pointIndex * 1.15 + index * 0.9) * (0.35 + (index % 2) * 0.14)
      const z = Math.sin(pointIndex * 0.85 + index * 1.05) * 1.15
      return new THREE.Vector3(wave, y, z)
    })
    const isGreen = index === 2 || index === 5

    specs.push({
      curve: new THREE.CatmullRomCurve3(points, false, 'centripetal'),
      color: isGreen ? BRAND_GREEN : TEAL_COLORS[(index + 1) % TEAL_COLORS.length],
      radius: isGreen ? 0.034 : 0.027,
      ribbonWidth: 0,
      kind: 'tube',
      opacity: isGreen ? 0.8 : 0.55,
      emissive: isGreen ? 0.18 : 0.05,
      phase: 2.4 + index * 0.55,
      speed: 0.36 + (index % 3) * 0.06,
      amplitude: 0.13,
      base: [x, 0, 0],
      rotation: [0, 0, 0],
    })
  })

  const ribbonPoints = Array.from({ length: 7 }, (_, index) => {
    const x = -8.4 + index * (16.8 / 6)
    const y = Math.sin(index * 1.15 + 0.4) * 1.65 - 0.35
    const z = Math.sin(index * 0.8 + 1.2) * 1.6 + 0.55
    return new THREE.Vector3(x, y, z)
  })

  specs.push({
    curve: new THREE.CatmullRomCurve3(ribbonPoints, false, 'centripetal'),
    color: BRAND_GREEN,
    radius: 0.04,
    ribbonWidth: 0.32,
    kind: 'ribbon',
    opacity: 0.55,
    emissive: 0.12,
    phase: 0.9,
    speed: 0.3,
    amplitude: 0.18,
    base: [0, 0.15, 0.9],
    rotation: [0, 0, -0.08],
  })

  const tealRibbonPoints = Array.from({ length: 7 }, (_, index) => {
    const y = -4.2 + index * (8.4 / 6)
    const x = Math.cos(index * 1.05 + 1.3) * 2.2 + (index - 3) * 0.45
    const z = Math.sin(index * 0.9 + 0.4) * 1.3 - 0.55
    return new THREE.Vector3(x, y, z)
  })

  specs.push({
    curve: new THREE.CatmullRomCurve3(tealRibbonPoints, false, 'centripetal'),
    color: TEAL_COLORS[2],
    radius: 0.035,
    ribbonWidth: 0.24,
    kind: 'ribbon',
    opacity: 0.42,
    emissive: 0.05,
    phase: 1.8,
    speed: 0.34,
    amplitude: 0.14,
    base: [-0.45, 0, 0.4],
    rotation: [0, 0, 0.12],
  })

  return specs
}

const THREADS = createThreads()

function createRibbonGeometry(curve: THREE.CatmullRomCurve3, width: number, segments = 160) {
  const frames = curve.computeFrenetFrames(segments, false)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let index = 0; index <= segments; index++) {
    const t = index / segments
    const point = curve.getPointAt(t)
    const binormal = frames.binormals[index]
    const offsetX = binormal.x * width * 0.5
    const offsetY = binormal.y * width * 0.5
    const offsetZ = binormal.z * width * 0.5

    positions.push(point.x - offsetX, point.y - offsetY, point.z - offsetZ)
    positions.push(point.x + offsetX, point.y + offsetY, point.z + offsetZ)
    uvs.push(0, t, 1, t)

    if (index < segments) {
      const start = index * 2
      indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function Thread({ spec, reduceMotion }: { spec: ThreadSpec; reduceMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const geometry = useMemo(
    () =>
      spec.kind === 'ribbon'
        ? createRibbonGeometry(spec.curve, spec.ribbonWidth)
        : new THREE.TubeGeometry(spec.curve, 160, spec.radius, 8, false),
    [spec],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(({ clock }) => {
    if (reduceMotion || !meshRef.current) return
    const time = clock.getElapsedTime()
    const sway = Math.sin(time * spec.speed + spec.phase)
    meshRef.current.position.y = spec.base[1] + sway * spec.amplitude
    meshRef.current.position.z =
      spec.base[2] + Math.cos(time * spec.speed * 0.8 + spec.phase) * spec.amplitude * 0.65
    meshRef.current.rotation.z = spec.rotation[2] + Math.sin(time * spec.speed * 0.6 + spec.phase) * 0.02
    meshRef.current.rotation.y = spec.rotation[1] + Math.cos(time * spec.speed * 0.5 + spec.phase) * 0.015
  })

  return (
    <mesh ref={meshRef} geometry={geometry} position={spec.base} rotation={spec.rotation}>
      <meshStandardMaterial
        color={spec.color}
        emissive={spec.color}
        emissiveIntensity={spec.emissive}
        roughness={0.36}
        metalness={0.18}
        transparent
        opacity={spec.opacity}
        side={spec.kind === 'ribbon' ? THREE.DoubleSide : THREE.FrontSide}
        depthWrite={false}
        fog
      />
    </mesh>
  )
}

function WovenField({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const eased = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (reduceMotion) return
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [reduceMotion])

  useFrame((_, delta) => {
    if (reduceMotion || !groupRef.current) return
    const damping = 1 - Math.exp(-Math.min(delta, 0.1) * 2.4)
    eased.current.x += (pointer.current.x - eased.current.x) * damping
    eased.current.y += (pointer.current.y - eased.current.y) * damping
    groupRef.current.rotation.y = -0.14 + eased.current.x * 0.22
    groupRef.current.rotation.x = 0.16 + eased.current.y * 0.14
    groupRef.current.position.x = eased.current.x * 0.18
    groupRef.current.position.y = -eased.current.y * 0.12
  })

  return (
    <group ref={groupRef} rotation={[0.16, -0.14, 0]}>
      {THREADS.map((spec, index) => (
        <Thread key={index} spec={spec} reduceMotion={reduceMotion} />
      ))}
    </group>
  )
}

export function HeroThreads({ reduceMotion }: HeroThreadsProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={reduceMotion ? 'demand' : 'always'}
      camera={{ position: [0, 0, 9], fov: 46, near: 0.1, far: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      flat
      style={{ pointerEvents: 'none' }}
    >
      <fog attach="fog" args={['#001E2B', 5.5, 16.5]} />
      <ambientLight intensity={0.85} color="#d9fff0" />
      <directionalLight position={[5, 6, 8]} intensity={2.2} color="#f2fff8" />
      <pointLight position={[-6, -3, 5]} intensity={18} color="#00ED64" />
      <WovenField reduceMotion={reduceMotion} />
    </Canvas>
  )
}
