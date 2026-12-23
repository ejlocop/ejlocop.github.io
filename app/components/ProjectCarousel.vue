<script setup lang="ts">
import type { Project } from '~/types/portfolio';

const props = defineProps<{ projects: Project[] }>()
defineEmits<{ open: [project: Project] }>()

const pageSize = 6
const page = ref(0)
const carousel = ref<HTMLElement>()
const pageCount = computed(() => Math.ceil(props.projects.length / pageSize))
const start = computed(() => page.value * pageSize)
const visibleProjects = computed(() => props.projects.slice(start.value, start.value + pageSize))

async function move(direction: number) {
  page.value = (page.value + direction + pageCount.value) % pageCount.value
  await nextTick()
  carousel.value?.scrollIntoView({ block: 'start', behavior: 'instant' })
}
</script>

<template>
  <div ref="carousel" role="group" aria-label="Projects" :aria-roledescription="pageCount > 1 ? 'carousel' : undefined">
    <div
      v-if="pageCount > 1"
      class="project-navigation"
      @keydown.left.prevent="move(-1)"
      @keydown.right.prevent="move(1)"
    >
      <span aria-live="polite" aria-atomic="true">
        Projects {{ start + 1 }}–{{ start + visibleProjects.length }} of {{ projects.length }}
      </span>
      <button aria-label="Previous projects" aria-controls="project-grid" @click="move(-1)">
        <span aria-hidden="true">←</span> Previous
      </button>
      <button aria-label="Next projects" aria-controls="project-grid" @click="move(1)">
        Next <span aria-hidden="true">→</span>
      </button>
    </div>
    <div id="project-grid" :key="page" class="project-grid">
      <ProjectCard
        v-for="project in visibleProjects"
        :key="project.id"
        :project="project"
        @open="$emit('open', project)"
      />
    </div>
  </div>
</template>

<style scoped>
.project-navigation {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  border-block: 1px solid var(--line);
  background: var(--paper);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.project-navigation > span { margin-right: auto; color: var(--muted) }
.project-navigation button {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  min-height: 48px;
  border-left: 1px solid var(--line);
  background: transparent;
  font-weight: 550;
}
.project-navigation button span { font-size: 20px }
.project-navigation button:hover { background: var(--ink); color: var(--paper) }
.project-navigation button:focus-visible { outline-offset: -3px }
.project-grid { animation: show-projects .25s ease-out }
.project-navigation + .project-grid :deep(button) { scroll-margin-top: 60px }
@keyframes show-projects {
  from { opacity: .5; transform: translateX(12px) }
}
@media (min-width: 1100px) {
  .project-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) }
}
@media (max-width: 420px) {
  .project-navigation { font-size: 11px }
  .project-navigation button { gap: 4px; padding: 0 8px }
}
</style>
