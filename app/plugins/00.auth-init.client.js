// plugins/00.auth-init.client.js
import { isTokenExpired, purgeStaleCookiePaths } from '~/composables/useAuthUser'

export default defineNuxtPlugin(() => {
  const auth = useAuthUser()
  const router = useRouter()

  // 1. Hapus sisa cookie lama di path selain '/'
  purgeStaleCookiePaths()

  const token = auth.authToken.value
  const user = auth.user.value

  // 2. Token mati, atau data tidak lengkap → anggap belum login
  if ((token && isTokenExpired(token)) || (token && !user) || (!token && user)) {
    auth.clearAuth()
  }

  // 3. Setiap pindah halaman, bersihkan cookie nyasar di path halaman itu
  router.afterEach(() => {
    purgeStaleCookiePaths()
  })
})