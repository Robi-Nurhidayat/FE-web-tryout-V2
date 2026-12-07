<script setup>
import { ref, computed, unref, watch, onMounted, onUnmounted } from 'vue'

// Layout dan SEO Meta
definePageMeta({
  layout: 'landing'
})

// ✨ SEO: Metadata untuk Landing Page Utama ✨
useSeoMeta({
  title: 'Tryout CPNS 2026 Simulasi CAT',
  description: 'Latihan tryout CPNS 2026 dengan simulasi CAT. Tryout SKD gratis, tryout SKB sesuai formasi, lengkap dengan pembahasan dan ranking.',
})

const { $api } = useNuxtApp()
const { isLoggedIn } = useAuthUser()

// ✅ Tombol menyesuaikan status login
const loggedIn = computed(() => !!unref(isLoggedIn))
const primaryLink = computed(() => (loggedIn.value ? '/my-packets' : '/auth/sign-up'))
const primaryLabel = computed(() => (loggedIn.value ? 'Lanjutkan Latihan' : 'Coba Tryout SKD Gratis'))
const skdLink = computed(() => (loggedIn.value ? '/paket' : '/auth/sign-up'))
const finalCtaLabel = computed(() => (loggedIn.value ? 'Lanjutkan Latihan 🚀' : 'Daftar Gratis Sekarang 🚀'))

// ✅ FETCH DATA POSISI (FORMASI) DARI API (tidak diubah)
const { data: positionsResponse } = await useAsyncData('positions-landing', () =>
  $api('/api/v1/positions')
)

// ✅ Format data dari API dengan 1 icon standar
const rawFormasi = computed(() => {
  const positions = positionsResponse.value?.data || []
  return positions.map(pos => ({
    name: pos.title,
    icon: '💼'
  }))
})

const totalFormasi = computed(() => rawFormasi.value.length)

// ✅ BAGI DUA DATA FORMASI UNTUK 2 MARQUEE
const formasiBarisAtas = computed(() => {
  const half = Math.ceil(rawFormasi.value.length / 2)
  return rawFormasi.value.slice(0, half)
})

const formasiBarisBawah = computed(() => {
  const half = Math.ceil(rawFormasi.value.length / 2)
  return rawFormasi.value.slice(half)
})

// Features
const features = [
  {
    icon: '💻',
    title: 'Simulasi CAT',
    description: 'Latihan mengerjakan soal dengan tampilan dan timer seperti ujian CAT.',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
    iconColor: 'text-blue-600 bg-blue-100'
  },
  {
    icon: '🏆',
    title: 'Ranking Nasional',
    description: 'Lihat peringkatmu dibandingkan peserta lain dari seluruh Indonesia.',
    bgColor: 'bg-orange-50 hover:bg-orange-100',
    iconColor: 'text-orange-600 bg-orange-100'
  },
  {
    icon: '📊',
    title: 'Riwayat Pengerjaan',
    description: 'Lihat kembali hasil, pembahasan, dan perkembangan nilai dari setiap latihan.',
    bgColor: 'bg-emerald-50 hover:bg-emerald-100',
    iconColor: 'text-emerald-600 bg-emerald-100'
  },
  {
    icon: '📱',
    title: 'Akses Fleksibel',
    description: 'Kerjakan tryout kapan saja melalui komputer maupun HP.',
    bgColor: 'bg-purple-50 hover:bg-purple-100',
    iconColor: 'text-purple-600 bg-purple-100'
  }
]

const catPoints = [
  { icon: '⏱️', title: 'Timer berjalan mundur', text: 'Biasakan diri mengatur waktu sesuai durasi ujian.' },
  { icon: '💾', title: 'Simpan & Lanjut', text: 'Jawaban tersimpan setelah kamu klik Simpan & Lanjut, seperti alur ujian CAT.' },
  { icon: '🔢', title: 'Navigasi nomor soal', text: 'Pindah ke nomor soal mana pun dengan cepat.' },
  { icon: '📝', title: 'Skor & pembahasan', text: 'Langsung lihat nilai dan pembahasan setelah selesai.' }
]

// ==========================================
// ✅ BARU: MINI TRYOUT INTERAKTIF
// ==========================================
const MINI_DURATION = 180 // detik

const miniQuestions = [
  {
    id: 1,
    category: 'TWK',
    type: 'benar',
    text: 'Setelah perubahan UUD NRI Tahun 1945, Pasal 1 ayat (2) menyatakan kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar. Makna rumusan tersebut adalah …',
    options: [
      { key: 'A', text: 'MPR tetap menjadi satu-satunya lembaga pelaksana kedaulatan rakyat' },
      { key: 'B', text: 'Kedaulatan rakyat dijalankan oleh lembaga-lembaga negara sesuai kewenangan yang diatur UUD' },
      { key: 'C', text: 'Presiden memegang kedaulatan tertinggi karena dipilih langsung oleh rakyat' },
      { key: 'D', text: 'DPR berwenang menentukan cara pelaksanaan kedaulatan rakyat' },
      { key: 'E', text: 'Kedaulatan rakyat hanya dijalankan melalui pemilihan umum' }
    ],
    answer: 'B',
    explanation: 'Sebelum perubahan, Pasal 1 ayat (2) menyebut kedaulatan dilakukan sepenuhnya oleh MPR. Melalui Perubahan Ketiga (2001), rumusannya menjadi "dilaksanakan menurut Undang-Undang Dasar". Artinya MPR bukan lagi lembaga tertinggi, dan kedaulatan dijalankan oleh lembaga-lembaga negara sesuai kewenangan yang diberikan UUD.'
  },
  {
    id: 2,
    category: 'TIU',
    type: 'benar',
    text: 'Semua peserta yang lulus SKD mengikuti SKB. Sebagian peserta SKB berasal dari luar daerah. Tidak ada peserta dari luar daerah yang membawa kendaraan. Kesimpulan yang tepat adalah …',
    options: [
      { key: 'A', text: 'Semua peserta SKB tidak membawa kendaraan' },
      { key: 'B', text: 'Sebagian peserta yang lulus SKD membawa kendaraan' },
      { key: 'C', text: 'Tidak ada peserta SKB yang membawa kendaraan' },
      { key: 'D', text: 'Semua peserta dari luar daerah tidak lulus SKD' },
      { key: 'E', text: 'Sebagian peserta SKB tidak membawa kendaraan' }
    ],
    answer: 'E',
    explanation: 'Ada sebagian peserta SKB yang berasal dari luar daerah, dan semua peserta dari luar daerah tidak membawa kendaraan. Jadi pasti ada sebagian peserta SKB yang tidak membawa kendaraan. Pilihan lain tidak dapat dipastikan dari premis yang tersedia.'
  },
  {
    id: 3,
    category: 'TKP',
    type: 'tkp',
    text: 'Kantormu mulai memakai aplikasi baru yang belum kamu kuasai, sementara laporan bulanan yang harus dibuat dengan aplikasi itu wajib selesai lusa. Sikapmu adalah …',
    options: [
      { key: 'A', text: 'Mempelajari panduan sambil mengerjakan laporan, lalu bertanya kepada rekan yang sudah mahir bila ada kendala' },
      { key: 'B', text: 'Mengerjakan laporan dengan cara lama dulu, lalu mempelajari aplikasi setelah tenggat lewat' },
      { key: 'C', text: 'Meminta atasan menunda penggunaan aplikasi sampai laporan selesai' },
      { key: 'D', text: 'Meminta rekan yang sudah mahir mengerjakan bagian laporan yang memakai aplikasi' },
      { key: 'E', text: 'Mempelajari aplikasi sampai benar-benar mahir dulu, baru mengerjakan laporan meski waktunya mepet' }
    ],
    points: { A: 5, B: 3, C: 2, D: 1, E: 4 },
    answer: 'A',
    explanation: 'Pilihan terbaik menunjukkan kemauan beradaptasi dengan teknologi baru tanpa mengorbankan tenggat: belajar sambil bekerja dan memanfaatkan bantuan rekan secukupnya. Di TKP setiap opsi punya poin 1–5, jadi tidak ada jawaban yang bernilai nol.'
  }
]

