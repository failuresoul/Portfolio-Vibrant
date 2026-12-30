import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide } from 'three'
import { KINGDOM_ICONS } from '../../lib/icons.js'
import { bannerTexture } from '../textures.js'

const vertexShader = `
  uniform float time;
  varying vec2 place;
  varying float light;
  void main() {
    place = uv;
    // The cloth is fixed to the pole on its left edge and moves more the further out it is
    float wave = uv.x * 7.0 - time * 4.2 + uv.y * 1.3;
    vec3 p = position;
    p.z += sin(wave) * 0.055 * uv.x + sin(time * 1.3) * 0.03 * uv.x;
    p.y -= uv.x * uv.x * 0.035;
    light = 0.8 + 0.28 * cos(wave) * uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const fragmentShader = `
  uniform sampler2D map;
  uniform float glow;
  varying vec2 place;
  varying float light;
  void main() {
    // Swallowtail cut on the free edge
    if (place.x > 0.86 + abs(place.y - 0.5) * 0.28) discard;
    vec3 cloth = texture2D(map, place).rgb;
    gl_FragColor = vec4(cloth * light * (0.75 + glow * 0.9), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

// `state.current.glow` runs from 0 to 1 and also raises the banner on its pole. `unfurl` (0 to 1) rolls the cloth out.
export default function Banner({ color, icon, seed, state }) {
  const material = useRef(null)
  const cloth = useRef(null)
  const flag = useRef(null)
  const texture = useMemo(() => bannerTexture(color, KINGDOM_ICONS[icon]), [color, icon])
  useEffect(() => () => texture.dispose(), [texture])
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, glow: { value: 0 }, map: { value: texture } }),
    [texture],
  )
  useFrame(({ clock, camera }) => {
    const { glow, unfurl = 1 } = state.current
    material.current.uniforms.time.value = clock.elapsedTime + seed
    material.current.uniforms.glow.value = glow
    cloth.current.position.set(0.01 + 0.21 * unfurl, 0.72 + glow * 0.24, 0)
    cloth.current.scale.set(unfurl, 1, 1)
    // Always shows its face, from whichever side the table is seen
    const { elements } = camera.matrixWorld
    flag.current.rotation.set(0, Math.atan2(elements[8], elements[10]), 0)
  })

  return (
    <group ref={flag}>
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.012, 0.016, 1.16, 6]} />
        <meshStandardMaterial color="#c8963c" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh ref={cloth} position={[0.22, 0.72, 0]}>
        <planeGeometry args={[0.42, 0.34, 12, 5]} />
        <shaderMaterial ref={material} args={[{ uniforms, vertexShader, fragmentShader }]} side={DoubleSide} />
      </mesh>
    </group>
  )
}
