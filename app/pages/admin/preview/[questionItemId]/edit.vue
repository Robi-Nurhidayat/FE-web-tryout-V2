<script setup>
definePageMeta({
  layout: 'admin'
})

const router = useRouter()
const route = useRoute()
const toast = useToast()
const { $api } = useNuxtApp()
const config = useRuntimeConfig()

const questionItemId = route.params.questionItemId
const letters = ['A', 'B', 'C', 'D', 'E']

// Tipe soal: 'text' | 'image' (sekarang BISA diganti, sama seperti halaman create)
const questionType = ref('text')

// Tipe opsi (hanya berlaku saat tipe soal = image): 'image' | 'text'
const optionType = ref('image')

// Tipe asli dari database (untuk info "tipe berubah")
const originalQuestionType = ref('text')
const originalOptionType = ref('text')

// Opsi teks tampil jika soal teks, atau soal gambar dengan opsi teks
const showTextOptions = computed(() =>
  questionType.value === 'text' || optionType.value === 'text'
)
// Opsi gambar hanya jika soal gambar dengan opsi gambar
const showImageOptions = computed(() =>
  questionType.value === 'image' && optionType.value === 'image'
)

const formData = ref({
  questionBankId: '',
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  optionE: '',
  correctAnswerText: '',
  explanation: '',
  mainTopic: '',
  subTopic: '',
  scoreOptionA: 0,
  scoreOptionB: 0,
  scoreOptionC: 0,
  scoreOptionD: 0,
  scoreOptionE: 0
})

const selectedAnswerKey = ref('')

const emptyImages = () => ({
  questionImage: null,
  imageOptionA: null,
  imageOptionB: null,
  imageOptionC: null,
  imageOptionD: null,
  imageOptionE: null,
  correctAnswerImage: null,
  explanationImage: null
})

const files = ref(emptyImages())          // file baru yang dipilih
const previews = ref(emptyImages())       // preview file baru
const existingImages = ref(emptyImages()) // gambar yang sudah tersimpan di server

const isLoading = ref(false)

// ===== Ambil data =====
const { data: existingData, pending } = await useAsyncData(
  `question-item-${questionItemId}`,
  () => $api(`/api/v1/question-items/${questionItemId}`)
)

const isValidImageUrl = (url) => {
  if (!url || typeof url !== 'string' || url === 'null' || url.trim() === '' || url === '-') return false
  return /\.(jpg|jpeg|png|webp|gif|bmp|svg|tiff|ico)$/i.test(url.trim())
}

// URL gambar aman (tanpa new URL, nama file ber-# / ? tetap benar)
const getImageUrl = (filename) => {
  if (!isValidImageUrl(filename)) return ''

  const base = String(config.public.apiBaseUrl || '').replace(/\/+$/, '')

  let path = filename.replace(/^https?:\/\/[^/]+/i, '')
  if (!path.startsWith('/')) path = `/${path}`
  if (!path.startsWith('/uploads/')) path = `/uploads${path}`

  const encoded = path
    .split('/')
    .map(seg => {
      try { return encodeURIComponent(decodeURIComponent(seg)) }
      catch { return encodeURIComponent(seg) }
    })
    .join('/')

  return `${base}${encoded}`
}