const miniIndex = ref(0)
const miniTemp = ref('')
const miniSaved = ref({})
const miniFinished = ref(false)
const miniStarted = ref(false)
const miniTime = ref(MINI_DURATION)
const showMiniHint = ref(false)
let miniTimerId = null

const miniCurrent = computed(() => miniQuestions[miniIndex.value])
const miniIsLast = computed(() => miniIndex.value === miniQuestions.length - 1)
const miniSavedCount = computed(() => Object.keys(miniSaved.value).length)

const miniCurrentSaved = computed(() => miniSaved.value[miniCurrent.value.id] || '')
const miniIsUnsaved = computed(() => !!miniTemp.value && miniTemp.value !== miniCurrentSaved.value)
const miniIsSaved = computed(() => !!miniCurrentSaved.value && miniTemp.value === miniCurrentSaved.value)

const miniTimeText = computed(() => {
  const t = miniTime.value
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
})

const startMini = () => {
  miniStarted.value = true
  miniTimerId = setInterval(() => {
    if (miniTime.value > 1) {
      miniTime.value--
    } else {
      miniTime.value = 0
      finishMini()
    }
  }, 1000)
}

const finishMini = () => {
  if (miniTimerId) clearInterval(miniTimerId)
  miniTimerId = null
  miniFinished.value = true
}

// Timer mulai saat pengunjung memilih jawaban pertama
watch(miniTemp, (value) => {
  if (!value) return
  showMiniHint.value = false
  if (!miniStarted.value && !miniFinished.value) startMini()
})

const goToMini = (index) => {
  miniIndex.value = index
  miniTemp.value = miniSaved.value[miniQuestions[index].id] || ''
  showMiniHint.value = false
}

const prevMini = () => {
  if (miniIndex.value > 0) goToMini(miniIndex.value - 1)
}

const saveMini = () => {
  if (!miniTemp.value) {
    showMiniHint.value = true
    return
  }

  miniSaved.value = { ...miniSaved.value, [miniCurrent.value.id]: miniTemp.value }

  if (miniIsLast.value) {
    finishMini()
  } else {
    goToMini(miniIndex.value + 1)
  }
}

const resetMini = () => {
  if (miniTimerId) clearInterval(miniTimerId)
  miniTimerId = null
  miniIndex.value = 0
  miniTemp.value = ''
  miniSaved.value = {}
  miniFinished.value = false
  miniStarted.value = false
  miniTime.value = MINI_DURATION
  showMiniHint.value = false
}

const miniGridClass = (q, i) => {
  const active = i === miniIndex.value
  const saved = !!miniSaved.value[q.id]
  if (saved && active) return 'bg-emerald-500 text-white border-emerald-500 ring-2 ring-blue-500 ring-offset-2'
  if (saved) return 'bg-emerald-500 text-white border-emerald-500'
  if (active) return 'bg-white text-blue-600 border-blue-500 ring-2 ring-blue-200'
  return 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
}

const miniResults = computed(() => miniQuestions.map(q => {
  const userKey = miniSaved.value[q.id] || null
  const userText = q.options.find(o => o.key === userKey)?.text || null
  const answerText = q.options.find(o => o.key === q.answer)?.text || ''
  const point = !userKey ? 0 : q.type === 'tkp' ? q.points[userKey] : (userKey === q.answer ? 5 : 0)
  return { ...q, userKey, userText, answerText, point, isBest: point === 5 }
}))

const miniScore = computed(() => miniResults.value.reduce((sum, r) => sum + r.point, 0))
const miniMax = miniQuestions.length * 5

const miniMessage = computed(() => {
  if (miniScore.value >= 13) return 'Mantap! Dasarmu sudah kuat. 🎉'
  if (miniScore.value >= 8) return 'Lumayan! Tinggal diasah lagi. 💪'
  return 'Masih ada ruang untuk berkembang, yuk latihan! 📚'
})

const miniCtaLabel = computed(() => (loggedIn.value ? 'Kerjakan Tryout SKD Lengkap' : 'Coba Tryout SKD Lengkap Gratis'))

// ==========================================
// ✅ BARU: KALKULATOR NILAI AMBANG BATAS SKD
// Ganti angka di sini jika aturan baru terbit.
// ==========================================
const AMBANG_BATAS = {
  sumber: 'KepmenPANRB No. 321 Tahun 2024 untuk pelamar umum',
  totalMax: 550,
  items: [
    { key: 'twk', label: 'TWK', nama: 'Tes Wawasan Kebangsaan', min: 65, max: 150 },
    { key: 'tiu', label: 'TIU', nama: 'Tes Intelegensia Umum', min: 80, max: 175 },
    { key: 'tkp', label: 'TKP', nama: 'Tes Karakteristik Pribadi', min: 166, max: 225 }
  ]
}

const calc = ref({ twk: '', tiu: '', tkp: '' })

const toScore = (raw, max) => {
  if (raw === '' || raw === null || raw === undefined) return null
  const n = Number(raw)
  if (!Number.isFinite(n)) return null
  return Math.min(Math.max(Math.round(n), 0), max)
}

