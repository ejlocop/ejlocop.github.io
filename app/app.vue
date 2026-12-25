<script setup lang="ts">
import { portfolio } from './data/portfolio'
import HeroLandscape from './components/HeroLandscape.vue'
import type { Project } from './types/portfolio.ts'

const selectedProject = ref<Project | null>(null)
const projectDialog = ref<HTMLDialogElement>()
const year = new Date().getFullYear()
const lightTheme = ref(false)

// Restore the palette before first paint, including on statically generated pages.
useHead({
  script: [{
    innerHTML: `try {
      if (localStorage.getItem('portfolio-theme') === 'light') document.documentElement.dataset.theme = 'light'
    } catch {}`,
  }],
  meta: [{ name: 'theme-color', content: () => lightTheme.value ? '#f6f4ed' : '#151b1c' }],
})

onMounted(() => {
  lightTheme.value = document.documentElement.dataset.theme === 'light'
})

function toggleTheme() {
  lightTheme.value = !lightTheme.value
  const theme = lightTheme.value ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem('portfolio-theme', theme)
  } catch {
    // The switch still works when browser storage is disabled.
  }
}

useSeoMeta({
  title: `${portfolio.name} — ${portfolio.role}`,
  description: portfolio.intro,
  ogTitle: `${portfolio.name} — ${portfolio.role}`,
  ogDescription: portfolio.intro,
  ogType: 'website',
  robots: portfolio.projects.every(project => project.draft) ? 'noindex, nofollow' : 'index, follow',
})

async function openProject(project: Project) {
  selectedProject.value = project
  await nextTick()
  projectDialog.value?.showModal()
}

function closeProject() {
  projectDialog.value?.close()
}

function onBackdropClick(event: MouseEvent) {
  if (event.target === projectDialog.value) {
    const bounds = projectDialog.value.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeProject()
  }
}
</script>

