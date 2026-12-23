<script setup lang="ts">
import { games, pivots, puzzle, rotate, solved, symbolAt, type Game } from '../data/puzzles'
import { portfolio } from '../data/portfolio'

function round(game: Game, level = 0) {
  return { board: puzzle(game, level), level, history: [] as number[][], path: [] as number[], note: '' }
}

const game = ref<Game>('sum')
const ready = ref(false)
const rounds = reactive({ sum: round('sum'), mosaic: round('mosaic') })
const current = computed(() => rounds[game.value])
const won = computed(() => solved(game.value, current.value.board))
const total = computed(() => current.value.path.reduce((sum, i) => sum + current.value.board[i]!, 0))
const nextButton = ref<HTMLButtonElement>()
const tray = ref<HTMLDivElement>()
const pitch = ref(25)
const yaw = ref(-12)
const dragging = ref(false)
let drag: { id: number, x: number, y: number, pitch: number, yaw: number } | undefined
let suppressClick = false

const view = computed(() => ({
  '--pitch': pitch.value + 'deg',
  '--yaw': yaw.value + 'deg',
  '--dx': -Math.sin(yaw.value * Math.PI / 180) + 'cqw',
  '--dy': Math.sin(pitch.value * Math.PI / 180) + 'cqw',
  '--light': (145 + yaw.value) + 'deg',
}))

function tilt(vertical: number, horizontal: number) {
  pitch.value = Math.max(0, Math.min(44, vertical))
  yaw.value = Math.max(-30, Math.min(30, horizontal))
}

function startDrag(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0 || drag || won.value) return
  suppressClick = false
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch: pitch.value, yaw: yaw.value }
  // Capture on the original control so a short tap still plays a move.
  const target = event.target as Element
  target.setPointerCapture(event.pointerId)
}

function moveDrag(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  const dx = event.clientX - drag.x
  const dy = event.clientY - drag.y
  if (!dragging.value && Math.hypot(dx, dy) < 7) return
  dragging.value = true
  suppressClick = true
  const scale = 80 / tray.value!.offsetWidth
  tilt(drag.pitch - dy * scale, drag.yaw + dx * scale)
}

function endDrag(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  drag = undefined
  dragging.value = false
}

function guardMove(event: MouseEvent) {
  if (suppressClick && event.detail > 0) event.stopPropagation()
}

onMounted(() => {
  game.value = Math.random() < .5 ? 'sum' : 'mosaic'
  ready.value = true
})

function adjacent(a: number, b: number) {
  return Math.abs(a % 4 - b % 4) + Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) === 1
}

function commit(board: number[]) {
  const state = current.value
  state.history.push(state.board)
  state.board = board
  state.path = []
  if (won.value) nextTick(() => nextButton.value?.focus({ preventScroll: true }))
}

function pick(i: number) {
  const state = current.value
  const { path, board } = state
  state.note = ''
  if (!board[i]) return
  if (path.includes(i)) {
    path.splice(path.indexOf(i))
    return
  }
  if (path.length && !adjacent(path.at(-1)!, i)) {
    state.note = 'Choose a neighbor of the last tile.'
    return
  }
  if (total.value + board[i]! > 10) {
    state.note = 'Over 10. Try a smaller tile.'
    return
  }
  path.push(i)
  if (total.value === 10) {
    commit(board.map((value, index) => path.includes(index) ? 0 : value))
    state.note = '10! Path cleared.'
  } else if (!board.some((value, j) => value && !path.includes(j) && adjacent(i, j) && total.value + value <= 10)) {
    state.note = 'Dead end. Undo to try another path.'
  }
}

function undo() {
  const state = current.value
  state.note = ''
  if (state.path.length) state.path.pop()
  else state.board = state.history.pop() ?? state.board
}

function restart(advance = false) {
  rounds[game.value] = round(game.value, current.value.level + Number(advance))
  nextTick(() => tray.value?.querySelector('button')?.focus({ preventScroll: true }))
}

function position(i: number) {
  return { '--col': i % 4, '--row': Math.floor(i / 4) }
}

function location(i: number) {
  return 'row ' + (1 + Math.floor(i / 4)) + ', column ' + (1 + i % 4)
}

function turnLabel(i: number) {
  const names = [i, i + 1, i + 4, i + 5].map(cell => symbolAt(current.value.board[cell]!))
  return 'Turn clockwise from ' + location(i) + '. Top ' + names.slice(0, 2).join(', ') + '. Bottom ' + names.slice(2).join(', ')
}
</script>