// Isi form sekali saja saat halaman dibuka
const populateForm = () => {
  const data = existingData.value?.data
  if (!data) return

  formData.value = {
    questionBankId: data.questionBankId || '',
    questionText: data.questionText || '',
    optionA: data.optionA || '',
    optionB: data.optionB || '',
    optionC: data.optionC || '',
    optionD: data.optionD || '',
    optionE: data.optionE || '',
    correctAnswerText: data.correctAnswerText || '',
    explanation: data.explanation || '',
    mainTopic: data.mainTopic || '',
    subTopic: data.subTopic || '',
    scoreOptionA: data.scoreOptionA || 0,
    scoreOptionB: data.scoreOptionB || 0,
    scoreOptionC: data.scoreOptionC || 0,
    scoreOptionD: data.scoreOptionD || 0,
    scoreOptionE: data.scoreOptionE || 0
  }

  existingImages.value = {
    questionImage: isValidImageUrl(data.questionImage) ? data.questionImage : null,
    imageOptionA: isValidImageUrl(data.imageOptionA) ? data.imageOptionA : null,
    imageOptionB: isValidImageUrl(data.imageOptionB) ? data.imageOptionB : null,
    imageOptionC: isValidImageUrl(data.imageOptionC) ? data.imageOptionC : null,
    imageOptionD: isValidImageUrl(data.imageOptionD) ? data.imageOptionD : null,
    imageOptionE: isValidImageUrl(data.imageOptionE) ? data.imageOptionE : null,
    correctAnswerImage: isValidImageUrl(data.correctAnswerImage) ? data.correctAnswerImage : null,
    explanationImage: isValidImageUrl(data.explanationImage) ? data.explanationImage : null
  }

  // Deteksi tipe soal dari data
  questionType.value = existingImages.value.questionImage ? 'image' : 'text'

  // Deteksi tipe opsi dari data
  const hasImageOption =
    letters.some(l => existingImages.value[`imageOption${l}`]) ||
    !!existingImages.value.correctAnswerImage
  optionType.value = hasImageOption ? 'image' : 'text'

  originalQuestionType.value = questionType.value
  originalOptionType.value = optionType.value

  // Deteksi kunci jawaban (untuk opsi teks)
  const key = (data.correctAnswerText || '').trim()
  selectedAnswerKey.value = ''
  if (key) {
    const found = letters.find(l => key === (data[`option${l}`] || '') || key.toUpperCase() === l)
    if (found) selectedAnswerKey.value = found
  }
}
populateForm()

// Ada gambar opsi lama di server?
const hasExistingOptionImages = computed(() =>
  letters.some(l => existingImages.value[`imageOption${l}`]) ||
  !!existingImages.value.correctAnswerImage
)

// Gambar lama yang akan dihapus kalau disimpan dengan tipe sekarang
const willRemoveQuestionImage = computed(() =>
  questionType.value === 'text' && !!existingImages.value.questionImage
)
const willRemoveOptionImages = computed(() =>
  showTextOptions.value && hasExistingOptionImages.value
)

const isTypeChanged = computed(() =>
  questionType.value !== originalQuestionType.value ||
  (questionType.value === 'image' && optionType.value !== originalOptionType.value) ||
  willRemoveQuestionImage.value ||
  willRemoveOptionImages.value
)

const optionLabel = (opt) => {
  const text = formData.value[`option${opt}`]
  return text ? `Kunci: ${opt} (${text})` : `Kunci: ${opt}`
}

// ===== File handler =====
const handleFileChange = (fieldName, event) => {
  const file = event.target.files[0]
  if (!file) return

  if (file.size > 2 * 1024 * 1024) {
    toast.add({ title: 'File Terlalu Besar', description: 'Ukuran file maksimal 2MB', color: 'amber' })
    event.target.value = ''
    return
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    toast.add({ title: 'Format Salah', description: 'Format file harus JPG, PNG, atau WEBP', color: 'amber' })
    event.target.value = ''
    return
  }

  if (previews.value[fieldName]) URL.revokeObjectURL(previews.value[fieldName])
  files.value[fieldName] = file
  previews.value[fieldName] = URL.createObjectURL(file)
}

const removeFile = (fieldName) => {
  if (previews.value[fieldName]) URL.revokeObjectURL(previews.value[fieldName])
  files.value[fieldName] = null
  previews.value[fieldName] = null
}

const warn = (description) => {
  toast.add({ title: 'Validasi Gagal', description, color: 'amber' })
}

