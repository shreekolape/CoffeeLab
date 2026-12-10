import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/** Small seeded RNG so the bean layout is identical on every load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Coffee bean: an ellipsoid with one flattened face and an S-curved centre groove. */
function makeBeanGeometry(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 22, 16)
  const pos = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const x = v.x * 0.7
    const y = v.y
    let z = v.z * 0.55
    if (z > 0) {
      z *= 0.5
      const cx = Math.sin(y * 2.6) * 0.07
      const groove = Math.exp(-((x - cx) ** 2) / (2 * 0.05 ** 2))
      z -= 0.14 * groove * Math.max(0, 1 - y * y)
    }
    pos.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  return g
}

type Props = { count: number; animate: boolean }

/** Instanced beans drifting in a slow, slightly flattened orbit around the cup. */
export function Beans({ count, animate }: Props) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(makeBeanGeometry, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const beans = useMemo(() => {
    const rand = mulberry32(1800)
    return Array.from({ length: count }, (_, i) => ({
      r: 1.55 + rand() * 1.5,
      a: (i / count) * Math.PI * 2 + rand() * 0.5,
      speed: (0.05 + rand() * 0.07) * (rand() < 0.2 ? -1 : 1),
      y: -0.3 + rand() * 2.1,
      phase: rand() * Math.PI * 2,
      scale: 0.085 + rand() * 0.05,
      rx: rand() * Math.PI * 2,
      ry: rand() * Math.PI * 2,
      spin: 0.2 + rand() * 0.5,
    }))
  }, [count])

  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const t = animate ? clock.elapsedTime : 0
    for (let i = 0; i < beans.length; i++) {
      const b = beans[i]
      const a = b.a + t * b.speed
      dummy.position.set(Math.cos(a) * b.r, b.y + Math.sin(t * 0.6 + b.phase) * 0.12, Math.sin(a) * b.r * 0.75)
      dummy.rotation.set(b.rx + t * b.spin, b.ry + t * b.spin * 0.7, 0)
      dummy.scale.setScalar(b.scale)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color="#4A2817" roughness={0.38} metalness={0.05} />
    </instancedMesh>
  )
}
