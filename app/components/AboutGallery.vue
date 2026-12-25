<script setup lang="ts">
import { portfolio } from '../data/portfolio'

const photos = portfolio.aboutPhotos.filter(photo => !photo.draft)
const current = ref(0)
const photo = computed(() => photos[current.value])
const multiple = photos.length > 1

function move(step: number) {
  if (multiple) current.value = (current.value + step + photos.length) % photos.length
}

let start: Touch | undefined
function swipe(event: TouchEvent) {
  const end = event.changedTouches[0]
  if (!start || !end) return
  const dx = end.clientX - start.clientX
  const dy = end.clientY - start.clientY
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1)
  start = undefined
}
</script>

<template>
  <figure v-if="photo" class="album" aria-label="Personal photos"
    @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
    <img :src="photo.src" :alt="photo.alt"
      loading="lazy" decoding="async" @touchstart="start = $event.touches[0]" @touchend="swipe">
    <figcaption>
      <em>{{ photo.caption || 'A little about me.' }}</em>
      <template v-if="multiple">
        <span aria-live="polite" aria-atomic="true">{{ current + 1 }} / {{ photos.length }}</span>
        <button aria-label="Previous photo" @click="move(-1)">←</button>
        <button aria-label="Next photo" @click="move(1)">→</button>
      </template>
    </figcaption>
  </figure>
  <div v-else class="about-stamp" aria-hidden="true">A little<br>about me.<span>↗</span></div>
</template>

<style scoped>
.album {
  width: min(95%, 420px);
  margin: 38px 0 0 5px;
  padding: 12px 12px 5px;
  background: var(--panel);
  transform: rotate(-2deg);
  box-shadow: 0 1px 3px #26241a20, 0 12px 22px -12px #26241a45;
}
img {
  display: block;
  width: 100%;
  max-height: 430px;
  object-fit: contain;
  touch-action: pan-y pinch-zoom;
}
figcaption { display: flex; align-items: center; min-height: 52px; gap: 4px }
em { margin-right: auto; padding-block: 8px; overflow-wrap: anywhere; font-size: clamp(20px, 2vw, 26px); color: var(--accent) }
span { white-space: nowrap; font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums }
button { flex: none; width: 44px; height: 44px; background: transparent; padding: 0; font-size: 20px }
button:hover { color: var(--accent) }
@media (max-width: 700px) {
  .album { margin: 28px auto 8px; transform: rotate(-1deg) }
}
@media (max-width: 380px) {
  figcaption { gap: 0 }
  em { font-size: 18px }
}
</style>
