import { useState } from 'react'

export type GPUInfo = {
  /** WebGL is usable for the 3D hero. False → CSS fallback. */
  webgl: boolean
  /** Phone, low-core/low-memory device or weak GPU → halve beans/particles, lower DPR. */
  low: boolean
  renderer: string
}

let cached: GPUInfo | null = null

/**
 * One-off, cached GPU check. `?no3d` forces the fallback and `?force3d` allows
 * software renderers (useful for testing in headless browsers).
 */
export function detectGPU(): GPUInfo {
  if (cached) return cached
  const params = new URLSearchParams(window.location.search)
  let webgl = false
  let renderer = ''
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (gl) {
      webgl = true
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      if (ext) renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  } catch {
    webgl = false
  }

  const software = /swiftshader|llvmpipe|software|basic render/i.test(renderer)
  if (software && !params.has('force3d')) webgl = false
  if (params.has('no3d')) webgl = false

  const nav = navigator as Navigator & { deviceMemory?: number }
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const cores = nav.hardwareConcurrency ?? 8
  const memory = nav.deviceMemory ?? 8
  const weakGPU = /mali-4|adreno \(tm\) [34]\d\d|powervr|intel\(r\) hd graphics [2-5]\d{2,3}\b/i.test(renderer)
  const low = coarse || window.innerWidth < 768 || cores <= 4 || memory <= 4 || weakGPU || software

  cached = { webgl, low, renderer }
  return cached
}

export function useGPUTier(): GPUInfo {
  const [info] = useState(detectGPU)
  return info
}
