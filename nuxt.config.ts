// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxtjs/color-mode'],
  ssr: false,
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:9000',
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || ''
    }
  },

  // ✅ Ikon Nuxt UI di-bundle ke aplikasi (tidak diambil dari api.iconify.design)
  // Butuh: npm install -D @iconify-json/lucide
    // ✅ Semua ikon dari bundle sendiri, TIDAK PERNAH diambil dari api.iconify.design
  icon: {
    provider: 'none',        // jangan ambil ikon dari server mana pun
    fallbackToApi: false,    // kalau ikon tidak ada di bundle, jangan cari ke internet
    clientBundle: {
      scan: true,            // ikon yang Anda tulis di kode (i-heroicons-..., i-lucide-...)
      // Ikon bawaan komponen Nuxt UI yang tidak terpindai otomatis
      icons: [
        'lucide:x',
        'lucide:check',
        'lucide:loader-circle',
        'lucide:chevron-down',
        'lucide:chevron-up',
        'lucide:chevron-left',
        'lucide:chevron-right',
        'lucide:circle-check',
        'lucide:circle-x',
        'lucide:circle-alert',
        'lucide:info',
        'lucide:triangle-alert',
        'lucide:eye',
        'lucide:eye-off',
        'lucide:search'
      ]
    }
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: true,
      proxy: {}
    }
  },

  app: {
    head: {
      title: 'Nyoba ASN',
      link: [
        {
          rel: 'icon',
          type: 'image/png',
          href: '/nyobaasn.png'
        }
      ]
    }
  }
});