<script setup lang="ts">
import type { Project } from '~/types/portfolio';

const props = defineProps<{ project: Project }>()
defineEmits<{ open: [] }>()

const current = ref(0)
const slide = computed(() => props.project.images[current.value]!)
let startX = 0
let startY = 0

function move(direction: number) {
  const count = props.project.images.length
  current.value = (current.value + direction + count) % count
}

function startSwipe(event: TouchEvent) {
  const touch = event.touches[0]!
  startX = touch.clientX
  startY = touch.clientY
}

function endSwipe(event: TouchEvent) {
  const touch = event.changedTouches[0]!
  const distance = touch.clientX - startX
  if (event.touches.length || Math.abs(distance) < 40 || Math.abs(distance) <= Math.abs(touch.clientY - startY)) return
  event.preventDefault()
  move(distance < 0 ? 1 : -1)
}
</script>

<template>
  <article
    class="project-card"
    :aria-label="project.title"
    @keydown.left.prevent="move(-1)"
    @keydown.right.prevent="move(1)"
  >
    <div class="project-cover" role="group" :aria-roledescription="project.images.length > 1 ? 'carousel' : undefined" :aria-label="`${project.title} preview`">
      <button
        class="preview"
        :aria-label="`Read ${project.title} — ${slide.alt}`"
        aria-haspopup="dialog"
        @touchstart="startSwipe"
        @touchend="endSwipe"
        @click="$emit('open')"
      >
        <img :key="slide.src" :src="slide.src" :alt="slide.alt" width="1440" height="960" loading="lazy">
      </button>
      <div v-if="project.images.length > 1" class="controls">
        <span aria-live="polite" aria-atomic="true">
          <span class="count">{{ current + 1 }} / {{ project.images.length }}</span>
          {{ slide.label }}
        </span>
        <button :aria-label="`Previous ${project.title} screenshot`" @click="move(-1)">←</button>
        <button :aria-label="`Next ${project.title} screenshot`" @click="move(1)">→</button>
      </div>
      <div v-else class="controls">{{ slide.label }}</div>
    </div>
    <div class="project-meta">
      <span>{{ project.category }}</span>
      <span>{{ project.draft ? 'PLACEHOLDER' : project.year }}</span>
    </div>
    <h3>
      <button class="title" aria-haspopup="dialog" @click="$emit('open')">
        {{ project.title }} <span aria-hidden="true">↗</span>
      </button>
    </h3>
    <p class="project-summary">{{ project.summary }}</p>
    <ul v-if="project.techStack.length" class="tech-stack" aria-label="Tech stack">
      <li v-for="technology in project.techStack" :key="technology">{{ technology }}</li>
    </ul>
  </article>
</template>

<style scoped>
.project-card { min-width: 0 }
.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  color: var(--accent);
  font-size: 12px;
  font-weight: 550;
}
.project-cover { border: 1px solid var(--line); background: var(--panel) }
button { padding: 0; background: transparent }
.preview { display: block; width: 100%; overflow: hidden; touch-action: pan-y pinch-zoom }
.preview img { display: block; width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: contain; animation: reveal .25s ease-out }
@keyframes reveal {
  from { opacity: .55; transform: translateX(5px) }
}
.controls {
  min-height: 45px;
  display: flex;
  align-items: center;
  padding-left: 16px;
  border-top: 1px solid var(--line);
  font-size: 12px;
}
.count { color: var(--muted); margin-right: 14px; font-variant-numeric: tabular-nums }
.controls button {
  width: 48px;
  height: 44px;
  font-size: 22px;
  border-left: 1px solid var(--line);
}
.controls button:first-of-type { margin-left: auto }
.controls button:hover { background: var(--ink); color: var(--paper) }
.project-cover button:focus-visible { outline-offset: -3px }
.title { letter-spacing: inherit; text-align: left }
.title:hover, .title span { color: var(--accent) }
</style>
