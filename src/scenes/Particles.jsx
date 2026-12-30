import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, Color, NormalBlending } from 'three'
import { seeded } from './textures.js'

const vertexShader = `
  attribute float seed;
  uniform float time, size, speed, height, scale;
  varying float glow;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + time * speed * (0.5 + seed), height);
    p.x += sin(time * (0.4 + seed) + seed * 40.0) * 0.18;
    p.z += cos(time * (0.3 + seed) + seed * 70.0) * 0.18;
    // Fade in and out at both ends of the path
    glow = smoothstep(0.0, 0.15, p.y / height) * (1.0 - smoothstep(0.7, 1.0, p.y / height));
    glow *= 0.65 + 0.35 * sin(time * (3.0 + seed * 5.0) + seed * 90.0);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = min(size * (0.4 + seed) * scale / -view.z, 28.0);
  }
`
const fragmentShader = `
  uniform vec3 color;
  uniform float opacity;
  varying float glow;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(color, smoothstep(1.0, 0.1, d) * glow * opacity);
  }
`

// Points that drift up (embers) or down (snow). All movement happens in the shader.
export default function Particles({ count, box, color, size, speed, additive = false, shot, level }) {
  const material = useRef(null)
  const points = useRef(null)
  const [positions, seeds] = useMemo(() => {
    const random = seeded(count + 5)
    return [
      Float32Array.from({ length: count * 3 }, (_, i) => (i % 3 === 1 ? random() * box[1] : (random() - 0.5) * box[i % 3])),
      Float32Array.from({ length: count }, random),
    ]
  }, [count, box])
  const uniforms = useMemo(
    () => ({
      time: { value: 0 }, size: { value: size }, speed: { value: speed }, height: { value: box[1] },
      scale: { value: 1 }, color: { value: new Color(color) }, opacity: { value: 0 },
    }),
    [size, speed, box, color],
  )

  useFrame(({ clock, size: view, viewport }) => {
    const { uniforms: live } = material.current
    live.time.value = clock.elapsedTime + 100
    live.scale.value = view.height * viewport.dpr
    live.opacity.value = shot.current[level]
    points.current.visible = shot.current[level] > 0.01
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        args={[{ uniforms, vertexShader, fragmentShader }]}
        transparent
        depthWrite={false}
        blending={additive ? AdditiveBlending : NormalBlending}
      />
    </points>
  )
}
