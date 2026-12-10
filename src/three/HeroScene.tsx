import { useRef, useState, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { Cup } from './Cup'
import { Beans } from './Beans'
import { Steam } from './Steam'

export type HeroSceneProps = {
  /** Normalised pointer, -1..1 on both axes (y up). */
  mouse: MutableRefObject<{ x: number; y: number }>
  /** Hero scroll-out progress, 0..1. */
  scroll: MutableRefObject<number>
  /** Hero is on screen; render loop pauses when false. */
  active: boolean
  /** Reduced motion: render a single static frame. */
  still: boolean
  low: boolean
  onReady?: () => void
}

const LOOK_AT = new THREE.Vector3(0, 0.35, 0)

function Scene({ mouse, scroll, still, low }: Omit<HeroSceneProps, 'active' | 'onReady'>) {
  const { camera, viewport, size } = useThree()
  const rig = useRef<THREE.Group>(null)
  const float = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const bend = useRef(new THREE.Vector2())

  const mobile = size.width < 768
  const vp = viewport.getCurrentViewport(camera, LOOK_AT)
  const scale = mobile ? Math.min(0.62, vp.width / 3.6) : Math.min(0.78, vp.width / 7)
  const baseX = mobile ? 0 : vp.width * 0.2
  const baseY = mobile ? 0.75 : 0.62

  useFrame((state, dt) => {
    const t = still ? 0 : state.clock.elapsedTime
    const m = still ? { x: 0, y: 0 } : mouse.current
    const p = still ? 0 : scroll.current
    const k = 1 - Math.exp(-dt * 3)

    // Mouse parallax on the camera.
    camera.position.x += (m.x * 0.55 - camera.position.x) * k
    camera.position.y += (1.6 + m.y * 0.35 - camera.position.y) * k
    camera.lookAt(LOOK_AT)

    if (rig.current) {
      // Scroll: cup drifts up and tilts toward the viewer as the hero leaves.
      rig.current.position.x = baseX - p * (mobile ? 0 : 0.6)
      rig.current.position.y = baseY + p * 1.4
      rig.current.rotation.x = p * 0.75
      rig.current.rotation.z = -p * 0.35
    }
    if (float.current) {
      float.current.position.y = Math.sin(t * 0.9) * 0.07
      float.current.rotation.z = Math.sin(t * 0.6) * 0.04
      float.current.rotation.x = 0.12 + Math.sin(t * 0.5) * 0.03
    }
    if (spin.current) spin.current.rotation.y = -0.6 + t * 0.22

    // Steam leans toward the cursor (in the cup's local space).
    const cursorWorldX = (m.x * vp.width) / 2
    bend.current.set(THREE.MathUtils.clamp((cursorWorldX - baseX) * 0.22, -0.6, 0.6), m.y * -0.15)
  })

  return (
    <group ref={rig} position={[baseX, baseY, 0]} scale={scale}>
      <group ref={float}>
        <group ref={spin}>
          <Cup />
        </group>
        <Steam count={low ? 70 : 140} bend={bend} animate={!still} position={[0, 0.98, 0]} />
      </group>
      <Beans count={low ? 16 : 32} animate={!still} />
    </group>
  )
}

export default function HeroScene({ active, still, low, onReady, ...rest }: HeroSceneProps) {
  const maxDpr = low ? 1.25 : 1.5
  const [dpr, setDpr] = useState(maxDpr)

  return (
    <Canvas
      dpr={[1, dpr]}
      frameloop={still ? 'demand' : active ? 'always' : 'never'}
      camera={{ position: [0, 1.6, 6.5], fov: 35, near: 0.1, far: 40 }}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.NeutralToneMapping
        gl.toneMappingExposure = 1.0
        onReady?.()
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} />
      <fog attach="fog" args={['#0F0B09', 6.5, 14]} />

      {/* Warm key, ember rim from behind, faint ice-blue fill */}
      <ambientLight intensity={0.45} color="#FFD9BC" />
      <directionalLight position={[3.5, 4.5, 5]} intensity={2.2} color="#FFDDBB" />
      <directionalLight position={[-2.5, 2, -4]} intensity={6} color="#FF6A2B" />
      <directionalLight position={[3, 0.5, -3]} intensity={2.5} color="#FF6A2B" />
      <directionalLight position={[-5, 0.5, 2]} intensity={0.3} color="#A6DCFF" />

      <Scene still={still} low={low} {...rest} />
    </Canvas>
  )
}