<template>
  <section class="arcade" aria-label="Mini games">
    <p class="invitation">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        <path d="M7 6h10q3 0 4 5l1 5c.6 3-2.5 4-4 2l-2-3H8l-2 3c-1.5 2-4.6 1-4-2l1-5q1-5 4-5Z" />
        <path d="M6 10.5h4M8 8.5v4M15 11.5h.2M18 9.5h.2" />
      </svg>
      {{ portfolio.gameInvitation }}
    </p>
    <div v-if="!ready" class="placeholder" aria-hidden="true" />
    <template v-else>
      <div class="game-bar">
        <h2>{{ games[game].title }}</h2>
        <label class="switch">
          Switch game <span aria-hidden="true">⌄</span>
          <select v-model="game" aria-label="Switch game">
            <option v-for="(info, key) in games" :key="key" :value="key">{{ info.title }}</option>
          </select>
        </label>
      </div>
      <p class="rules">{{ games[game].rules }}</p>
      <div class="scene" :style="view">
        <div ref="tray" class="tray" :class="{ dragging }" :aria-label="games[game].title" role="group"
          @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag"
          @pointercancel="endDrag" @lostpointercapture="endDrag" @click.capture="guardMove">
          <div class="grid">
            <template v-if="game === 'sum'">
              <button
                v-for="(value, i) in current.board" :key="i" class="tile number"
                :class="{ last: current.path.at(-1) === i }"
                :style="position(i)" :aria-label="(value || 'Cleared') + ', ' + location(i)"
                :aria-pressed="current.path.includes(i)" :aria-disabled="!value"
                :tabindex="value ? 0 : -1" @click="pick(i)"
              ><span>{{ value || '' }}</span></button>
            </template>
            <template v-else>
              <div v-for="(tile, i) in current.board" :key="tile" class="tile" :class="symbolAt(tile)" :style="position(i)">
                <span><i /></span>
              </div>
              <button v-for="i in pivots" :key="'turn' + i" class="pivot" :style="position(i)"
                :aria-label="turnLabel(i)" :disabled="won" @click="commit(rotate(current.board, i))">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6" />
                </svg>
              </button>
            </template>
          </div>
        </div>
        <div v-if="won" class="win">
          <strong>Solved!</strong>
          <button ref="nextButton" @click="restart(true)">Next puzzle →</button>
        </div>
      </div>
      <div class="view-controls" role="group" aria-label="Board angle">
        <span>Drag to tilt</span>
        <button aria-label="Tilt left" @click="tilt(pitch, yaw - 10)">←</button>
        <button aria-label="Tilt up" @click="tilt(pitch + 8, yaw)">↑</button>
        <button aria-label="Tilt down" @click="tilt(pitch - 8, yaw)">↓</button>
        <button aria-label="Tilt right" @click="tilt(pitch, yaw + 10)">→</button>
        <button class="center" aria-label="Center board, top-down view" @click="tilt(0, 0)">Center</button>
      </div>
      <div class="game-bar controls">
        <div role="status">
          <strong v-if="won">Puzzle complete</strong>
          <template v-else-if="game === 'sum'">
            <strong>{{ total }} / 10</strong>
            <span>{{ current.note || (current.board.filter(Boolean).length + ' tiles left') }}</span>
          </template>
          <strong v-else>{{ current.history.length }} {{ current.history.length === 1 ? 'turn' : 'turns' }}</strong>
        </div>
        <button :disabled="!current.history.length && !current.path.length" @click="undo">↶ Undo</button>
        <button @click="restart()">Reset</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.arcade {
  width: min(100%, 410px);
  min-width: 0;
  justify-self: center;
  container-type: inline-size;
}
.placeholder { height: calc(140px + max(38px, 10.8cqw) + 94cqw) }
.invitation {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 12px;
  color: var(--accent);
  font-size: clamp(12px, 3.5cqw, 14px);
  font-weight: 550;
  line-height: 1.45;
}
.invitation svg { flex: none }
.game-bar, .switch, .controls [role=status] {
  display: flex;
  align-items: center;
  gap: 10px;
}
.game-bar { justify-content: space-between }
.arcade h2 { font: italic 400 clamp(28px, 9cqw, 38px)/1.2 var(--serif); letter-spacing: -.6px }
.switch {
  position: relative;
  font-size: 12px;
  border-radius: 30px;
  border: 1px solid #aaa99e;
  padding: 0 15px;
  min-height: 38px;
}
.switch span { font: 18px/1 Arial; margin-top: -6px }
.switch select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer }
.switch:focus-within { outline: 2px solid var(--accent); outline-offset: 3px }
.switch:hover { background: white }
.rules { font-size: 13px; margin-top: 7px; line-height: 1.5; color: var(--muted); min-height: 3em }
.scene { position: relative; perspective: 245cqw; padding: 5cqw 0 9cqw }
.tray {
  margin: auto;
  width: 80%;
  padding: 3.2%;
  border-radius: 6cqw;
  --x: calc(var(--dx) * 1.45);
  --y: calc(var(--dy) * 1.45);
  background: linear-gradient(var(--light), #606356, #292b26 65%);
  box-shadow: inset 0 2px 2px #ffffff65,
    var(--x) var(--y) #35362e,
    calc(2 * var(--x)) calc(2 * var(--y)) #292a23,
    calc(3 * var(--x)) calc(3 * var(--y)) #20211c,
    calc(4 * var(--x)) calc(4 * var(--y)) #171913,
    calc(4 * var(--x)) calc(4 * var(--y) + 4cqw) 6cqw -2cqw #38251666;
  transform: rotateX(var(--pitch)) rotateY(var(--yaw));
  transform-style: preserve-3d;
  transition: transform .24s, box-shadow .24s;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.tray.dragging, .dragging button { cursor: grabbing }
.dragging, .dragging .tile span { transition: none }
.view-controls { display: flex; align-items: center; justify-content: center; gap: 2px; color: var(--muted); font-size: 12px }
.view-controls span { margin-right: 6px }
.view-controls button { background: transparent; border-radius: 20px; width: 36px; height: 38px; font-size: 18px; padding: 0 }
.view-controls .center { width: auto; font-size: 12px; padding: 0 7px; color: var(--accent) }
.view-controls button:hover { background: #e7e4da; color: var(--ink) }
.grid {
  position: relative;
  aspect-ratio: 1;
  transform-style: preserve-3d;
  border-radius: 3.6cqw;
  background: #20211d;
  box-shadow: 0 0 0 .5cqw #1b1c17;
}
.tile, .pivot {
  position: absolute;
  left: calc(var(--col) * 25%);
  top: calc(var(--row) * 25%);
  padding: 0;
  background: transparent;
  transform-style: preserve-3d;
  touch-action: manipulation;
}
.tile {
  --face: #faf4e3;
  --side: #b5ab95;
  width: 25%;
  height: 25%;
  transition: left .24s, top .24s;
}
.tile span {
  display: grid;
  place-items: center;
  position: absolute;
  inset: 4.5%;
  font: 600 8cqw/1 var(--sans);
  background: linear-gradient(var(--light), #ffffff2a, #38240c10), var(--face);
  border-radius: 2.7cqw;
  box-shadow: inset 0 2px 2px #ffffff9a, inset 0 -1px 2px #0002,
    var(--dx) var(--dy) var(--side),
    calc(2 * var(--dx)) calc(2 * var(--dy)) var(--side),
    calc(3 * var(--dx)) calc(3 * var(--dy)) var(--side),
    calc(3 * var(--dx)) calc(3 * var(--dy) + .6cqw) 1cqw #0009;
  transform: translateZ(3cqw);
  transition: transform .16s, opacity .16s, box-shadow .24s;
}
.number[aria-pressed=true], .circle { --face: #c45434; --side: #80301c; color: white }
.number[aria-pressed=true] span { transform: translateZ(.6cqw); box-shadow: inset 0 2px 4px #0003 }
.last span { outline: 2px solid white; outline-offset: -6px }
.number[aria-disabled=true] { cursor: default }
.number[aria-disabled=true] span { opacity: 0; transform: translateZ(0) scale(.65); pointer-events: none }
.number:focus-visible { outline: none }
.number:focus-visible span, .pivot:focus-visible { outline: 3px solid #2274dd; outline-offset: -3px }
.number[aria-disabled=true]:focus-visible span { opacity: 1; background: transparent; box-shadow: none }
.diamond { --face: #e7b355; --side: #ab7335 }
.arch { --face: #699489; --side: #365d55 }
.triangle { --face: #bcb6db; --side: #797498 }
.tile i { width: 41%; aspect-ratio: 1; background: #fff9e9; box-shadow: inset 0 2px 2px #0003 }
.circle i { border-radius: 50% }
.diamond i { transform: rotate(45deg) scale(.84); background: #543319 }
.arch i { border-radius: 55% 55% 8% 8% }
.triangle i { clip-path: polygon(50% 0, 100% 100%, 0 100%); background: #413662 }
.pivot {
  margin: 25% 0 0 25%;
  width: max(40px, 12%);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  transform: translate3d(-50%, -50%, 4.5cqw);
  color: white;
  border-radius: 50%;
}
.pivot svg {
  width: 79%;
  padding: 14%;
  background: #252720;
  border-radius: 50%;
  box-shadow: 0 2px 3px #0006, inset 0 1px #fff5;
  transition: transform .18s;
}
@media (hover: hover) {
  .tray:not(.dragging) .number[aria-disabled=false][aria-pressed=false]:hover span { transform: translateZ(4cqw); color: var(--accent) }
  .pivot:hover svg { transform: scale(1.14) rotate(25deg) }
}
.pivot:active svg { transform: scale(.92) rotate(90deg) }
.controls { font-size: 12px; gap: 6px; margin-top: 6px; border-top: 1px solid var(--line); min-height: 50px }
.controls [role=status] { flex: 1; gap: 6px; flex-wrap: wrap }
.controls strong { color: var(--accent); font-size: 14px }
.controls span { color: var(--muted) }
.controls button { background: none; padding: 12px 6px }
.controls button:enabled:hover { color: var(--accent) }
.controls button:disabled { opacity: .45 }
.win {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  background: radial-gradient(ellipse, var(--paper) 26%, transparent 69%);
}
.win strong { font: italic 48px var(--serif) }
.win button { margin-top: 8px; background: var(--accent); color: white; padding: 12px 20px; border-radius: 24px }
@media (prefers-reduced-motion: reduce) {
  .tray, .tile, .tile span, .pivot svg { transition: none }
  .tray:not(.dragging) .number[aria-disabled=false][aria-pressed=false]:hover span { transform: translateZ(3cqw) }
  .pivot:hover svg { transform: none }
}
</style>
