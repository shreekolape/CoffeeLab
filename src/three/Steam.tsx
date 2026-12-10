import { useMemo, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uBend;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aOffset;
  attribute float aSpeed;
  varying float vAlpha;

  void main() {
    float p = fract(uTime * aSpeed + aOffset);
    vec3 pos = position;
    pos.xz *= 1.0 + p * 1.1;
    pos.y += p * 1.9;
    pos.x += sin(p * 5.0 + aOffset * 12.0) * 0.14 * p + uBend.x * p * p;
    pos.z += cos(p * 4.0 + aOffset * 9.0) * 0.08 * p + uBend.y * p * p;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.45 + p * 1.6) * uPixelRatio / -mv.z;
    vAlpha = smoothstep(0.0, 0.18, p) * (1.0 - smoothstep(0.5, 1.0, p));
  }
`

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha * 0.1);
  }
`

type Props = {
  count: number
  /** Target bend (world units) toward the cursor; smoothed here. */
  bend: MutableRefObject<THREE.Vector2>
  animate: boolean
  position?: [number, number, number]
}

/** Additive soft-particle steam rising from the cup. */
export function Steam({ count, bend, animate, position }: Props) {
  const gl = useThree((s) => s.gl)

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const offset = new Float32Array(count)
    const speed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * 0.32
      const a = Math.random() * Math.PI * 2
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = 0
      pos[i * 3 + 2] = Math.sin(a) * r
      offset[i] = Math.random()
      speed[i] = 0.11 + Math.random() * 0.09
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aOffset', new THREE.BufferAttribute(offset, 1))
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3)

    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 4 },
        uBend: { value: new THREE.Vector2() },
        uSize: { value: 480 },
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color('#FFE9D2') },
      },
    })
    return { geometry: geo, material: mat }
  }, [count])

  useFrame((_, dt) => {
    const u = material.uniforms
    u.uPixelRatio.value = gl.getPixelRatio()
    if (!animate) return
    u.uTime.value += Math.min(dt, 0.05)
    ;(u.uBend.value as THREE.Vector2).lerp(bend.current, 1 - Math.exp(-dt * 2.5))
  })

  return <points geometry={geometry} material={material} position={position} />
}