// ===== Submit =====
const submitForm = async () => {
  // ===== Validasi =====
  if (questionType.value === 'text') {
    if (!formData.value.questionText.trim()) return warn('Teks Pertanyaan wajib diisi!')
  } else {
    if (!files.value.questionImage && !existingImages.value.questionImage) {
      return warn('Gambar Pertanyaan wajib diisi!')
    }
  }

  if (showTextOptions.value && !selectedAnswerKey.value) {
    return warn('Pilih Kunci Jawaban Benar!')
  }
  if (showImageOptions.value && !files.value.correctAnswerImage && !existingImages.value.correctAnswerImage) {
    return warn('Gambar Kunci Jawaban wajib diisi!')
  }

  // ===== Siapkan salinan data (form asli tidak diubah) =====
  const payload = { ...formData.value }
  const filesToSend = { ...files.value }

  if (questionType.value === 'image') {
    payload.questionText = ''
  } else {
    filesToSend.questionImage = null
  }

  if (showTextOptions.value) {
    // Opsi teks: jangan kirim gambar opsi
    ;['imageOptionA', 'imageOptionB', 'imageOptionC', 'imageOptionD', 'imageOptionE', 'correctAnswerImage']
      .forEach(k => { filesToSend[k] = null })
    payload.correctAnswerText =
      payload[`option${selectedAnswerKey.value}`] || selectedAnswerKey.value
  } else {
    // Opsi gambar: kosongkan teks opsi
    letters.forEach(l => { payload[`option${l}`] = '' })
    payload.correctAnswerText = ''
  }

  // Penanda untuk backend: hapus gambar lama yang tidak dipakai lagi
  payload.removeQuestionImage = willRemoveQuestionImage.value
  payload.removeOptionImages = willRemoveOptionImages.value

  try {
    isLoading.value = true

    const formDataToSend = new FormData()

    Object.keys(payload).forEach(key => {
      const value = payload[key]
      formDataToSend.append(key, value !== null && value !== undefined ? value : '')
    })

    // Hanya kirim file baru; gambar lama dibiarkan oleh backend
    Object.keys(filesToSend).forEach(key => {
      if (filesToSend[key]) formDataToSend.append(key, filesToSend[key])
    })

    const response = await $api(`/api/v1/question-items/${questionItemId}`, {
      method: 'PUT',
      body: formDataToSend
    })

    if (response?.statusCode === 200) {
      toast.add({ title: 'Berhasil!', description: 'Soal berhasil diperbarui', color: 'green' })
      setTimeout(() => router.push(`/admin/question-bank/${formData.value.questionBankId}/detail`), 500)
    } else {
      toast.add({ title: 'Gagal', description: 'Gagal memperbarui soal', color: 'red' })
    }
  } catch (error) {
    console.error(error)
    toast.add({ title: 'Error', description: error?.data?.message || 'Terjadi kesalahan', color: 'red' })
  } finally {
    isLoading.value = false
  }
}

const goBackToBank = () => {
  if (formData.value.questionBankId) {
    router.push(`/admin/question-bank/${formData.value.questionBankId}/detail`)
  } else {
    router.back()
  }
}

onUnmounted(() => {
  Object.values(previews.value).forEach(url => { if (url) URL.revokeObjectURL(url) })
})
</script>