<template>
  <div>
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header shell">
      <a class="identity" href="#" aria-label="Back to top">
        <span class="identity-mark" aria-hidden="true">{{ portfolio.initials }}<span>↗</span></span>
        <span class="identity-name">{{ portfolio.name }}<small>{{ portfolio.role }}</small></span>
      </a>
      <nav aria-label="Main navigation">
        <a href="#work">Work <span>{{ String(portfolio.projects.length).padStart(2, '0') }}</span></a>
        <a href="#about">About</a>
        <a class="contact-nav" href="#contact">Let’s talk <span aria-hidden="true">↗</span></a>
        <button class="theme-toggle" type="button" aria-label="Light theme" :aria-pressed="lightTheme"
          :title="lightTheme ? 'Switch to dark theme' : 'Switch to light theme'" @click="toggleTheme">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
            <path v-if="lightTheme" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
            <g v-else>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
            </g>
          </svg>
        </button>
      </nav>
    </header>

    <main id="main">
      <section class="hero" aria-labelledby="hero-title">
        <HeroLandscape :light-theme="lightTheme" />
        <div class="shell">
          <div class="hero-meta"><p><span class="status-dot" /> {{ portfolio.availability }}</p><span class="edition">Personal portfolio / {{ year }}</span></div>
          <div class="hero-layout">
            <div class="hero-copy">
              <h1 id="hero-title">{{ portfolio.headline[0] }}<br><em>{{ portfolio.headline[1] }}</em></h1>
              <p class="intro">{{ portfolio.intro }}</p>
              <a class="text-link" href="#contact">{{ portfolio.consultationLink }} <span aria-hidden="true">↙</span></a>
            </div>
            <SoftwareAssembly />
          </div>
          <div class="hero-bottom"><span>Selected client work</span><a href="#work" aria-label="Scroll to selected work">Scroll to explore <span aria-hidden="true">↓</span></a></div>
        </div>
      </section>

      <section id="work" class="work-section shell" aria-labelledby="work-title">
        <div class="section-heading"><div><p class="eyebrow">01 / Selected work</p><h2 id="work-title">{{ portfolio.workHeading[0] }}<br>{{ portfolio.workHeading[1] }}</h2></div><p class="section-aside">{{ portfolio.workIntro }}</p></div>
        <ProjectCarousel :projects="portfolio.projects" @open="openProject" />
      </section>

      <section id="about" class="about-section" aria-labelledby="about-title">
        <div class="shell about-layout">
          <div>
            <p class="eyebrow">02 / Behind the work</p>
            <h2 id="about-title">The person<br><em>in the process.</em></h2>
            <AboutGallery />
          </div>
          <div class="about-copy"><p v-for="paragraph in portfolio.about" :key="paragraph">{{ paragraph }}</p><div class="capabilities"><h3>How I can help</h3><ul><li v-for="(skill, index) in portfolio.capabilities" :key="skill"><span>{{ String(index + 1).padStart(2, '0') }}</span>{{ skill }}</li></ul></div></div>
          <a v-if="portfolio.resumeUrl" class="text-link" :href="portfolio.resumeUrl" target="_blank" rel="noopener noreferrer">View my résumé <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section v-if="portfolio.experience.length" class="experience-section shell" aria-labelledby="experience-title">
        <p class="eyebrow">03 / Along the way</p><h2 id="experience-title">Experience.</h2>
        <article v-for="job in portfolio.experience" :key="`${job.company}-${job.period}`" class="experience-row"><span>{{ job.period }}</span><div><h3>{{ job.role }}</h3><p>{{ job.company }}</p></div><p>{{ job.description }}</p></article>
      </section>

      <section id="contact" class="contact-section shell" aria-labelledby="contact-title">
        <div class="contact-top"><p class="eyebrow">{{ portfolio.experience.length ? '04' : '03' }} / What’s next</p><span aria-hidden="true">↙</span></div>
        <h2 id="contact-title">{{ portfolio.contactHeading[0] }}<br><em>{{ portfolio.contactHeading[1] }}</em></h2>
        <div class="contact-bottom">
          <p>{{ portfolio.contactPrompt }}</p>
          <div class="contact-options">
            <a v-for="link in portfolio.contacts" :key="link.href" :href="link.href"
              :target="link.href.startsWith('https:') ? '_blank' : undefined" rel="noopener noreferrer">
              <span>{{ link.label }}</span>{{ link.value }} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer shell">
      <span>© {{ year }} {{ portfolio.name }}</span>
      <div class="social-links">
        <a v-for="link in portfolio.links" :key="link.href" :href="link.href"
          :target="link.href.startsWith('https:') ? '_blank' : undefined" rel="noopener noreferrer">
          {{ link.label }} <span aria-hidden="true">↗</span>
        </a>
      </div>
      <a href="#">Back to top ↑</a>
    </footer>

    <dialog ref="projectDialog" class="project-dialog" aria-labelledby="dialog-title" @click="onBackdropClick" @close="selectedProject = null">
      <template v-if="selectedProject">
        <div class="dialog-header">
          <p class="eyebrow">{{ selectedProject.draft ? 'Case study placeholder' : selectedProject.category }}</p>
          <button class="dialog-close" aria-label="Close project" @click="closeProject">×</button>
        </div>
        <h2 id="dialog-title">{{ selectedProject.title }}</h2>
        <p class="dialog-summary">{{ selectedProject.summary }}</p>
        <p v-if="selectedProject.draft" class="draft-note">This is a placeholder for a real project. The full story will appear here once the portfolio is updated.</p>
        <dl>
          <div><dt>My role</dt><dd>{{ selectedProject.role }}</dd></div>
          <div v-if="selectedProject.techStack.length">
            <dt>Tech stack</dt>
            <dd>{{ selectedProject.techStack.join(' · ') }}</dd>
          </div>
          <div><dt>The challenge</dt><dd>{{ selectedProject.challenge }}</dd></div>
          <div><dt>The approach</dt><dd>{{ selectedProject.approach }}</dd></div>
          <div><dt>The outcome</dt><dd>{{ selectedProject.outcome }}</dd></div>
        </dl>
        <div class="project-links">
          <a v-if="selectedProject.href" class="text-link" :href="selectedProject.href" target="_blank" rel="noopener noreferrer">Visit project <span aria-hidden="true">↗</span></a>
          <a v-if="selectedProject.demoUrl" class="text-link" :href="selectedProject.demoUrl" target="_blank" rel="noopener noreferrer">Try the demo <span aria-hidden="true">↗</span></a>
        </div>
      </template>
    </dialog>
  </div>
</template>
