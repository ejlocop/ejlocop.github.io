const measurementId = 'G-9BG1M2TEPQ'

export default defineNuxtConfig({
  compatibilityDate: '2026-10-28',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      script: process.env.NODE_ENV === 'production' ? [
        { async: true, src: 'https://www.googletagmanager.com/gtm.js?id=GTM-M5WBST2Q' },
        { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${measurementId}` },
        {
          innerHTML: `
            window.dataLayer = window.dataLayer || []
            function gtag() { window.dataLayer.push(arguments) }
            gtag('js', new Date())
            gtag('config', '${measurementId}', {
              allow_google_signals: false,
              allow_ad_personalization_signals: false
            })
          `,
        },
      ] : [],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
