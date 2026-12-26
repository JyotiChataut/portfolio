'use client'

import { useEffect, useRef } from 'react'
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three'
import { fragmentShader, vertexShader } from './shader'
import { initInput, state } from './scrollState'

export default function LightLoomCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    const cleanupInput = initInput()
    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const geometry = new PlaneGeometry(2, 2)
    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: state.scroll },
      uPointer: { value: new Vector2(state.px, state.py) },
      uRes: { value: new Vector2(1, 1) },
      uIntensity: { value: 0 },
    }
    const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms })
    const mesh = new Mesh(geometry, material)
    scene.add(mesh)

    const setSize = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * 0.5)
      renderer.setSize(window.innerWidth, window.innerHeight, false)
      renderer.getDrawingBufferSize(uniforms.uRes.value)
    }
    setSize()
    window.addEventListener('resize', setSize)

    let raf = 0
    let contextLost = false
    let firstFrameRendered = false
    let intensity = 0
    const pointer = new Vector2(state.px, state.py)

    const onContextLost = (event: Event) => {
      event.preventDefault()
      contextLost = true
      canvas.style.opacity = '0'
    }

    const onContextRestored = () => {
      contextLost = false
      setSize()
    }

    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('webglcontextrestored', onContextRestored)

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (contextLost || document.hidden) return

      uniforms.uTime.value = now * 0.001
      uniforms.uScroll.value = state.scroll
      pointer.x += (state.px - pointer.x) * 0.05
      pointer.y += (state.py - pointer.y) * 0.05
      uniforms.uPointer.value.copy(pointer)

      const target = state.bands.size > 0 ? 1 : 0
      intensity += (target - intensity) * 0.08
      if (target === 0 && intensity < 0.01) {
        intensity = 0
        uniforms.uIntensity.value = 0
        return
      }

      uniforms.uIntensity.value = intensity
      renderer.render(scene, camera)
      if (!firstFrameRendered) {
        firstFrameRendered = true
        canvas.style.opacity = '1'
      }
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', setSize)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      cleanupInput()
      scene.remove(mesh)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 h-[100lvh] w-full pointer-events-none opacity-0 transition-opacity duration-700"
      aria-hidden="true"
    />
  )
}