const calcItems = computed(() => AMBANG_BATAS.items.map(item => {
  const val = toScore(calc.value[item.key], item.max)
  const filled = val !== null
  return {
    ...item,
    val,
    filled,
    pass: filled && val >= item.min,
    gap: filled ? item.min - val : null,
    percent: filled ? (val / item.max) * 100 : 0,
    thresholdPercent: (item.min / item.max) * 100
  }
}))

const calcAnyFilled = computed(() => calcItems.value.some(i => i.filled))
const calcAllFilled = computed(() => calcItems.value.every(i => i.filled))
const calcAllPass = computed(() => calcAllFilled.value && calcItems.value.every(i => i.pass))
const calcFailedLabels = computed(() => calcItems.value.filter(i => i.filled && !i.pass).map(i => i.label).join(', '))
const calcTotal = computed(() => calcItems.value.reduce((sum, i) => sum + (i.val || 0), 0))

const clampCalc = (key, max) => {
  const v = toScore(calc.value[key], max)
  calc.value[key] = v === null ? '' : v
}

const resetCalc = () => {
  calc.value = { twk: '', tiu: '', tkp: '' }
}

// ==========================================
// ✅ BARU: TOMBOL CTA MENEMPEL DI HP
// ==========================================
const miniSectionRef = ref(null)
const calcSectionRef = ref(null)
const scrolledPastHero = ref(false)
const nearBottom = ref(false)
const interactiveInView = ref({ mini: false, calc: false })
let sectionObserver = null

const handleScroll = () => {
  const y = window.scrollY
  scrolledPastHero.value = y > 600
  nearBottom.value = window.innerHeight + y >= document.documentElement.scrollHeight - 400
}

const showStickyCta = computed(() =>
  scrolledPastHero.value &&
  !nearBottom.value &&
  !interactiveInView.value.mini &&
  !interactiveInView.value.calc
)

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })

  if ('IntersectionObserver' in window) {
    sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const key = entry.target.dataset.watch
        if (key) interactiveInView.value[key] = entry.isIntersecting
      })
    }, { threshold: 0.15 })

    if (miniSectionRef.value) sectionObserver.observe(miniSectionRef.value)
    if (calcSectionRef.value) sectionObserver.observe(calcSectionRef.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (sectionObserver) sectionObserver.disconnect()
  if (miniTimerId) clearInterval(miniTimerId)
})

// ✅ Jenis Tryout + Harga
const cpnsTypes = computed(() => [
  {
    title: 'SKD',
    subtitle: 'Seleksi Kompetensi Dasar',
    badge: 'Gratis',
    description: 'Tryout lengkap TWK, TIU, dan TKP. Coba sepuasnya tanpa biaya sebelum lanjut ke SKB.',
    image: '📋',
    features: ['110 Soal · 100 Menit', 'TWK, TIU, dan TKP', 'Simulasi Nilai Ambang Batas', 'Pembahasan Soal'],
    color: 'from-blue-600 to-indigo-600',
    link: skdLink.value,
    cta: loggedIn.value ? 'Kerjakan SKD Gratis' : 'Coba Gratis Sekarang',
    ctaColor: 'text-blue-700'
  },
  {
    title: 'SKB',
    subtitle: 'Seleksi Kompetensi Bidang',
    badge: 'Sesuai Formasi',
    description: 'Soal khusus sesuai formasi jabatan yang kamu lamar. Harga tiap paket bisa dilihat di halaman Paket.',
    image: '🎯',
    features: [
      totalFormasi.value > 0 ? `${totalFormasi.value} Formasi Tersedia` : 'Banyak Pilihan Formasi',
      'Soal Spesifik Jabatan',
      'Materi Teknis'
    ],
    color: 'from-orange-500 to-red-500',
    link: '/paket',
    cta: 'Lihat Paket SKB',
    ctaColor: 'text-orange-600'
  }
])

// FAQ
const faqs = [
  {
    question: 'Apakah tryout SKD benar-benar gratis?',
    answer: 'Ya. Cukup daftar akun, lalu kamu bisa langsung mengerjakan tryout SKD tanpa biaya.'
  },
  {
    question: 'Apakah soal tryout sesuai dengan standar tes CPNS?',
    answer: 'Ya, soal disusun dan disesuaikan dengan pedoman kisi-kisi resmi dari KemenPAN-RB.'
  },
  // {
  //   question: 'Apakah soal tryout sama dengan soal ujian asli?',
  //   answer: 'Tidak. Soal tryout adalah soal latihan yang disusun mengikuti kisi-kisi, bukan bocoran soal ujian. Tujuannya membiasakan kamu dengan jenis soal, batas waktu, dan sistem CAT.'
  // },
  {
    question: 'Bagaimana cara mengakses paket yang sudah dibeli?',
    answer: 'Setelah pembayaran otomatis terverifikasi, paket langsung aktif di akunmu. Kamu bisa mengerjakannya kapan saja melalui HP maupun laptop.'
  },
  {
    question: 'Apakah ada batasan mengulang tryout?',
    answer: 'Tidak. Kamu bisa mengulang tryout pada paket yang sudah dibeli berkali-kali untuk melatih kecepatan dan memantau perkembangan nilai.'
  },
  {
    question: 'Apakah Nyoba ASN bagian dari BKN atau KemenPAN-RB?',
    answer: 'Bukan. Nyoba ASN adalah platform latihan mandiri dan tidak berafiliasi dengan BKN, KemenPAN-RB, maupun instansi pemerintah mana pun. Informasi resmi seleksi tetap merujuk ke kanal resmi pemerintah.'
  }
]

// ✅ BARU: link grup Telegram umum (ganti dengan link grup Anda)
const TELEGRAM_GROUP_URL = 'https://t.me/+IMjNwRidd2diNjU1'
</script>

