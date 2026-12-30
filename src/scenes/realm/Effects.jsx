import { useFrame } from '@react-three/fiber'
import { Bloom, DepthOfField, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { useRef } from 'react'
import { MathUtils } from 'three'

// 'high' gets everything, 'medium' only bloom and vignette, and 'low' never mounts this
export default function Effects({ high, focus, focused }) {
  const depth = useRef(null)
  useFrame(({ camera }, delta) => {
    const effect = depth.current
    if (effect) Object.assign(effect, { bokehScale: MathUtils.damp(effect.bokehScale, focused && camera.position.distanceTo(focus) < 6 ? 2.6 : 0, 4, delta) })
  })

  return high ? (
    <EffectComposer multisampling={2}>
      <DepthOfField ref={depth} target={focus} focusRange={2.2} bokehScale={0} resolutionScale={0.35} />
      <Bloom mipmapBlur luminanceThreshold={0.95} intensity={0.75} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.72} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />
    </EffectComposer>
  ) : (
    <EffectComposer multisampling={2}>
      <Bloom mipmapBlur luminanceThreshold={0.95} intensity={0.6} resolutionScale={0.5} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.7} />
    </EffectComposer>
  )
}
