// composables/useAuthUser.js

// Semua cookie auth WAJIB memakai opsi yang sama (terutama path: '/').
// Cookie tanpa path akan tersimpan di path halaman saat itu (misalnya /tryout),
// sehingga muncul cookie ganda dan token lama ikut terbaca.
const COOKIE_OPTIONS = {
  path: '/',
  sameSite: 'lax',
  // Disamakan dengan masa berlaku JWT di backend (JWT_EXPIRATION = 24 jam).
  // Status login tetap dicek dari tanggal kedaluwarsa di dalam token.
  maxAge: 60 * 60 * 24
}

const AUTH_COOKIE_NAMES = ['auth_token', 'auth_user']

/**
 * Membaca waktu kedaluwarsa (exp) dari JWT, dalam milidetik.
 * Mengembalikan null jika token tidak bisa dibaca atau tidak punya exp.
 */
export const getTokenExpiry = (token) => {
  if (!token || typeof token !== 'string') return null

  const parts = token.replace(/^Bearer\s+/i, '').trim().split('.')
  if (parts.length !== 3) return null

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const payload = JSON.parse(atob(padded))

    return typeof payload.exp === 'number' ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

/**
 * true jika token sudah kedaluwarsa.
 * Dianggap habis 30 detik lebih awal agar tidak gagal di tengah request.
 * Token tanpa exp dibiarkan, backend yang akan menilai (401 jika tidak valid).
 */
export const isTokenExpired = (token) => {
  const expiry = getTokenExpiry(token)
  if (expiry === null) return false
  return Date.now() >= expiry - 30_000
}

/**
 * Menghapus cookie auth "nyasar" yang dulu tersimpan di path selain '/'
 * (misalnya /tryout, /pembahasan/xxx). Cookie di path '/' tidak disentuh.
 */
export const purgeStaleCookiePaths = () => {
  if (!import.meta.client) return

  const segments = window.location.pathname.split('/').filter(Boolean)
  const paths = []
  let current = ''

  for (const segment of segments) {
    current += `/${segment}`
    paths.push(current, `${current}/`)
  }

  for (const name of AUTH_COOKIE_NAMES) {
    for (const path of paths) {
      document.cookie = `${name}=; Max-Age=0; path=${path}`
    }
  }
}

export const useAuthUser = () => {
  // Tempat penyimpanan permanen (bertahan setelah browser ditutup)
  const tokenCookie = useCookie('auth_token', COOKIE_OPTIONS)
  const userCookie = useCookie('auth_user', COOKIE_OPTIONS)

  // Satu sumber kebenaran di dalam aplikasi (dipakai header, middleware, $api)
  const authToken = useState('auth_token_state', () => tokenCookie.value || null)
  const user = useState('auth_user', () => userCookie.value || null)

  // Hapus semua data login TANPA pindah halaman
  const clearAuth = () => {
    authToken.value = null
    user.value = null
    tokenCookie.value = null
    userCookie.value = null
    purgeStaleCookiePaths()
  }

  // Simpan data login baru (sekaligus membersihkan sisa cookie lama)
  const setAuthUser = (userData, token) => {
    purgeStaleCookiePaths()

    authToken.value = token
    user.value = userData
    tokenCookie.value = token
    userCookie.value = userData
  }

  // Logout: hapus semua lalu reload ke beranda
  const logout = () => {
    clearAuth()

    return navigateTo('/', {
      replace: true,
      external: true
    })
  }

  // Login = ada user + ada token + token belum kedaluwarsa
  const isLoggedIn = computed(() => {
    const hasUser = user.value !== null && user.value !== undefined
    const hasToken = !!authToken.value

    return hasUser && hasToken && !isTokenExpired(authToken.value)
  })

  const userRole = computed(() => {
    if (!isLoggedIn.value) return 'GUEST'
    return user.value?.role || 'GUEST'
  })

  return {
    user,
    authToken,
    isLoggedIn,
    setAuthUser,
    clearAuth,
    logout,
    userRole
  }
}