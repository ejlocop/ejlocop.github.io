<script setup lang="ts">
import { portfolio } from '../data/portfolio'

const { assembly } = portfolio
const paused = ref(false)
</script>

<template>
  <section class="assembly" :class="{ paused }" :aria-label="assembly.description">
    <div class="stage" aria-hidden="true">
      <div class="desk">
        <div class="frame">
          <div class="bar">
            <i /><i /><i />
            <b>{{ assembly.title }}</b>
            <span>Live</span>
          </div>
          <aside>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <rect v-for="n in 4" :key="n" :x="2 + (n % 2) * 11" :y="n > 2 ? 13 : 2" width="9" height="9" rx="2" />
            </svg>
            <svg viewBox="0 0 24 24"><path d="M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10" /></svg>
            <svg viewBox="0 0 24 24"><path d="M4 20v-7m8 7V4m8 16V9" /></svg>
            <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5" /><path d="M3 22a9 8 0 0 1 18 0" /></svg>
          </aside>
          <div class="slot graph"><i /><i /></div>
          <div class="slot alerts"><i /><i /></div>
          <div class="slot orders"><i /><i /><i /></div>
        </div>

        <div class="panel graph">
          <div>Orders <small>Last 7 days</small></div>
          <strong>128</strong>
          <svg viewBox="0 0 200 54" preserveAspectRatio="none">
            <defs>
              <linearGradient id="area-fill" x2="0" y2="1">
                <stop stop-color="currentColor" stop-opacity=".36" />
                <stop offset="1" stop-color="currentColor" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 16H200M0 34H200M0 52H200" stroke="#e7e5dd" stroke-dasharray="3 4" />
            <path class="area" d="M0 43 33 27 66 34 100 15 133 25 166 10 196 5V54H0Z" fill="url(#area-fill)" />
            <path class="line" d="M0 43 33 27 66 34 100 15 133 25 166 10 196 5" pathLength="1" stroke="currentColor" stroke-width="2.5" fill="none" />
          </svg>
        </div>
        <div class="panel alerts">
          Overdue
          <strong>03</strong>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <div class="panel orders">
          <div class="row"><span>Order</span><span>Owner</span><span>Status</span></div>
          <div v-for="order in assembly.orders" :key="order.id" class="row">
            <b>{{ order.id }}</b><span>{{ order.owner }}</span><span>{{ order.status }}</span>
          </div>
        </div>
      </div>
      <div v-for="(question, index) in assembly.questions" :key="question" class="note" :class="'note-' + index">
        <span>0{{ index + 1 }}</span>
        <em>{{ question }}</em>
      </div>
    </div>

    <div class="timeline">
      <div aria-hidden="true" class="labels">
        <span v-for="(name, index) in assembly.stages" :key="name">
          <b>0{{ index + 1 }}</b> {{ name }}
        </span>
      </div>
      <div class="track" aria-hidden="true"><i /></div>
      <button type="button" :aria-label="paused ? 'Play software animation' : 'Pause software animation'" @click="paused = !paused">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path :d="paused ? 'M4 2L14 8L4 14Z' : 'M3 2h3v12H3zm7 0h3v12h-3z'" />
        </svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.assembly {
  container-type: inline-size;
  min-width: 0;
  width: min(100%, 510px);
  justify-self: center;
  --loop: 15s ease-in-out infinite both;
  --surface: #fffdf7;
}
.stage {
  /* Keep the paper mockup legible against either page background. */
  --paper: #f6f4ed;
  --ink: #182625;
  --muted: #52605e;
  --line: #c9d0c9;
  --accent: #00695e;
  color: var(--ink);
  position: relative;
  height: 88cqw;
  perspective: 220cqw;
  isolation: isolate;
}
.desk {
  position: absolute;
  inset: 10% 5%;
  transform-style: preserve-3d;
  animation: assemble var(--loop);
}
.frame, .panel, .note {
  position: absolute;
  border: 1px solid #fff;
  border-radius: 2.6cqw;
  box-shadow: 0 .5cqw .2cqw #b4a998, 0 2cqw 4cqw -1cqw #49311c38;
}
.frame {
  inset: 0;
  animation: reveal var(--loop);
  background: linear-gradient(140deg, #fffc, #f1efe6f5);
  backdrop-filter: blur(9px);
  box-shadow: 0 1cqw 0 #bab4a5, 0 1.45cqw 0 #979281, 0 6cqw 9cqw -3cqw #4d372858;
  overflow: hidden;
}
.bar {
  height: 15%;
  display: flex;
  align-items: center;
  gap: 1.1cqw;
  padding: 0 4%;
  border-bottom: 1px solid var(--line);
  font-size: 3cqw;
}
.bar i { background: #c9c6ba; width: 1.4cqw; aspect-ratio: 1; border-radius: 50% }
.bar i:first-child { background: var(--accent) }
.bar b { margin-left: 4%; font-weight: 600 }
.bar span {
  margin-left: auto;
  color: #427358;
  font-size: 2.5cqw;
  animation: live var(--loop);
}
.bar span::before {
  content: '';
  display: inline-block;
  vertical-align: middle;
  width: 1.4cqw;
  height: 1.4cqw;
  border-radius: 50%;
  background: #639779;
  margin-right: 1.3cqw;
  box-shadow: 0 0 2cqw #639779;
}
aside {
  position: absolute;
  inset: 15% auto 0 0;
  width: 13%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5.5cqw;
  padding-top: 5cqw;
  background: var(--ink);
  color: var(--paper);
  animation: navigation var(--loop);
}
aside svg { width: 4cqw }
aside svg:not(:first-child) { fill: none; stroke: currentColor; stroke-width: 1.7; opacity: .65 }
.graph { left: 17%; top: 20%; width: 47%; height: 33% }
.alerts { left: 68%; top: 20%; width: 28%; height: 33% }
.orders { left: 17%; top: 58%; width: 79%; height: 37% }
.slot {
  position: absolute;
  border-radius: 2cqw;
  border: 1px dashed #908a79;
  display: grid;
  align-content: space-around;
  padding: 2.5cqw;
  animation: plan var(--loop);
}
.slot i { height: 1.5cqw; background: #dcd9cf; border-radius: 2cqw }
.slot i:first-child { width: 54% }
.panel {
  background: var(--surface);
  font-size: 2.7cqw;
  padding: 2.6cqw;
  font-weight: 550;
  animation: graph var(--loop);
}
.panel strong { font-size: 7cqw; font-weight: 550; letter-spacing: -.4cqw }
.panel svg { position: absolute; width: 87%; left: 6%; bottom: 6%; height: 39%; color: var(--accent) }
.graph small { float: right; font-size: 2.1cqw; color: var(--muted); font-weight: 400 }
.line { stroke-dasharray: 1; animation: trace var(--loop) }
.area { animation: shade var(--loop) }
.panel.alerts {
  background: linear-gradient(130deg, #238477, var(--accent));
  color: white;
  border-color: #ffdfcc80;
  animation-name: alerts;
}
.alerts strong { display: block }
.alerts svg { width: 23%; color: #fff9; bottom: 7%; left: auto; right: 10% }
.panel.orders { animation-name: orders; padding-block: 1.1cqw }
.row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  align-items: center;
  height: 25%;
  font-size: 2.45cqw;
  font-weight: 450;
}
.row:first-child { color: var(--muted); font-size: 2.2cqw }
.row:not(:first-child) { border-top: 1px solid #ebe8dd }
.row b { font-weight: 550 }
.row span:last-child { justify-self: end }
.row:not(:first-child) span:last-child {
  padding: .28cqw 1.6cqw;
  border-radius: 4cqw;
  font-size: 2.1cqw;
  background: #f8e4db;
  color: #943e22;
}
.row:nth-child(3) span:last-child { color: #705124; background: #f8edce }
.row:nth-child(4) span:last-child { color: #34644a; background: #e0eee4 }
.note {
  width: 49%;
  aspect-ratio: 1.64;
  padding: 3cqw 4cqw;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(140deg, #fffdf6, #f8f3e5);
  border-radius: 1cqw;
  transform: rotateZ(var(--angle)) rotateY(-9deg);
  animation: gather var(--loop);
}
.note::before {
  content: '';
  position: absolute;
  width: 3cqw;
  aspect-ratio: 1;
  top: 3cqw;
  right: 3cqw;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 20%, #73cfbb, var(--accent) 65%);
  box-shadow: 0 .5cqw .7cqw #65271240;
}
.note span { font-size: 2.6cqw; color: var(--accent); letter-spacing: .2em }
.note em { font-size: 4.8cqw; line-height: 1.1; letter-spacing: -.12cqw }
.note-0 { top: 6%; left: 5%; --angle: -8deg; --tx: 15%; --ty: 45% }
.note-1 { top: 30%; right: 2%; --angle: 8deg; --tx: 4%; --ty: -18% }
.note-2 { top: 59%; left: 13%; --angle: -4deg; --tx: 28%; --ty: -11% }
.timeline {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4cqw auto 0;
  width: 90%;
  font-size: 12px;
}
.labels { display: grid; width: 10em }
.labels span { grid-area: 1/1; animation: discovery var(--loop); opacity: 0 }
.labels b { font-weight: 600; color: var(--accent); margin-right: .4em }
.labels span:nth-child(2) { animation-name: planning }
.labels span:nth-child(3) { animation-name: development }
.labels span:nth-child(4) { animation-name: delivery }
.track { flex: 1; height: 2px; background: var(--line) }
.track i { display: block; height: 100%; background: var(--accent); transform-origin: left; animation: progress 15s linear infinite }
.timeline button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--paper);
  border: 1px solid var(--line);
}
.timeline button:hover { color: var(--accent); border-color: currentColor }
.paused * { animation-play-state: paused !important }

@keyframes gather {
  0%, 14%, 100% { opacity: 1; transform: rotateZ(var(--angle)) rotateY(-9deg) }
  24%, 91% { opacity: 0; transform: translate(var(--tx), var(--ty)) translateZ(-18cqw) scale(.55) }
  94% { opacity: 0; transform: translateY(5cqw) rotateZ(var(--angle)) }
}
/* Fade the frame separately so opacity never flattens the 3D panel stack. */
@keyframes reveal {
  0%, 16%, 96%, 100% { opacity: 0 }
  25%, 90% { opacity: 1 }
}
@keyframes assemble {
  0%, 16%, 100% { transform: rotateX(28deg) rotateY(-18deg) translateZ(-30cqw) }
  25%, 36% { transform: rotateX(9deg) rotateY(-9deg) rotateZ(-2deg) }
  50%, 62% { transform: rotateX(18deg) rotateY(-22deg) rotateZ(3deg) scale(.9) }
  73%, 90% { transform: rotateX(6deg) rotateY(-10deg) rotateZ(-2deg) }
  96% { transform: translateZ(-12cqw) }
}
@keyframes plan {
  0%, 23%, 67%, 100% { opacity: 0 }
  31%, 61% { opacity: 1 }
}
@keyframes navigation {
  0%, 31% { transform: translateX(-102%) }
  40%, 100% { transform: translateX(0) }
}
@keyframes graph {
  0%, 37% { opacity: 0; transform: translate3d(-12cqw, -5cqw, 30cqw) rotateX(18deg) }
  46%, 59% { opacity: 1; transform: translateZ(19cqw) }
  68%, 90% { opacity: 1; transform: translateZ(1.5cqw) }
  95%, 100% { opacity: 0; transform: translateZ(1.5cqw) }
}
@keyframes alerts {
  0%, 44% { opacity: 0; transform: translate3d(10cqw, -6cqw, 16cqw) rotateY(18deg) }
  52%, 61% { opacity: 1; transform: translateZ(11cqw) }
  69%, 90% { opacity: 1; transform: translateZ(1.5cqw) }
  95%, 100% { opacity: 0; transform: translateZ(1.5cqw) }
}
@keyframes orders {
  0%, 50% { opacity: 0; transform: translate3d(0, 10cqw, 15cqw) rotateX(-15deg) }
  58%, 63% { opacity: 1; transform: translateZ(8cqw) }
  71%, 90% { opacity: 1; transform: translateZ(1.5cqw) }
  95%, 100% { opacity: 0; transform: translateZ(1.5cqw) }
}
@keyframes trace {
  0%, 46% { stroke-dashoffset: 1 }
  60%, 100% { stroke-dashoffset: 0 }
}
@keyframes shade {
  0%, 54% { opacity: 0 }
  62%, 100% { opacity: 1 }
}
@keyframes live {
  0%, 70% { opacity: 0 }
  74%, 100% { opacity: 1 }
}
@keyframes discovery { 0%, 18%, 100% { opacity: 1 } 20%, 96% { opacity: 0 } }
@keyframes planning { 0%, 20%, 40%, 100% { opacity: 0 } 22%, 38% { opacity: 1 } }
@keyframes development { 0%, 40%, 71%, 100% { opacity: 0 } 42%, 69% { opacity: 1 } }
@keyframes delivery { 0%, 71%, 96%, 100% { opacity: 0 } 73%, 94% { opacity: 1 } }
@keyframes progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@media (prefers-reduced-motion: reduce) {
  .timeline, .note, .slot { display: none }
  .desk { transform: rotateX(6deg) rotateY(-10deg) rotateZ(-2deg) }
  .panel { transform: translateZ(1.5cqw) }
}
</style>