<template>
  <div class="min-h-screen bg-white font-sans overflow-hidden selection:bg-orange-200">

    <!-- ========================================== -->
    <!-- HERO                                       -->
    <!-- ========================================== -->
    <section class="relative bg-[#0A192F] pt-24 pb-32 lg:pt-32 lg:pb-40 overflow-hidden">
      <div class="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-blue-600/40 rounded-full blur-[120px]">
      </div>
      <div
        class="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-orange-500/30 rounded-full blur-[100px]">
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          <div class="text-center lg:text-left">
            <div
              class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-orange-400 font-bold text-sm mb-6">
              <span class="w-2 h-2 rounded-full bg-orange-500 motion-safe:animate-pulse"></span>
              Persiapan Tes CPNS 2026/2027
            </div>

            <h1 class="text-5xl sm:text-6xl lg:text-[4.5rem] font-extrabold text-white leading-[1.1] mb-6">
              Lulus CPNS <br />
              Bukan Lagi <br />
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300">
                Sekadar Mimpi.
              </span>
            </h1>

            <p class="text-lg sm:text-xl text-blue-100 mb-8 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Latihan soal SKD dan SKB dengan simulasi CAT, timer, pembahasan, dan ranking nasional.
              Mulai dari tryout SKD yang <strong class="text-white">gratis</strong>.
            </p>

            <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <NuxtLink :to="primaryLink"
                class="px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-400 text-white font-bold rounded-2xl hover:scale-105 hover:shadow-[0_0_30px_-5px_rgba(249,115,22,0.5)] transition-all flex items-center justify-center gap-2 text-lg">
                {{ primaryLabel }}
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </NuxtLink>
              <NuxtLink to="/paket"
                class="px-8 py-4 rounded-2xl font-bold text-lg text-white border-2 border-white/25 hover:border-white/60 hover:bg-white/10 transition-all flex items-center justify-center">
                Lihat Paket
              </NuxtLink>
            </div>

            <ul
              class="mt-8 flex flex-wrap gap-x-6 gap-y-3 justify-center lg:justify-start text-sm font-semibold text-blue-100/90">
              <li class="flex items-center gap-2">
                <svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                </svg>
                Tryout SKD gratis
              </li>
              <li class="flex items-center gap-2">
                <svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                </svg>
                Simulasi CAT + timer
              </li>
              <li v-if="totalFormasi > 0" class="flex items-center gap-2">
                <svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                </svg>
                {{ totalFormasi }} formasi SKB
              </li>
            </ul>
          </div>

          <div class="relative hidden lg:block h-[500px]" aria-hidden="true">
            <div
              class="absolute right-10 top-10 w-72 bg-white rounded-3xl p-6 shadow-2xl animate-float-delayed z-20 border-b-4 border-blue-500 transform rotate-3">
              <span
                class="absolute -top-3 right-6 px-2.5 py-1 rounded-full bg-gray-900 text-white text-[10px] font-bold uppercase tracking-wider">
                Contoh
              </span>
              <div class="flex items-center gap-4 mb-4">
                <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl">👩‍🎓</div>
                <div>
                  <div class="text-sm text-gray-500 font-bold">Skor SKD Terakhir</div>
                  <div class="text-2xl font-extrabold text-gray-900">455<span class="text-sm text-gray-500">/550</span>
                  </div>
                </div>
              </div>
              <div class="w-full bg-gray-100 rounded-full h-3 mb-2">
                <div class="bg-gradient-to-r from-green-400 to-green-500 h-3 rounded-full" style="width: 85%"></div>
              </div>
              <div class="text-xs font-bold text-green-600 text-right">Lulus Nilai Ambang Batas! 🎉</div>
            </div>

            <div
              class="absolute left-10 bottom-20 w-64 bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl p-6 shadow-2xl animate-float z-30 text-white transform -rotate-3">
              <div class="flex items-center justify-between mb-2">
                <span class="font-bold">Ranking Nasional</span>
                <span class="text-3xl">🏆</span>
              </div>
              <div class="text-5xl font-extrabold mb-1">#14</div>
              <div class="text-sm font-medium text-orange-100">dibanding peserta lain</div>
            </div>

            <div class="absolute top-0 left-20 text-6xl animate-bounce-slow opacity-80">💯</div>
            <div class="absolute bottom-10 right-20 text-5xl animate-bounce-slow opacity-80"
              style="animation-delay: 1s;">🎯</div>
          </div>

        </div>
      </div>

      <div class="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            d="M0 120L60 105C120 90 240 60 360 55C480 50 600 70 720 75C840 80 960 70 1080 55C1200 40 1320 20 1380 10L1440 0V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="#ffffff" />
        </svg>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- FITUR                                      -->
    <!-- ========================================== -->
    <section class="py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">Apa yang Kamu Dapatkan</h2>
          <p class="text-lg text-gray-600">Fitur yang dirancang untuk memaksimalkan persiapanmu.</p>
        </div>

        <div class="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
          <div v-for="(feature, idx) in features" :key="idx"
            class="rounded-3xl p-8 transition-all duration-300 transform hover:-translate-y-2 border border-transparent hover:border-gray-100"
            :class="feature.bgColor">
            <div class="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-sm"
              :class="feature.iconColor" aria-hidden="true">
              {{ feature.icon }}
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-3">{{ feature.title }}</h3>
            <p class="text-gray-700 font-medium leading-relaxed">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- ✅ BARU: MINI TRYOUT INTERAKTIF            -->
    <!-- ========================================== -->
    <section ref="miniSectionRef" data-watch="mini" class="py-24 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-5 gap-12 items-center">

        <div class="lg:col-span-2 text-center lg:text-left">
          <span
            class="inline-block px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-black uppercase tracking-widest mb-4">
            Mini Tryout Gratis
          </span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
            Coba Langsung, Tanpa Daftar
          </h2>
          <p class="text-lg text-gray-600 font-medium leading-relaxed mb-8">
            Kerjakan 3 contoh soal dengan alur seperti ujian CAT: pilih jawaban, klik
            <strong class="text-gray-900">Simpan &amp; Lanjut</strong>, lalu lihat skor dan pembahasannya.
          </p>

          <ul class="space-y-4 text-left max-w-md mx-auto lg:mx-0">
            <li v-for="point in catPoints" :key="point.title" class="flex items-start gap-4">
              <span
                class="w-11 h-11 rounded-xl bg-white shadow-sm border border-gray-100 flex items-center justify-center text-xl flex-shrink-0"
                aria-hidden="true">{{ point.icon }}</span>
              <div>
                <p class="font-extrabold text-gray-900">{{ point.title }}</p>
                <p class="text-sm text-gray-600 font-medium">{{ point.text }}</p>
              </div>
            </li>
          </ul>
        </div>

        <div class="lg:col-span-3">
          <div class="relative">
            <div class="absolute -inset-4 bg-gradient-to-tr from-blue-500/20 to-orange-400/20 blur-2xl rounded-[2.5rem]"
              aria-hidden="true"></div>

            <div class="relative bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">

              <!-- Bar atas -->
              <div class="flex items-center justify-between gap-3 px-5 py-4 bg-[#0A192F] text-white">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="flex gap-1.5 flex-shrink-0" aria-hidden="true">
                    <span class="w-3 h-3 rounded-full bg-red-400"></span>
                    <span class="w-3 h-3 rounded-full bg-yellow-400"></span>
                    <span class="w-3 h-3 rounded-full bg-green-400"></span>
                  </div>
                  <span class="text-sm font-bold text-white/80 truncate">Mini Tryout · {{ miniQuestions.length }}
                    Soal</span>
                </div>
                <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg border flex-shrink-0"
                  :class="miniStarted && !miniFinished && miniTime <= 30
                    ? 'bg-red-500/20 border-red-400/40 text-red-200'
                    : 'bg-white/10 border-white/15 text-white'">
                  <svg class="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="font-mono font-bold text-sm tabular-nums" aria-live="off">{{ miniTimeText }}</span>
                </div>
              </div>

              <!-- ===== MODE MENGERJAKAN ===== -->
              <div v-if="!miniFinished" class="grid sm:grid-cols-3">

                <!-- Area soal -->
                <div class="sm:col-span-2 p-6">
                  <div class="flex items-center justify-between mb-4">
                    <span class="text-sm font-extrabold text-gray-900">
                      Soal {{ miniIndex + 1 }} dari {{ miniQuestions.length }}
                    </span>
                    <span class="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">
                      {{ miniCurrent.category }}
                    </span>
                  </div>

                  <p class="text-gray-900 font-semibold leading-relaxed mb-5">{{ miniCurrent.text }}</p>

                  <div class="space-y-2.5" role="radiogroup" :aria-label="`Pilihan jawaban soal ${miniIndex + 1}`">
                    <label v-for="opt in miniCurrent.options" :key="`${miniCurrent.id}-${opt.key}`"
                      class="flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors select-none"
                      :class="miniTemp === opt.key ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'">
                      <input v-model="miniTemp" type="radio" :name="`mini-q-${miniCurrent.id}`" :value="opt.key"
                        class="sr-only peer" />
                      <span
                        class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold flex-shrink-0 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500"
                        :class="miniTemp === opt.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'">
                        {{ opt.key }}
                      </span>
                      <span class="text-sm font-medium text-gray-800">{{ opt.text }}</span>
                    </label>
                  </div>

                  <!-- Status simpan -->
                  <div class="min-h-[28px] mt-4">
                    <p v-if="showMiniHint" class="text-xs font-bold text-red-600">Pilih salah satu jawaban dulu, ya.</p>
                    <p v-else-if="miniIsUnsaved" class="text-xs font-bold text-amber-600">
                      ⚠️ Jawaban belum disimpan. Klik <span class="underline">Simpan &amp; Lanjut</span>.
                    </p>
                    <p v-else-if="miniIsSaved" class="text-xs font-bold text-emerald-600">✅ Jawaban tersimpan</p>
                  </div>

                  <div class="flex items-center gap-3 mt-2">
                    <button type="button" @click="prevMini" :disabled="miniIndex === 0"
                      class="px-4 py-3 rounded-xl font-bold text-sm border border-gray-200 text-gray-700 hover:bg-gray-50 transition disabled:opacity-40">
                      Kembali
                    </button>
                    <button type="button" @click="saveMini"
                      class="flex-1 px-4 py-3 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 shadow-md transition active:scale-[0.98]">
                      {{ miniIsLast ? 'Simpan & Selesai' : 'Simpan & Lanjut' }}
                    </button>
                  </div>
                </div>

                <!-- Daftar soal -->
                <div class="p-6 bg-gray-50 border-t sm:border-t-0 sm:border-l border-gray-100 flex flex-col">
                  <p class="text-xs font-black uppercase tracking-widest text-gray-500 mb-4">Daftar Soal</p>
                  <div class="grid grid-cols-3 gap-2">
                    <button v-for="(q, i) in miniQuestions" :key="q.id" type="button" @click="goToMini(i)"
                      class="aspect-square rounded-lg border text-sm font-bold flex items-center justify-center transition-all"
                      :class="miniGridClass(q, i)" :aria-label="`Ke soal ${i + 1}`">
                      {{ i + 1 }}
                    </button>
                  </div>

                  <div class="mt-5 space-y-2 text-[11px] font-semibold text-gray-600">
                    <div class="flex items-center gap-2">
                      <span class="w-3 h-3 rounded-sm bg-emerald-500"></span> Terjawab
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="w-3 h-3 rounded-sm border-2 border-blue-500 bg-white"></span> Aktif
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="w-3 h-3 rounded-sm border border-gray-300 bg-white"></span> Belum terjawab
                    </div>
                  </div>

                  <div class="mt-auto pt-6">
                    <p class="text-xs font-semibold text-gray-500 mb-2">
                      Terjawab: <span class="text-emerald-600 font-bold">{{ miniSavedCount }}</span>/{{
                        miniQuestions.length }}
                    </p>
                    <button type="button" @click="finishMini"
                      class="w-full py-2.5 rounded-xl font-bold text-sm bg-gray-900 text-white hover:bg-gray-800 transition">
                      Selesai
                    </button>
                  </div>
                </div>
              </div>

              <!-- ===== MODE HASIL ===== -->
              <div v-else class="p-6 sm:p-8">
                <div class="text-center mb-6">
                  <p class="text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Skor Mini Tryout</p>
                  <p class="text-5xl font-extrabold text-gray-900">
                    {{ miniScore }}<span class="text-xl text-gray-400">/{{ miniMax }}</span>
                  </p>
                  <p class="mt-2 font-bold text-blue-600">{{ miniMessage }}</p>
                </div>

                <div class="space-y-3 mb-6">
                  <div v-for="(r, i) in miniResults" :key="r.id" class="p-4 rounded-xl border"
                    :class="r.isBest ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'">
                    <div class="flex items-center justify-between gap-3 mb-2">
                      <span class="text-sm font-extrabold text-gray-900">
                        {{ i + 1 }}. {{ r.category }}
                      </span>
                      <span class="text-xs font-bold px-2 py-1 rounded-md"
                        :class="r.isBest ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'">
                        {{ r.point }}/5 poin
                      </span>
                    </div>
                    <p class="text-xs font-semibold text-gray-700">
                      Jawabanmu:
                      <span class="font-bold">{{ r.userKey ? `${r.userKey}. ${r.userText}` : 'Tidak dijawab' }}</span>
                    </p>
                    <p class="text-xs font-semibold text-gray-700">
                      {{ r.type === 'tkp' ? 'Jawaban terbaik' : 'Kunci' }}:
                      <span class="font-bold">{{ r.answer }}. {{ r.answerText }}</span>
                    </p>
                    <p class="text-xs text-gray-600 mt-2 leading-relaxed">{{ r.explanation }}</p>
                  </div>
                </div>

                <div class="flex flex-col sm:flex-row gap-3">
                  <button type="button" @click="resetMini"
                    class="sm:w-auto px-5 py-3 rounded-xl font-bold text-sm border border-gray-200 text-gray-700 hover:bg-gray-50 transition">
                    Ulangi
                  </button>
                  <NuxtLink :to="skdLink"
                    class="flex-1 text-center px-5 py-3 rounded-xl font-extrabold text-sm text-white bg-gradient-to-r from-orange-500 to-orange-400 hover:opacity-90 shadow-md transition">
                    {{ miniCtaLabel }}
                  </NuxtLink>
                </div>
              </div>

            </div>
          </div>

          <p class="text-xs text-gray-400 text-center mt-5 font-medium">
            Contoh soal latihan buatan Nyoba ASN, bukan soal ujian asli.
          </p>
        </div>

      </div>
    </section>

    <!-- ========================================== -->
    <!-- AI                                         -->
    <!-- ========================================== -->
    <section class="py-16 bg-[#0A192F] relative overflow-hidden">
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-blue-500/20 blur-[100px] rounded-full pointer-events-none">
      </div>

      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div
          class="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-5">
          <span class="relative flex h-2.5 w-2.5">
            <span
              class="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-400"></span>
          </span>
          <span class="text-blue-200 font-bold text-sm tracking-wide">Powered by Artificial Intelligence</span>
        </div>

        <p class="text-white text-xl sm:text-2xl font-semibold leading-snug">
          Soal tryout disusun dengan dukungan teknologi <br>
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Artificial Intelligence (AI)</span>
        </p>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- JENIS TRYOUT + HARGA                       -->
    <!-- ========================================== -->
    <section class="py-24 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">Pilih Jenis Tryout</h2>
          <p class="text-lg text-gray-600">Mulai dari SKD gratis, lalu lanjut ke SKB sesuai formasi yang kamu lamar.</p>
        </div>

        <div class="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div v-for="type in cpnsTypes" :key="type.title"
            class="bg-white rounded-[2rem] p-2 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex">
            <div class="rounded-[1.5rem] p-8 w-full bg-gradient-to-br text-white relative overflow-hidden flex flex-col"
              :class="type.color">
              <div class="absolute -right-10 -top-10 text-9xl opacity-20 transform rotate-12" aria-hidden="true">{{
                type.image }}</div>

              <div class="relative z-10 flex flex-col h-full">
                <div class="flex items-start justify-between gap-4 mb-4">
                  <div class="text-5xl" aria-hidden="true">{{ type.image }}</div>
                  <span
                    class="px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-sm font-extrabold whitespace-nowrap">
                    {{ type.badge }}
                  </span>
                </div>

                <h3 class="text-4xl font-extrabold mb-1">{{ type.title }}</h3>
                <p class="font-bold text-white/80 mb-6 uppercase tracking-wider text-sm">{{ type.subtitle }}</p>
                <p class="text-white/90 mb-8 font-medium leading-relaxed">{{ type.description }}</p>

                <ul class="space-y-3 mb-8">
                  <li v-for="feature in type.features" :key="feature" class="flex items-center gap-3 font-bold">
                    <svg class="w-5 h-5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                    </svg>
                    {{ feature }}
                  </li>
                </ul>

                <NuxtLink :to="type.link"
                  class="mt-auto block w-full text-center py-4 rounded-xl font-extrabold bg-white hover:bg-white/90 transition-colors shadow-lg"
                  :class="type.ctaColor">
                  {{ type.cta }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- ✅ BARU: KALKULATOR NILAI AMBANG BATAS     -->
    <!-- ========================================== -->
    <section ref="calcSectionRef" data-watch="calc" class="py-24 bg-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <span
            class="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black uppercase tracking-widest mb-4">
            Kalkulator
          </span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">Cek Nilai Ambang Batas SKD</h2>
          <p class="text-lg text-gray-600 max-w-2xl mx-auto">
            Masukkan nilai TWK, TIU, dan TKP dari hasil latihanmu untuk melihat apakah sudah memenuhi nilai ambang
            batas.
          </p>
        </div>

        <div class="grid md:grid-cols-5 gap-6 lg:gap-8">

          <!-- Input -->
          <div class="md:col-span-2 rounded-3xl p-6 sm:p-8 bg-gray-50 border border-gray-100">
            <div class="space-y-5">
              <div v-for="item in AMBANG_BATAS.items" :key="item.key">
                <label :for="`calc-${item.key}`" class="flex items-baseline justify-between gap-2 mb-1.5">
                  <span class="font-extrabold text-gray-900">{{ item.label }}</span>
                  <span class="text-xs font-semibold text-gray-500">{{ item.nama }}</span>
                </label>
                <input :id="`calc-${item.key}`" v-model="calc[item.key]" type="number" inputmode="numeric" min="0"
                  :max="item.max" step="1" :placeholder="`0 – ${item.max}`" @blur="clampCalc(item.key, item.max)"
                  class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-white font-bold text-gray-900 focus:outline-none focus:border-emerald-500 transition" />
                <p class="text-[11px] font-semibold text-gray-500 mt-1">
                  Ambang batas: <span class="text-gray-800">{{ item.min }}</span> · Maks: {{ item.max }}
                </p>
              </div>
            </div>

            <button type="button" @click="resetCalc"
              class="mt-6 w-full py-3 rounded-xl font-bold text-sm border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 transition">
              Reset
            </button>
          </div>

          <!-- Hasil -->
          <div class="md:col-span-3 rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl bg-white" aria-live="polite">

            <div v-if="!calcAnyFilled" class="h-full flex flex-col items-center justify-center text-center py-10">
              <div class="text-5xl mb-4" aria-hidden="true">🧮</div>
              <p class="font-extrabold text-gray-900">Hasil akan muncul di sini</p>
              <p class="text-sm text-gray-500 font-medium mt-1">Isi minimal satu nilai di sebelah kiri.</p>
            </div>

            <div v-else class="space-y-6">
              <div v-for="item in calcItems" :key="item.key">
                <div class="flex items-center justify-between gap-3 mb-2">
                  <span class="font-extrabold text-gray-900">
                    {{ item.label }}
                    <span v-if="item.filled" class="font-bold text-gray-500 text-sm">· {{ item.val }}/{{ item.max
                      }}</span>
                  </span>
                  <span v-if="!item.filled" class="text-xs font-bold px-2.5 py-1 rounded-md bg-gray-100 text-gray-500">
                    Belum diisi
                  </span>
                  <span v-else-if="item.pass"
                    class="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700">
                    Lolos{{ item.gap < 0 ? ` (+${-item.gap})` : '' }} </span>
                      <span v-else class="text-xs font-bold px-2.5 py-1 rounded-md bg-red-100 text-red-700">
                        Kurang {{ item.gap }} poin
                      </span>
                </div>

                <div class="relative h-3 rounded-full bg-gray-100 overflow-visible">
                  <div class="h-3 rounded-full transition-all duration-500"
                    :class="item.pass ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-gradient-to-r from-red-400 to-orange-400'"
                    :style="{ width: `${item.percent}%` }"></div>
                  <div class="absolute -top-1 -bottom-1 w-0.5 bg-gray-900 rounded"
                    :style="{ left: `${item.thresholdPercent}%` }" aria-hidden="true"></div>
                </div>
                <p class="text-[11px] font-semibold text-gray-500 mt-1">Garis hitam = ambang batas {{ item.min }}</p>
              </div>

              <div v-if="calcAllFilled" class="p-5 rounded-2xl border-2"
                :class="calcAllPass ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'">
                <p class="text-lg font-extrabold" :class="calcAllPass ? 'text-emerald-700' : 'text-red-700'">
                  {{ calcAllPass ? 'Memenuhi semua nilai ambang batas 🎉' : `Belum memenuhi ambang batas ${calcFailedLabels}` }}
                </p>
                <p class="text-sm font-semibold text-gray-600 mt-1">
                  Total nilai: <span class="font-extrabold text-gray-900">{{ calcTotal }}</span> / {{
                    AMBANG_BATAS.totalMax }}
                </p>
                <p class="text-xs text-gray-500 mt-2">
                  Lolos ambang batas berarti memenuhi syarat minimal. Kelulusan akhir tetap bergantung pada peringkat
                  di formasi yang dilamar.
                </p>
              </div>
              <p v-else class="text-sm font-semibold text-gray-500">Isi ketiga nilai untuk melihat kesimpulan.</p>
            </div>
          </div>
        </div>

        <!-- <p class="text-xs text-gray-400 text-center mt-6 font-medium max-w-2xl mx-auto">
          Mengacu pada nilai ambang batas {{ AMBANG_BATAS.sumber }}. Ketentuan untuk tahun seleksi berikutnya bisa
          berbeda, jadi selalu cek pengumuman resmi.
        </p> -->
      </div>
    </section>

    <!-- ========================================== -->
    <!-- FORMASI SKB (MARQUEE)                      -->
    <!-- ========================================== -->
    <section v-if="rawFormasi.length > 0" class="py-24 relative overflow-hidden bg-[#050D1A] border-y border-white/5">
      <div
        class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTAgMGg0MHY0MEgwVjB6bTIwIDIwaDIwdjIwSDIwdi0yMHpNMCAyMGgyMHYyMEgwdi0yMHoiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMikiIGZpbGwtcnVsZT0iZXZlbm9kZCIvPjwvc3ZnPg==')] opacity-30">
      </div>
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-blue-500/20 blur-[120px] rounded-full pointer-events-none">
      </div>

      <div
        class="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#050D1A] to-transparent z-10 pointer-events-none">
      </div>
      <div
        class="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#050D1A] to-transparent z-10 pointer-events-none">
      </div>

      <div class="text-center mb-12 relative z-20 px-4">
        <h2 class="text-3xl md:text-4xl font-extrabold text-white mb-4">
          Pilihan <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Formasi
            SKB</span> Tersedia
        </h2>
        <p class="text-slate-400 font-medium text-lg">Temukan paket tryout spesifik untuk jabatan yang kamu lamar.</p>
      </div>

      <div class="flex flex-col gap-8 relative z-20">
        <div class="flex animate-marquee">
          <div class="flex gap-6 px-3" v-for="i in 2" :key="`atas-${i}`" :aria-hidden="i === 2 ? 'true' : undefined">
            <NuxtLink :to="`/formasi/${generateSlug(item.name)}`" v-for="(item, index) in formasiBarisAtas"
              :key="`formasi-atas-${index}`" :tabindex="i === 2 ? -1 : undefined"
              class="group flex-shrink-0 px-8 py-5 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 hover:border-blue-400/50 hover:bg-white/10 transition-all duration-300 flex items-center gap-4 min-w-max shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgba(59,130,246,0.2)] hover:-translate-y-1 cursor-pointer">
              <div
                class="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-300">
                <span class="text-3xl" aria-hidden="true">{{ item.icon }}</span>
              </div>
              <span
                class="text-white font-bold tracking-wide capitalize text-xl group-hover:text-blue-300 transition-colors">{{
                  item.name }}</span>
            </NuxtLink>
          </div>
        </div>

        <div v-if="formasiBarisBawah.length > 0" class="flex animate-marquee-reverse">
          <div class="flex gap-6 px-3" v-for="i in 2" :key="`bawah-${i}`" :aria-hidden="i === 2 ? 'true' : undefined">
            <NuxtLink :to="`/formasi/${generateSlug(item.name)}`" v-for="(item, index) in formasiBarisBawah"
              :key="`formasi-bawah-${index}`" :tabindex="i === 2 ? -1 : undefined"
              class="group flex-shrink-0 px-8 py-5 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 hover:border-emerald-400/50 hover:bg-white/10 transition-all duration-300 flex items-center gap-4 min-w-max shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgba(16,185,129,0.2)] hover:-translate-y-1 cursor-pointer">
              <div
                class="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-300">
                <span class="text-3xl" aria-hidden="true">{{ item.icon }}</span>
              </div>
              <span
                class="text-white font-bold tracking-wide capitalize text-xl group-hover:text-emerald-300 transition-colors">{{
                  item.name }}</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- CARA MEMULAI                               -->
    <!-- ========================================== -->
    <section class="py-24 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">Cara Memulai Latihan</h2>
          <p class="text-lg text-gray-600">Hanya butuh 3 langkah mudah untuk mulai mengukur kemampuanmu.</p>
        </div>

        <div class="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto relative">
          <div class="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-gray-200 z-0"></div>

          <div class="relative z-10 flex flex-col items-center text-center">
            <div
              class="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-4xl font-black mb-6 border-4 border-white shadow-lg">
              1
            </div>
            <h3 class="text-xl font-extrabold text-gray-900 mb-3">Daftar & Pilih Paket</h3>
            <p class="text-gray-600 font-medium leading-relaxed">
              Buat akun gratis, lalu pilih tryout SKD atau paket SKB sesuai formasi yang ingin kamu lamar.
            </p>
          </div>

          <div class="relative z-10 flex flex-col items-center text-center">
            <div
              class="w-24 h-24 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center text-4xl font-black mb-6 border-4 border-white shadow-lg">
              2
            </div>
            <h3 class="text-xl font-extrabold text-gray-900 mb-3">Kerjakan Simulasi</h3>
            <p class="text-gray-600 font-medium leading-relaxed">
              Kerjakan soal dengan sistem CAT yang dilengkapi timer, mirip dengan ujian aslinya.
            </p>
          </div>

          <div class="relative z-10 flex flex-col items-center text-center">
            <div
              class="w-24 h-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center text-4xl font-black mb-6 border-4 border-white shadow-lg">
              3
            </div>
            <h3 class="text-xl font-extrabold text-gray-900 mb-3">Evaluasi Hasil</h3>
            <p class="text-gray-600 font-medium leading-relaxed">
              Lihat skor akhir, pelajari pembahasan, dan cek posisimu di ranking nasional.
            </p>
          </div>
        </div>

        <div class="mt-16 text-center">
          <NuxtLink to="/paket"
            class="inline-flex items-center justify-center px-8 py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 hover:-translate-y-1 transition-all shadow-lg">
            Lihat Daftar Paket Tryout
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- FAQ                                        -->
    <!-- ========================================== -->
    <section class="py-24 bg-gray-50">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">Ada Pertanyaan? <span
              aria-hidden="true">🤔</span></h2>
        </div>

        <div class="space-y-4">
          <details v-for="(faq, i) in faqs" :key="i" :open="i === 0"
            class="group bg-white rounded-2xl shadow-sm border border-gray-100 [&_summary::-webkit-details-marker]:hidden">
            <summary class="flex justify-between items-center gap-4 cursor-pointer p-6 font-bold text-gray-900 text-lg">
              {{ faq.question }}
              <span
                class="flex-shrink-0 transition-transform duration-300 group-open:rotate-180 bg-blue-50 text-blue-600 p-2 rounded-full">
                <svg fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"
                  stroke-width="3" viewBox="0 0 24 24" width="24" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </summary>
            <div class="px-6 pb-6 text-gray-600 font-medium leading-relaxed">
              {{ faq.answer }}
            </div>
          </details>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- ✅ BARU: BANNER KOMUNITAS TELEGRAM         -->
    <!-- ========================================== -->
    <section class="px-4 sm:px-6 lg:px-8 pt-4">
      <div
        class="max-w-4xl mx-auto rounded-3xl border border-sky-100 bg-sky-50 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
        <div class="w-16 h-16 rounded-2xl bg-sky-500 text-white flex items-center justify-center flex-shrink-0 shadow-md">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
          </svg>
        </div>

        <div class="flex-1">
          <h3 class="text-xl font-extrabold text-gray-900">Gabung Komunitas Nyoba ASN</h3>
          <p class="text-gray-600 font-medium mt-1">
            Diskusi soal, berbagi info seleksi, dan tanya jawab bareng sesama pejuang ASN di grup Telegram.
          </p>
        </div>

        <a :href="TELEGRAM_GROUP_URL" target="_blank" rel="noopener noreferrer"
          class="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-white bg-sky-500 hover:bg-sky-600 transition-colors shadow-md text-center whitespace-nowrap">
          Gabung Grup Telegram
        </a>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- CTA AKHIR                                  -->
    <!-- ========================================== -->
    <section class="py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
      <div
        class="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[3rem] p-10 sm:p-16 text-center relative overflow-hidden shadow-2xl">
        <div
          class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMWgydjJIMXoiIGZpbGw9InJnYmEoMjU1LCAyNTUsIDI1NSwgMC4xKSIgZmlsbC1ydWxlPSJldmVub2RkIi8+PC9zdmc+')] opacity-30">
        </div>

        <h2 class="relative z-10 text-4xl sm:text-5xl font-extrabold text-white mb-6 leading-tight">
          Ribuan Pesaingmu Sudah <br class="hidden sm:block" /> Curi Start Belajar.
        </h2>
        <p class="relative z-10 text-xl text-blue-100 mb-10 max-w-2xl mx-auto font-medium">
          Jangan sampai menyesal pas hari H. Mulai dari tryout SKD gratis, latihan tiap hari, dan amankan posisimu!
        </p>

        <div class="relative z-10 flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink :to="primaryLink"
            class="px-10 py-5 bg-orange-500 text-white font-extrabold text-lg rounded-2xl hover:scale-105 transition-all shadow-[0_0_30px_-5px_rgba(249,115,22,0.6)]">
            {{ finalCtaLabel }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- ✅ BARU: CTA MENEMPEL (HANYA HP/TABLET)     -->
    <!-- ========================================== -->
    <Transition name="sticky">
      <div v-if="showStickyCta"
        class="lg:hidden fixed bottom-0 inset-x-0 z-40 px-4 pt-3 bg-white/95 backdrop-blur border-t border-gray-200 shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.2)]"
        style="padding-bottom: max(0.75rem, env(safe-area-inset-bottom));">
        <NuxtLink :to="primaryLink"
          class="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-extrabold text-white bg-gradient-to-r from-orange-500 to-orange-400 shadow-md active:scale-[0.98] transition">
          {{ primaryLabel }}
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </NuxtLink>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
/* Font Plus Jakarta Sans dimuat otomatis oleh @nuxt/fonts dari server sendiri (tidak lewat Google) */
.font-sans {
  font-family: 'Plus Jakarta Sans', sans-serif;
}

/* Marquee super lambat */
@keyframes marquee {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-50%);
  }
}

