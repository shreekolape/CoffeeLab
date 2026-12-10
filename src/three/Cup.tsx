import { useMemo } from 'react'
import * as THREE from 'three'

const v2 = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x, y))

/** Outer wall up to the rim, then back down the inner wall to the floor. */
const CUP_PROFILE = v2([
  [0, 0],
  [0.48, 0],
  [0.55, 0.025],
  [0.58, 0.07],
  [0.66, 0.3],
  [0.76, 0.62],
  [0.84, 0.92],
  [0.875, 1.06],
  [0.87, 1.1],
  [0.845, 1.1],
  [0.83, 1.04],
  [0.78, 0.82],
  [0.7, 0.52],
  [0.6, 0.24],
  [0.44, 0.13],
  [0, 0.12],
])

const SAUCER_PROFILE = v2([
  [0, -0.06],
  [0.7, -0.06],
  [1.22, -0.02],
  [1.4, 0.06],
  [1.44, 0.1],
  [1.4, 0.11],
  [1.2, 0.05],
  [0.64, 0.005],
  [0.56, 0.02],
  [0, 0.02],
])

function makeCoffeeTexture(): THREE.CanvasTexture {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const h = size / 2
  const g = ctx.createRadialGradient(h, h, 0, h, h, h)
  g.addColorStop(0, '#B07A50')
  g.addColorStop(0.45, '#8A5534')
  g.addColorStop(0.8, '#4C2816')
  g.addColorStop(1, '#25120A')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)

  // A soft latte-art heart.
  ctx.save()
  ctx.translate(h, h + 6)
  ctx.scale(1.25, 1.25)
  ctx.fillStyle = 'rgba(240, 222, 198, 0.92)'
  ctx.shadowColor = 'rgba(240, 222, 198, 0.6)'
  ctx.shadowBlur = 10
  ctx.beginPath()
  ctx.moveTo(0, 30)
  ctx.bezierCurveTo(-48, 0, -40, -42, -14, -38)
  ctx.bezierCurveTo(-4, -36, 0, -28, 0, -20)
  ctx.bezierCurveTo(0, -28, 4, -36, 14, -38)
  ctx.bezierCurveTo(40, -42, 48, 0, 0, 30)
  ctx.fill()
  ctx.restore()

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeShadowTexture(): THREE.CanvasTexture {
  const size = 128
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(0,0,0,0.75)')
  g.addColorStop(0.55, 'rgba(0,0,0,0.35)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(c)
}

/** Stylised ceramic cup + saucer. Origin = saucer top centre. */
export function Cup() {
  const { cup, saucer, coffeeTex, shadowTex } = useMemo(
    () => ({
      cup: new THREE.LatheGeometry(CUP_PROFILE, 72),
      saucer: new THREE.LatheGeometry(SAUCER_PROFILE, 72),
      coffeeTex: makeCoffeeTexture(),
      shadowTex: makeShadowTexture(),
    }),
    [],
  )

  return (
    <group>
      {/* Contact shadow */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.075} renderOrder={-1}>
        <planeGeometry args={[4.2, 4.2]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.85} />
      </mesh>

      <mesh geometry={saucer}>
        <meshStandardMaterial color="#EFE2D2" roughness={0.6} metalness={0} side={THREE.DoubleSide} />
      </mesh>

      <group position-y={0.02}>
        <mesh geometry={cup}>
          <meshStandardMaterial color="#F3E7D9" roughness={0.58} metalness={0} side={THREE.DoubleSide} />
        </mesh>
        {/* Coffee surface */}
        <mesh rotation-x={-Math.PI / 2} position-y={0.93}>
          <circleGeometry args={[0.79, 64]} />
          <meshStandardMaterial map={coffeeTex} roughness={0.25} metalness={0.05} />
        </mesh>
        {/* Handle */}
        <mesh position={[0.78, 0.6, 0]} rotation-z={-Math.PI / 2} scale={[1.15, 1, 1]}>
          <torusGeometry args={[0.24, 0.06, 16, 40, Math.PI]} />
          <meshStandardMaterial color="#F3E7D9" roughness={0.58} />
        </mesh>
      </group>
    </group>
  )
}
