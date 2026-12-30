import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { COAST, COAST_ECHO, HILLS, MAP, RIVER, ROADS } from '../lib/mapShapes.js'
import { seeded } from './random.js'

function paint(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), seeded(77))
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function blot(context, x, y, radius, color, alpha) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, `rgb(${color} / ${alpha})`)
  gradient.addColorStop(1, `rgb(${color} / 0)`)
  context.fillStyle = gradient
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function parchment(context, random, width, height) {
  context.fillStyle = '#d3c196'
  context.fillRect(0, 0, width, height)
  for (let i = 0; i < 90; i++) {
    blot(context, random() * width, random() * height, 40 + random() * 160, i % 3 ? '120 84 38' : '245 232 200', 0.13)
  }
  for (let i = 0; i < 2600; i++) {
    context.fillStyle = `rgb(80 52 20 / ${random() * 0.12})`
    context.fillRect(random() * width, random() * height, 1 + random() * 9, 1)
  }
}

export const mapTexture = () =>
  paint(1600, 992, (context, random) => {
    parchment(context, random, 1600, 992)
    context.scale(1600 / MAP.width, 992 / MAP.height)
    context.lineCap = 'round'
    const line = (path, color, width, dash = []) => {
      context.strokeStyle = color
      context.lineWidth = width
      context.setLineDash(dash)
      context.stroke(new Path2D(path))
    }
    line(COAST, 'rgb(42 33 24 / 80%)', 3.5)
    line(COAST_ECHO, 'rgb(42 33 24 / 40%)', 1.2)
    line(RIVER, 'rgb(60 88 106 / 75%)', 11)
    line(ROADS, 'rgb(42 33 24 / 55%)', 3, [3, 10])
    line(HILLS.join(''), 'rgb(42 33 24 / 60%)', 2.2)
  })

export const letterTexture = () =>
  paint(512, 720, (context, random) => {
    parchment(context, random, 512, 720)
    context.strokeStyle = 'rgb(110 30 24 / 70%)'
    context.lineWidth = 3
    context.strokeRect(34, 34, 444, 652)
    context.strokeStyle = 'rgb(42 33 24 / 75%)'
    context.lineWidth = 2.5
    // Lines of handwriting, above and below the space for the sigil
    for (const y of [90, 122, 154, 470, 502, 534, 566, 598]) {
      context.beginPath()
      for (let x = 72; x < 436 - random() * 60; x += 4) context.lineTo(x, y + Math.sin(x * 0.55 + y) * 5 * random())
      context.stroke()
    }
  })

export const woodTexture = () => {
  const texture = paint(512, 512, (context, random) => {
    context.fillStyle = '#3a2616'
    context.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 700; i++) {
      context.fillStyle = `rgb(${random() > 0.5 ? '15 8 3' : '110 74 42'} / ${random() * 0.22})`
      context.fillRect(0, random() * 512, 512, 1 + random() * 2)
    }
    context.fillStyle = 'rgb(5 3 1 / 80%)'
    for (let y = 0; y < 512; y += 128) context.fillRect(0, y, 512, 4)
  })
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(2, 2)
  return texture
}

export const glowTexture = () =>
  paint(128, 128, (context) => {
    blot(context, 64, 64, 64, '255 255 255', 1)
  })

export const flameTexture = () =>
  paint(64, 128, (context) => {
    const gradient = context.createRadialGradient(32, 92, 2, 32, 74, 60)
    gradient.addColorStop(0, '#fff6d8')
    gradient.addColorStop(0.35, '#ffc65a')
    gradient.addColorStop(0.8, 'rgb(255 110 20 / 60%)')
    gradient.addColorStop(1, 'rgb(255 80 0 / 0%)')
    context.fillStyle = gradient
    context.fill(new Path2D('M32 4Q58 62 54 92A22 26 0 0 1 10 92Q6 62 32 4z'))
  })

export const cloudTexture = () =>
  paint(256, 256, (context, random) => {
    for (let i = 0; i < 34; i++) {
      const angle = random() * Math.PI * 2
      const distance = random() * 74
      blot(context, 128 + Math.cos(angle) * distance, 128 + Math.sin(angle) * distance, 24 + random() * 30, '255 255 255', 0.16)
    }
  })

// Rough stone blocks for the hall
export const stoneTexture = (repeatX, repeatY) => {
  const texture = paint(512, 512, (context, random) => {
    context.fillStyle = '#17161a'
    context.fillRect(0, 0, 512, 512)
    for (let row = 0; row < 8; row++) {
      for (let column = -1; column < 4; column++) {
        const shade = 44 + random() * 26
        context.fillStyle = `rgb(${shade + 5} ${shade + 2} ${shade})`
        context.fillRect(column * 128 + (row % 2) * 64 + 3, row * 64 + 3, 122, 58)
      }
    }
    for (let i = 0; i < 220; i++) blot(context, random() * 512, random() * 512, 6 + random() * 40, random() > 0.5 ? '0 0 0' : '150 140 130', 0.13)
  })
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  return texture
}

// A banner: cloth in the kingdom's color with its icon in gold, or in ink on light cloth
export const bannerTexture = (color, icon) =>
  paint(128, 192, (context) => {
    context.fillStyle = color
    context.fillRect(0, 0, 128, 192)
    const light = context.getImageData(0, 0, 1, 1).data.slice(0, 3).reduce((sum, value) => sum + value, 0) > 330
    context.fillStyle = light ? '#2A2118' : '#E9BE68'
    context.fillRect(0, 10, 128, 5)
    context.translate(22, 48)
    context.scale(1.5, 1.5)
    context.fill(new Path2D(icon), 'evenodd')
  })
