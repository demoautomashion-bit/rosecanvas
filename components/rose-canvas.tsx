'use client'

import { useEffect, useRef } from 'react'

const phrases = [
  'I LOVE YOU', 'Te amo', "Je t’aime", '愛してる', '사랑해', '我爱你', 'میں تم سے پیار کرتا ہوں', 'أحبك', 'मैं तुमसे प्यार करता हूँ', 'Я люблю тебя', 'Σ’ αγαπώ', 'Seni seviyorum', 'دوستت دارم', 'Ti amo', 'Ich liebe dich', 'Eu te amo', 'Nakupenda', 'Mahal kita', 'ฉันรักคุณ', 'Anh yêu em', 'אני אוהב אותך', 'আমি তোমাকে ভালোবাসি', 'Kocham cię', 'Ik hou van jou', 'Jag älskar dig', 'Jeg elsker dig', 'Jeg elsker deg', 'Rakastan sinua', 'Kocham cię', 'Volim te', 'Ljubim te', 'Te iubesc', 'Обичам те', 'Miluji tě', 'Ľúbim ťa', '愛してるよ', '사랑합니다', '我愛你', '我喜欢你', 'म तिमीलाई माया गर्छु', 'நான் உன்னை காதலிக்கிறேன்', 'నేను నిన్ను ప్రేమిస్తున్నాను', 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ', 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു', 'আমি তোমায় ভালোবাসি', 'હું તને પ્રેમ કરું છું', 'હું તમને પ્રેમ કરું છું', 'माझं तुझ्यावर प्रेम आहे', 'میں تم سے محبت کرتا ہوں', 'אני אוהבת אותך', 'بحبك', 'أحبّك', 'Ez te hez dikim', 'زه تا سره مینه لرم', 'Ман туро дӯст медорам', 'Мен сені сүйемін', 'Мен сени сүйөм', 'Ես քեզ սիրում եմ', 'მე შენ მიყვარხარ', 'მიყვარხარ', 'მო მიყვარხარ', 'T’estimo', 'Quérote', 'Maite zaitut', 'Te iubesc', 'Szeretlek', 'Miluji tě', 'Ik hou van je', 'Ek het jou lief', 'Ngiyakuthanda', 'Ke a go rata', 'Ndagukunda', 'A hụrụ m gị n’anya', 'Mo nífẹ̀ẹ́ rẹ', 'Nalingi yo', 'Ina son ka', 'Waan ku jeclahay', 'Kuv hlub koj', 'ຂ້ອຍຮັກເຈົ້າ', 'ខ្ញុំស្រឡាញ់អ្នក', 'မင်းကိုချစ်တယ်', 'Saya cinta kamu', 'Aku cinta kamu', 'Mahal kita', 'Gihigugma tika', 'Aroha ahau ki a koe', 'Ke aloha nei au iā ʻoe', 'Ou te alofa ia te oe', 'Aloha wau iā ʻoe', 'Ani ohev otach', 'Mi amas vin', 'Ik hou van dy', 'Ti tengu fòrça', 'Te dua', 'Te quiero', 'Te amo mucho', 'Love you', '我爱你', '愛してる', '사랑해', 'أنا أحبك', 'أحبك',
]

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const lerp = (a: number, b: number, amount: number) => a + (b - a) * amount

type Particle = { x: number; y: number; vx: number; vy: number; life: number; size: number; hue: number }