@keyframes marquee-reverse {
  0% {
    transform: translateX(-50%);
  }

  100% {
    transform: translateX(0);
  }
}

.animate-marquee {
  animation: marquee 420s linear infinite;
  display: flex;
  width: max-content;
}

.animate-marquee-reverse {
  animation: marquee-reverse 420s linear infinite;
  display: flex;
  width: max-content;
}

.animate-marquee:hover,
.animate-marquee-reverse:hover {
  animation-play-state: paused;
}

/* Floating Animations */
@keyframes float {
  0% {
    transform: translateY(0px) rotate(-3deg);
  }

  50% {
    transform: translateY(-15px) rotate(-3deg);
  }

  100% {
    transform: translateY(0px) rotate(-3deg);
  }
}

@keyframes float-delayed {
  0% {
    transform: translateY(0px) rotate(3deg);
  }

  50% {
    transform: translateY(-15px) rotate(3deg);
  }

  100% {
    transform: translateY(0px) rotate(3deg);
  }
}

@keyframes bounce-slow {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-20px);
  }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

.animate-float-delayed {
  animation: float-delayed 6s ease-in-out 3s infinite;
}

.animate-bounce-slow {
  animation: bounce-slow 4s ease-in-out infinite;
}

/* ✅ BARU: animasi muncul tombol CTA menempel */
.sticky-enter-active,
.sticky-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.sticky-enter-from,
.sticky-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* Hormati pengaturan "kurangi gerakan" di perangkat pengguna */
@media (prefers-reduced-motion: reduce) {

  .animate-marquee,
  .animate-marquee-reverse,
  .animate-float,
  .animate-float-delayed,
  .animate-bounce-slow {
    animation: none;
  }

  .sticky-enter-active,
  .sticky-leave-active {
    transition: none;
  }
}

/* Hilangkan input number spinner agar rapi */
input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

input[type='number'] {
  -moz-appearance: textfield;
}

/* Hide Details Marker */
details>summary {
  list-style: none;
}
</style>