<script setup lang="ts">
const props = defineProps<{ lightTheme: boolean }>()
const canvas = ref<HTMLCanvasElement>()
let dispose: (() => void) | undefined

// Sample the surface once. Only the camera moves during pointer interaction.
function createTerrain() {
  const hill = (x: number, z: number) => Math.exp(-x * x - z * z)
  return Array.from({ length: 91 }, (_, row) => {
    const z = row / 90
    return Array.from({ length: 181 }, (_, column) => {
      const x = (column - 120) / 100
      const y = .46 * hill((x - .12 + .32 * z) / .19, (z - .38) / .26)
        + .34 * hill((x - .42 + .2 * z) / .22, (z - .66) / .22)
        + .2 * hill((x + .53) / .27, (z - .74) / .25)
        + .057 * Math.sin(11 * x + z * 7) + .04 * Math.cos(17 * x - z * 8)
      return { x, y, z }
    })
  })
}

onMounted(() => {
  const surface = canvas.value!
  const context = surface.getContext('2d')
  const hero = surface.parentElement!
  if (!context) return
  const ctx = context

  const terrain = createTerrain()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const style = getComputedStyle(surface)
  watch(() => props.lightTheme, schedule)
  let width = 0
  let height = 0
  let x = 0
  let y = 0
  let targetX = 0
  let targetY = 0
  let frame = 0

  function render() {
    frame = 0
    x += (targetX - x) * .09
    y += (targetY - y) * .09
    const mobile = width <= 700
    const range = mobile ? Math.min(height, 245) : height
    const center = mobile ? .62 : .76
    ctx.clearRect(0, 0, width, height)
    const paper = style.getPropertyValue('--paper')
    ctx.strokeStyle = style.getPropertyValue('--accent')
    ctx.lineWidth = .85
    ctx.lineJoin = 'round'

    // Perspective projection, painting from the far edge towards the viewer.
    // Each strip covers only the area between consecutive ridges.
    let previous = new Float32Array(terrain[0]!.length * 2)
    let current = new Float32Array(previous.length)
    for (const [row, points] of terrain.entries()) {
      const ridge = new Path2D()
      const crossLines = new Path2D()
      const z = points[0]!.z
      const scale = 1 / (1.42 - z * .76)
      for (const [i, point] of points.entries()) {
        const px = width * (center + point.x * scale + x * (z - .5) * .095)
        const py = height - range + range * (.36 + (.49 * z - point.y) * scale + y * (z - .5) * .13)
        ridge.lineTo(px, py)
        if (row && i % 2 === 0 && py > previous[2 * i + 1]!) {
          crossLines.moveTo(previous[2 * i]!, previous[2 * i + 1]!)
          crossLines.lineTo(px, py)
        }
        current[2 * i] = px
        current[2 * i + 1] = py
      }
      if (row) {
        const strip = new Path2D(ridge)
        for (let j = previous.length - 2; j >= 0; j -= 2) {
          strip.lineTo(previous[j]!, previous[j + 1]!)
        }
        ctx.fillStyle = paper
        ctx.globalAlpha = 1
        ctx.fill(strip)
      }
      const swap = previous
      previous = current
      current = swap
      ctx.globalAlpha = .2 + .45 * Math.sin(z * Math.PI)
      ctx.stroke(ridge)
      ctx.globalAlpha *= .55
      ctx.stroke(crossLines)
    }
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > .002) schedule()
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }

  function move(event: PointerEvent) {
    if (motion.matches || event.pointerType === 'touch') return
    const rect = surface.getBoundingClientRect()
    targetX = 2 * (event.clientX - rect.left) / rect.width - 1
    targetY = 2 * (event.clientY - rect.top) / rect.height - 1
    schedule()
  }

  function reset() {
    targetX = targetY = 0
    if (motion.matches) x = y = 0
    schedule()
  }

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2)
    width = surface.clientWidth
    height = surface.clientHeight
    surface.width = Math.round(width * ratio)
    surface.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    schedule()
  })
  resize.observe(surface)
  hero.addEventListener('pointermove', move)
  hero.addEventListener('pointerleave', reset)
  motion.addEventListener('change', reset)
  dispose = () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    hero.removeEventListener('pointermove', move)
    hero.removeEventListener('pointerleave', reset)
    motion.removeEventListener('change', reset)
  }
})

onBeforeUnmount(() => dispose?.())
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" />
</template>

<style scoped>
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  mask-image: linear-gradient(90deg, #0002, #0001 35%, #000 72%),
              linear-gradient(transparent, #000 23%, #000 75%, transparent 94%);
  mask-composite: intersect;
}
@media (max-width: 700px) {
  canvas { mask-image: linear-gradient(to top, transparent 48px, #000c 92px, #0006 135px, transparent 175px) }
}
</style>
