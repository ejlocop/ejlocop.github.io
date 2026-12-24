export default defineNuxtConfig({
  compatibilityDate: '2026-10-28',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      script: process.env.NODE_ENV === 'production' ? [
        { async: true, src: 'https://www.googletagmanager.com/gtm.js?id=GTM-M5WBST2Q' },
        {
          innerHTML: `
            window.dataLayer = window.dataLayer || []
            function gtag() { window.dataLayer.push(arguments) }
            gtag('js', new Date())
          `,
        },
      ] : [],
      meta: [{ name: 'theme-color', content: '#f3f1e9' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