<template>
  <main class="min-h-screen bg-tryout-bg p-4 sm:p-6 lg:p-8 relative transition-colors duration-300">
    <div class="max-w-5xl mx-auto bg-tryout-surface rounded-2xl shadow-sm border border-tryout-border p-5 sm:p-8 transition-colors duration-300 mt-4 sm:mt-0">
      <h1 class="text-xl sm:text-2xl font-bold text-tryout-text mb-6">Edit Question Item</h1>

      <div v-if="pending" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-tryout-border border-t-tryout-primary"></div>
        <p class="mt-4 text-tryout-muted">Memuat data...</p>
      </div>

      <form v-else @submit.prevent="submitForm" class="space-y-8">

        <!-- ================= PILIH TIPE SOAL ================= -->
        <div class="bg-tryout-hover border border-tryout-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-center shadow-sm transition-colors">
          <span class="font-bold text-tryout-text">Pilih Tipe Soal:</span>

          <div class="flex gap-4">
            <label class="flex items-center gap-2 cursor-pointer bg-tryout-surface border hover:bg-blue-50 dark:hover:bg-blue-900/20 px-5 py-3 rounded-lg shadow-sm transition-all"
              :class="questionType === 'text' ? 'ring-2 ring-blue-500 border-blue-500 dark:ring-blue-400 dark:border-blue-400' : 'border-tryout-border'">
              <input type="radio" v-model="questionType" value="text" class="w-5 h-5 text-blue-600 focus:ring-blue-500" :disabled="isLoading">
              <span class="font-bold" :class="questionType === 'text' ? 'text-blue-700 dark:text-blue-400' : 'text-tryout-muted'">📝 Soal Teks</span>
            </label>

            <label class="flex items-center gap-2 cursor-pointer bg-tryout-surface border hover:bg-purple-50 dark:hover:bg-purple-900/20 px-5 py-3 rounded-lg shadow-sm transition-all"
              :class="questionType === 'image' ? 'ring-2 ring-purple-500 border-purple-500 dark:ring-purple-400 dark:border-purple-400' : 'border-tryout-border'">
              <input type="radio" v-model="questionType" value="image" class="w-5 h-5 text-purple-600 focus:ring-purple-500" :disabled="isLoading">
              <span class="font-bold" :class="questionType === 'image' ? 'text-purple-700 dark:text-purple-400' : 'text-tryout-muted'">🖼️ Soal Gambar</span>
            </label>
          </div>
        </div>

        <!-- Info: tipe berubah -->
        <div v-if="isTypeChanged"
          class="rounded-xl border border-amber-300 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/10 px-4 py-3">
          <p class="text-sm font-bold text-amber-700 dark:text-amber-400">Tipe soal diubah</p>
          <ul class="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-400 list-disc pl-5 space-y-0.5">
            <li v-if="willRemoveQuestionImage">Gambar pertanyaan lama akan dihapus saat disimpan.</li>
            <li v-if="willRemoveOptionImages">Gambar opsi dan gambar kunci jawaban lama akan dihapus saat disimpan.</li>
            <li v-if="showImageOptions && originalOptionType === 'text'">Teks opsi dan kunci jawaban lama akan dikosongkan saat disimpan.</li>
            <li>Perubahan baru berlaku setelah Anda klik <strong>Update Question</strong>.</li>
          </ul>
        </div>

        <!-- ================= KONTEN SOAL & OPSI ================= -->
        <div class="border-2 rounded-xl p-5 sm:p-6 transition-colors"
          :class="questionType === 'text'
            ? 'border-blue-200 dark:border-blue-900/40 bg-blue-50 dark:bg-blue-900/10'
            : 'border-purple-200 dark:border-purple-900/40 bg-purple-50 dark:bg-purple-900/10'">

          <h2 class="text-lg sm:text-xl font-bold text-tryout-text mb-6">Konten Soal & Opsi</h2>

          <!-- Pertanyaan: teks -->
          <div v-show="questionType === 'text'" class="mb-6">
            <label class="block text-tryout-text font-semibold mb-2">
              Teks Pertanyaan <span class="text-red-500 dark:text-red-400">*</span>
            </label>
            <textarea v-model="formData.questionText" rows="4" placeholder="Masukkan pertanyaan dalam bentuk teks"
              class="w-full px-4 py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow bg-tryout-surface text-tryout-text"
              :disabled="isLoading"></textarea>
          </div>

          <!-- Pertanyaan: gambar -->
          <div v-show="questionType === 'image'" class="mb-6">
            <label class="block text-tryout-text font-semibold mb-2">
              Gambar Pertanyaan <span class="text-red-500 dark:text-red-400">*</span>
            </label>

            <div v-if="existingImages.questionImage && !previews.questionImage" class="mb-3">
              <p class="text-xs text-tryout-muted mb-1">Gambar saat ini:</p>
              <img :src="getImageUrl(existingImages.questionImage)"
                class="max-w-full max-h-48 object-contain rounded-lg border-2 border-purple-300 bg-white" />
            </div>

            <input type="file" accept="image/*" @change="handleFileChange('questionImage', $event)"
              class="w-full px-4 py-2.5 sm:py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-shadow bg-tryout-surface text-tryout-text"
              :disabled="isLoading" />
            <p v-if="existingImages.questionImage" class="text-xs text-tryout-muted mt-1">Kosongkan jika tidak ingin mengganti gambar.</p>

            <div v-if="previews.questionImage" class="mt-3 relative inline-block">
              <p class="text-xs text-emerald-600 dark:text-emerald-400 mb-1">Gambar baru:</p>
              <img :src="previews.questionImage" class="max-w-full max-h-48 object-contain rounded-lg border-2 border-emerald-500 bg-white" />
              <button type="button" @click="removeFile('questionImage')"
                class="absolute top-5 -right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600 shadow-lg transition">×</button>
            </div>
          </div>

          <!-- Pilihan tipe opsi (hanya untuk soal gambar) -->
          <div v-show="questionType === 'image'"
            class="mb-6 p-4 rounded-lg bg-tryout-surface border border-tryout-border flex flex-col sm:flex-row sm:items-center gap-3">
            <span class="font-semibold text-tryout-text">Tipe Opsi Jawaban:</span>
            <div class="flex gap-2">
              <label class="cursor-pointer px-4 py-2 rounded-lg border text-sm font-bold transition-all"
                :class="optionType === 'image'
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-tryout-surface text-tryout-muted border-tryout-border hover:bg-tryout-hover'">
                <input type="radio" v-model="optionType" value="image" class="sr-only" :disabled="isLoading" />
                🖼️ Opsi Gambar
              </label>
              <label class="cursor-pointer px-4 py-2 rounded-lg border text-sm font-bold transition-all"
                :class="optionType === 'text'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-tryout-surface text-tryout-muted border-tryout-border hover:bg-tryout-hover'">
                <input type="radio" v-model="optionType" value="text" class="sr-only" :disabled="isLoading" />
                📝 Opsi Teks
              </label>
            </div>
          </div>

          <!-- Opsi TEKS -->
          <div v-show="showTextOptions">
            <div class="grid grid-cols-1 gap-4 mb-6">
              <div v-for="opt in letters" :key="`text-${opt}`">
                <label class="block text-tryout-text font-semibold mb-2">Opsi {{ opt }}</label>
                <input v-model="formData[`option${opt}`]" type="text"
                  class="w-full px-4 py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow bg-tryout-surface text-tryout-text"
                  :disabled="isLoading" />
              </div>
            </div>

            <div class="border-t border-tryout-divider pt-6">
              <label class="block text-tryout-text font-bold mb-2 text-base sm:text-lg">
                Jawaban Benar <span class="text-red-500 dark:text-red-400">*</span>
              </label>
              <select v-model="selectedAnswerKey"
                class="w-full sm:max-w-md px-4 py-3 border-2 border-blue-300 dark:border-blue-700/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow bg-tryout-surface text-tryout-text text-base font-semibold cursor-pointer"
                :disabled="isLoading">
                <option value="" disabled>-- Pilih Kunci Jawaban --</option>
                <option v-for="opt in letters" :key="`key-${opt}`" :value="opt">{{ optionLabel(opt) }}</option>
              </select>
            </div>
          </div>

          <!-- Opsi GAMBAR -->
          <div v-show="showImageOptions">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div v-for="opt in letters" :key="`img-${opt}`">
                <label class="block text-tryout-text font-semibold mb-2">Gambar Opsi {{ opt }}</label>

                <div v-if="existingImages[`imageOption${opt}`] && !previews[`imageOption${opt}`]" class="mb-3">
                  <p class="text-xs text-tryout-muted mb-1">Gambar saat ini:</p>
                  <img :src="getImageUrl(existingImages[`imageOption${opt}`])"
                    class="w-28 h-28 object-contain rounded-lg border-2 border-purple-300 bg-white" />
                </div>

                <input type="file" accept="image/*" @change="handleFileChange(`imageOption${opt}`, $event)"
                  class="w-full px-4 py-2.5 sm:py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-shadow bg-tryout-surface text-tryout-text"
                  :disabled="isLoading" />

                <div v-if="previews[`imageOption${opt}`]" class="mt-3 relative inline-block">
                  <img :src="previews[`imageOption${opt}`]"
                    class="w-28 h-28 object-contain rounded-lg border-2 border-emerald-500 bg-white" />
                  <button type="button" @click="removeFile(`imageOption${opt}`)"
                    class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600 shadow-lg transition">×</button>
                </div>
              </div>
            </div>

            <div class="border-t border-tryout-divider pt-6">
              <label class="block text-tryout-text font-bold mb-2 text-base sm:text-lg">
                Gambar Jawaban Benar <span class="text-red-500 dark:text-red-400">*</span>
              </label>

              <div v-if="existingImages.correctAnswerImage && !previews.correctAnswerImage" class="mb-3">
                <p class="text-xs text-tryout-muted mb-1">Gambar saat ini:</p>
                <img :src="getImageUrl(existingImages.correctAnswerImage)"
                  class="w-32 h-32 object-contain rounded-lg border-2 border-purple-300 bg-white" />
              </div>

              <input type="file" accept="image/*" @change="handleFileChange('correctAnswerImage', $event)"
                class="w-full sm:max-w-md px-4 py-2.5 sm:py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-shadow bg-tryout-surface text-tryout-text"
                :disabled="isLoading" />

              <div v-if="previews.correctAnswerImage" class="mt-3 relative inline-block">
                <img :src="previews.correctAnswerImage"
                  class="w-32 h-32 object-contain rounded-lg border-2 border-emerald-500 bg-white" />
                <button type="button" @click="removeFile('correctAnswerImage')"
                  class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600 shadow-lg transition">×</button>
              </div>
            </div>
          </div>
        </div>

        <!-- ================= PENJELASAN, SKOR, TOPIK ================= -->
        <div class="border-2 border-tryout-border rounded-xl p-5 sm:p-6 bg-tryout-surface shadow-sm transition-colors">
          <h2 class="text-lg sm:text-xl font-bold text-tryout-text mb-6">Penjelasan, Bobot Skor & Topik</h2>

          <div class="mb-6 bg-tryout-hover/50 p-4 rounded-lg border border-tryout-border">
            <h3 class="font-bold text-tryout-text mb-4">Materi Pembahasan</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-tryout-text font-semibold mb-2">Teks Penjelasan</label>
                <textarea v-model="formData.explanation" placeholder="Tulis pembahasan disini..." rows="4"
                  class="w-full px-4 py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-tryout-primary focus:outline-none transition-shadow bg-tryout-surface text-tryout-text"
                  :disabled="isLoading"></textarea>
              </div>

              <div>
                <label class="block text-tryout-text font-semibold mb-2">Gambar Penjelasan (Opsional)</label>

                <div v-if="existingImages.explanationImage && !previews.explanationImage" class="mb-3">
                  <p class="text-xs text-tryout-muted mb-1">Gambar saat ini:</p>
                  <img :src="getImageUrl(existingImages.explanationImage)"
                    class="max-w-full max-h-32 object-contain rounded-lg border border-tryout-border bg-white" />
                </div>

                <input type="file" accept="image/*" @change="handleFileChange('explanationImage', $event)"
                  class="w-full px-4 py-2 border border-tryout-border rounded-lg focus:ring-2 focus:ring-tryout-primary focus:outline-none transition-shadow bg-tryout-surface text-tryout-text text-sm"
                  :disabled="isLoading" />

                <div v-if="previews.explanationImage" class="mt-3 relative inline-block">
                  <img :src="previews.explanationImage"
                    class="max-w-full max-h-32 object-contain rounded-lg border border-emerald-500 bg-white" />
                  <button type="button" @click="removeFile('explanationImage')"
                    class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 shadow-lg text-sm transition">×</button>
                </div>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <p class="text-sm text-tryout-text mb-3 font-semibold border-b border-tryout-divider pb-2">Bobot Nilai (Score) per Opsi:</p>
            <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div v-for="opt in letters" :key="`score-${opt}`">
                <label class="block text-tryout-text text-sm font-semibold mb-2">Score {{ opt }}</label>
                <input v-model.number="formData[`scoreOption${opt}`]" type="number"
                  class="w-full px-4 py-2.5 sm:py-2 border border-tryout-border rounded-lg focus:ring-2 focus:ring-tryout-primary focus:outline-none bg-tryout-surface text-tryout-text"
                  :disabled="isLoading" />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-tryout-text font-semibold mb-2">Sub Topic</label>
              <input v-model="formData.subTopic" type="text" placeholder="Ex: Figural, Numerik, Nasionalisme"
                class="w-full px-4 py-2.5 sm:py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-tryout-primary focus:outline-none bg-tryout-surface text-tryout-text"
                :disabled="isLoading" />
            </div>
            <div>
              <label class="block text-tryout-text font-semibold mb-2">Main Topic</label>
              <input v-model="formData.mainTopic" type="text" placeholder="Ex: TWK, TIU, TKP"
                class="w-full px-4 py-2.5 sm:py-3 border border-tryout-border rounded-lg focus:ring-2 focus:ring-tryout-primary focus:outline-none bg-tryout-surface text-tryout-text"
                :disabled="isLoading" />
            </div>
          </div>
        </div>

        <!-- ================= TOMBOL ================= -->
        <div class="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t border-tryout-divider">
          <button type="button" @click="goBackToBank" :disabled="isLoading"
            class="w-full sm:w-auto px-6 py-3 rounded-xl border-2 border-tryout-border bg-tryout-surface text-tryout-text font-bold hover:bg-tryout-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]">
            Batal
          </button>
          <button type="submit" :disabled="isLoading"
            class="w-full sm:w-auto px-6 py-3 rounded-xl bg-tryout-primary text-white font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-md active:scale-[0.98]">
            <svg v-if="isLoading" class="animate-spin h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ isLoading ? 'Menyimpan...' : 'Update Question' }}
          </button>
        </div>
      </form>
    </div>
  </main>
</template>