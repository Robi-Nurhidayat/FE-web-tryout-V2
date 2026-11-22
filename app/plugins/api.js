import { isTokenExpired } from '~/composables/useAuthUser'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const auth = useAuthUser()
  const router = useRouter()

  let isRedirecting = false

  const api = $fetch.create({
    baseURL: config.public.apiBaseUrl,

    onRequest({ options }) {
      const headers = new Headers(options.headers || {})

      headers.set('ngrok-skip-browser-warning', 'true')

      let token = auth.authToken.value

      // Token sudah kedaluwarsa → hapus, jangan dikirim
      if (token && isTokenExpired(token)) {
        auth.clearAuth()
        token = null
      }

      // ✅ Kirim token RAW tanpa Bearer (sesuai backend)
      if (token) {
        headers.set('Authorization', token)
        options.hadAuthToken = true
      }

      const method = String(options.method || 'GET').toUpperCase()

      if (
        method !== 'GET'
        && !(options.body instanceof FormData)
        && !headers.has('Content-Type')
      ) {
        headers.set('Content-Type', 'application/json')
      }

      options.headers = headers
    },

    onResponseError({ response, options }) {
      if (import.meta.dev) {
        console.error('❌ Error API:', response.status, response._data)
      }

      // Sesi habis / token tidak valid.
      // Hanya jika request memang membawa token, supaya tamu yang membuka
      // halaman publik tidak tiba-tiba dilempar ke halaman login.
      if (response.status === 401 && options.hadAuthToken) {
        auth.clearAuth()

        const current = router.currentRoute.value

        if (!isRedirecting && !current.path.startsWith('/auth')) {
          isRedirecting = true

          Promise.resolve(
            nuxtApp.runWithContext(() =>
              navigateTo({
                path: '/auth/sign-in',
                query: { redirect: current.fullPath }
              })
            )
          ).finally(() => {
            isRedirecting = false
          })
        }
      }
    }
  })

  return { provide: { api } }
})