export function RoseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hintRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    let width = 0
    let height = 0
    let dpr = 1
    let currentBloom = 0.25
    let targetBloom = 0.25
    let pointerActive = false
    let frame = 0
    let time = 0
    let phraseOffset = 0
    const particles: Particle[] = []

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const setTarget = (clientX: number) => {
      pointerActive = true
      targetBloom = clamp(clientX / width, 0, 1)
      if (hintRef.current) hintRef.current.classList.add('rose-hint-hidden')
    }

    const onPointerMove = (event: PointerEvent) => setTarget(event.clientX)
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') setTarget(event.clientX)
    }

    const drawTextOnCurve = (
      pointAt: (t: number) => { x: number; y: number; angle: number },
      start: number,
      end: number,
      spacing: number,
      fontSize: number,
      color: string,
      alpha: number,
      glow: string,
      glowBlur: number,
    ) => {
      const sampleCount = 320
      const points = Array.from({ length: sampleCount + 1 }, (_, i) => pointAt(start + (end - start) * i / sampleCount))
      let distance = 0
      let nextTextAt = 0
      context.save()
      context.font = `600 ${fontSize}px "Noto Sans", "Noto Sans Arabic", "Noto Sans Devanagari", system-ui, sans-serif`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillStyle = color
      context.globalAlpha = alpha
      context.shadowColor = glow
      context.shadowBlur = glowBlur
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]
        const b = points[i]
        distance += Math.hypot(b.x - a.x, b.y - a.y)
        if (distance >= nextTextAt) {
          const phrase = phrases[phraseOffset++ % phrases.length]
          context.save()
          context.translate(b.x, b.y)
          context.rotate(b.angle)
          context.fillText(phrase, 0, 0)
          context.restore()
          nextTextAt = distance + spacing * Math.max(0.72, phrase.length / 8)
        }
      }
      context.restore()
    }

    const draw = () => {
      frame = requestAnimationFrame(draw)
      time += 0.012
      phraseOffset = 0
      currentBloom = lerp(currentBloom, targetBloom, 0.035)
      const breathing = Math.sin(time * 0.6) * 0.012
      const bloom = clamp(currentBloom + breathing, 0.02, 1)
      const unit = Math.min(width, height)
      const cx = width * 0.5
      const cy = height * 0.47
      const scale = unit * 0.36

      context.clearRect(0, 0, width, height)
      context.fillStyle = '#000000'
      context.fillRect(0, 0, width, height)

      const stemStart = cy + scale * 0.12
      const stemEnd = height * 0.91
      const stemPoint = (t: number) => {
        const x = cx + Math.sin(t * Math.PI * 1.2) * scale * 0.055
        const y = stemStart + (stemEnd - stemStart) * t
        const dx = Math.cos(t * Math.PI * 1.2) * scale * 0.055 * Math.PI * 1.2
        return { x, y, angle: Math.atan2(stemEnd - stemStart, dx) }
      }
      drawTextOnCurve(stemPoint, 0, 1, 11, Math.max(5, unit * 0.008), '#22dc72', 0.9, '#00c853', 8)

      const leafSpecs = [
        { side: -1, y: 0.32, length: 0.22, tilt: -0.55 },
        { side: 1, y: 0.56, length: 0.2, tilt: 0.48 },
        { side: -1, y: 0.73, length: 0.15, tilt: -0.42 },
      ]
      for (const leaf of leafSpecs) {
        const anchor = stemPoint(leaf.y)
        const dir = leaf.side
        const len = scale * leaf.length
        const tipX = anchor.x + dir * len * Math.cos(leaf.tilt)
        const tipY = anchor.y + len * Math.sin(leaf.tilt)
        const controlX = anchor.x + dir * len * 0.42
        const controlY = anchor.y - len * 0.48
        const leafPoint = (t: number) => {
          const omt = 1 - t
          const x = omt * omt * anchor.x + 2 * omt * t * controlX + t * t * tipX
          const y = omt * omt * anchor.y + 2 * omt * t * controlY + t * t * tipY
          const dx = 2 * omt * (controlX - anchor.x) + 2 * t * (tipX - controlX)
          const dy = 2 * omt * (controlY - anchor.y) + 2 * t * (tipY - controlY)
          return { x, y, angle: Math.atan2(dy, dx) }
        }
        drawTextOnCurve(leafPoint, 0, 1, 10, Math.max(5, unit * 0.007), '#2ecc71', 0.85, '#00c853', 7)
        const veinPoint = (t: number) => {
          const edge = leafPoint(t)
          const base = leafPoint(0)
          const middle = leafPoint(0.52)
          return { x: lerp(base.x, middle.x, t), y: lerp(base.y, middle.y, t), angle: edge.angle + Math.PI * 0.32 }
        }
        drawTextOnCurve(veinPoint, 0, 0.86, 13, Math.max(4, unit * 0.0055), '#00c853', 0.68, '#00c853', 5)
      }

      const layers = [
        { count: 5, radius: 0.025, spread: 0.16, alpha: 0.72, size: 0.0053 },
        { count: 7, radius: 0.07, spread: 0.21, alpha: 0.78, size: 0.006 },
        { count: 8, radius: 0.13, spread: 0.27, alpha: 0.84, size: 0.0066 },
        { count: 9, radius: 0.21, spread: 0.34, alpha: 0.9, size: 0.0072 },
        { count: 11, radius: 0.3, spread: 0.4, alpha: 0.96, size: 0.0078 },
      ]
      const radiusMultiplier = 0.32 + bloom * 0.82
      for (let layerIndex = layers.length - 1; layerIndex >= 0; layerIndex--) {
        const layer = layers[layerIndex]
        for (let petal = 0; petal < layer.count; petal++) {
          const phase = petal / layer.count * Math.PI * 2 + layerIndex * 0.38
          const startRadius = layer.radius * (0.62 + bloom * 0.38)
          const endRadius = (layer.radius + layer.spread * (0.62 + bloom * 0.72)) * radiusMultiplier
          const pointAt = (t: number) => {
            const angle = phase + (t - 0.5) * (1.72 + bloom * 0.3)
            const envelope = Math.sin(Math.PI * t) ** 0.62
            const r = lerp(startRadius, endRadius, envelope) + Math.sin(t * Math.PI * 2 + phase) * layer.spread * 0.055 * envelope
            const x = cx + Math.cos(angle) * r * scale
            const y = cy + Math.sin(angle) * r * scale * 0.9
            const nextT = Math.min(1, t + 0.002)
            const nextAngle = phase + (nextT - 0.5) * (1.72 + bloom * 0.3)
            const nextEnvelope = Math.sin(Math.PI * nextT) ** 0.62
            const nextR = lerp(startRadius, endRadius, nextEnvelope)
            const nx = cx + Math.cos(nextAngle) * nextR * scale
            const ny = cy + Math.sin(nextAngle) * nextR * scale * 0.9
            return { x, y, angle: Math.atan2(ny - y, nx - x) }
          }
          const shade = petal % 3 === 0 ? '#ff5271' : '#ed2348'
          drawTextOnCurve(pointAt, 0.015, 0.985, Math.max(10, unit * 0.013), Math.max(5, unit * layer.size), shade, layer.alpha * (0.45 + bloom * 0.55), '#dc143c', 8 + layerIndex * 2)
        }
      }

      if (Math.random() < 0.02 + bloom * 0.42) {
        const angle = Math.random() * Math.PI * 2
        const distance = scale * (0.38 + Math.random() * 0.55)
        particles.push({ x: cx + Math.cos(angle) * distance, y: cy + Math.sin(angle) * distance * 0.86, vx: Math.cos(angle) * (0.12 + Math.random() * 0.38), vy: Math.sin(angle) * (0.12 + Math.random() * 0.38), life: 1, size: Math.random() * 1.5 + 0.45, hue: Math.random() < 0.72 ? 350 : Math.random() < 0.5 ? 45 : 135 })
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]
        particle.x += particle.vx
        particle.y += particle.vy
        particle.life -= 0.004
        context.save()
        context.globalAlpha = Math.max(0, particle.life) * (0.28 + bloom * 0.45)
        context.fillStyle = `hsla(${particle.hue}, 88%, ${particle.hue === 45 ? 78 : 66}%, 1)`
        context.shadowColor = context.fillStyle
        context.shadowBlur = 7
        context.beginPath()
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        context.fill()
        context.restore()
        if (particle.life <= 0) particles.splice(i, 1)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerDown)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <main className="rose-scene" aria-label="Interactive rose made from the words I love you in many languages">
      <canvas ref={canvasRef} className="rose-canvas" aria-hidden="true" />
      <p ref={hintRef} className="rose-hint">Slide cursor or touch to bloom</p>
    </main>
  )
}
