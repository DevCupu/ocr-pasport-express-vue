<template>
  <div class="h-full flex flex-col font-sans text-slate-800 antialiased">
    <!-- Header -->
    <header class="bg-slate-900 text-white shadow-md border-b border-emerald-500/30 shrink-0">
      <div class="max-w-7xl mx-auto px-4 py-3 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="p-2 bg-emerald-600 rounded-lg">
            <ShieldCheck class="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 class="text-lg font-bold tracking-tight flex items-center gap-2">
              OCR Paspor Pro
              <span class="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono">v4.0</span>
            </h1>
            <p class="text-[11px] text-slate-400">Sistem Manifest Umrah • Express + Vue 3</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <!-- Navigation Menu -->
          <nav class="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700/60">
            <button @click="activeTab = 'scanner'" :class="['px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5',
              activeTab === 'scanner' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200']">
              <Scan class="w-3.5 h-3.5" />
              Scanner
            </button>
            <button @click="activeTab = 'database'" :class="['px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5',
              activeTab === 'database' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200']">
              <Database class="w-3.5 h-3.5" />
              Database
            </button>
            <button @click="activeTab = 'settings'" :class="['px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5',
              activeTab === 'settings' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200']">
              <Settings2 class="w-3.5 h-3.5" />
              Pengaturan
            </button>
          </nav>

          <div :class="['inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all',
            engineReady ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20']">
            <span :class="['w-1.5 h-1.5 rounded-full', engineReady ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse']"></span>
            {{ engineReady ? 'Engine Siap' : 'Menghubungkan...' }}
          </div>
        </div>
      </div>
    </header>

    <!-- Toast -->
    <Toast :toasts="toasts" @dismiss="dismissToast" />

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 overflow-y-auto">
      <!-- Tab 1: Scanner -->
      <div v-show="activeTab === 'scanner'" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left Panel -->
        <section class="lg:col-span-5 flex flex-col gap-4">

          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h2 class="text-base font-bold text-slate-950 flex items-center gap-2 mb-4">
              <ImagePlus class="text-emerald-600 w-5 h-5" />
              Upload Dokumen Paspor
            </h2>
            <EngineSelector v-model="engine" :available="availableEngines" />
            <UploadZone class="mt-4" @file="handleFile" :scanning="isScanning" />
          </div>

          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <ScanSettings v-model="settings" @change="rescan" />
          </div>

          <!-- Image Preview -->
          <div v-if="imageUrl" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
            <p class="text-[10px] font-bold text-slate-400 uppercase mb-2">Preview</p>
            <img :src="imageUrl" class="w-full rounded-lg border border-slate-200 object-contain max-h-48" />
          </div>

        </section>

        <!-- Right Panel -->
        <section class="lg:col-span-7 flex flex-col gap-4">

          <ProgressLog v-if="logs.length > 0" :logs="logs" :repair-logs="repairLogs" :is-scanning="isScanning" />

          <!-- Warnings -->
          <div v-if="warnings.length > 0" class="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 class="text-xs font-bold uppercase tracking-wider text-amber-900 mb-1">Peringatan Validasi</h4>
              <p class="text-xs text-amber-700 space-y-1">
                <span v-for="w in warnings" :key="w" class="block">• {{ w }}</span>
              </p>
            </div>
          </div>

          <PassportForm :data="formData" :engine="engine" :scanning="isScanning" @save="saveManifest" @reset="resetAll" @copy="copyJSON" />

        </section>
      </div>

      <!-- Tab 2: Database -->
      <div v-show="activeTab === 'database'" class="h-full">
        <ManifestDatabase :min-expiry-months="advSettings.minExpiryMonths" />
      </div>

      <!-- Tab 3: Settings -->
      <div v-show="activeTab === 'settings'" class="h-full">
        <AdvancedSettings @save="updateSettings" />
      </div>
    </main>

    <footer class="bg-slate-100 border-t border-slate-200 py-2 text-center text-[11px] text-slate-400 shrink-0">
      OCR Paspor Pro • Express + Vue 3 + Tesseract.js
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ShieldCheck, ImagePlus, AlertTriangle, Scan, Database, Settings2 } from 'lucide-vue-next'
import EngineSelector from './components/EngineSelector.vue'
import UploadZone from './components/UploadZone.vue'
import ScanSettings from './components/ScanSettings.vue'
import PassportForm from './components/PassportForm.vue'
import ProgressLog from './components/ProgressLog.vue'
import Toast from './components/Toast.vue'
import ManifestDatabase from './components/ManifestDatabase.vue'
import AdvancedSettings from './components/AdvancedSettings.vue'

const activeTab = ref('scanner')
const advSettings = ref({
  geminiModel: 'gemini-1.5-flash',
  openrouterModel: 'google/gemini-flash-1.5',
  prompt: '',
  temperature: 0.1,
  minExpiryMonths: 6,
  defaultNationality: 'IDN',
  childAgeLimit: 12,
  autoRepairOcrErrors: true,
  autoCapitalizeName: true
})

function updateSettings(newSettings) {
  advSettings.value = newSettings
}

const engine = ref('tesseract')
const availableEngines = ref({ tesseract: true, gemini: false, openrouter: false })
const engineReady = ref(false)
const isScanning = ref(false)
const imageFile = ref(null)
const imageUrl = ref(null)
const logs = ref([])
const warnings = ref([])
const repairLogs = ref([])
const toasts = ref([])

const formData = reactive({
  passportNumber: '', nationality: '', fullName: '', sex: '',
  birthDate: '', issueDate: '', expiryDate: '', placeOfIssue: '', mrz: ''
})

const settings = reactive({
  grayscale: true, sharpen: true, threshold: true,
  contrast: 1.5, brightness: 0, rotate: 0
})

onMounted(async () => {
  try {
    const res = await fetch('/api/config')
    const json = await res.json()
    if (json.success && json.data) {
      availableEngines.value = json.data.engines
      engine.value = json.data.defaultEngine || 'tesseract'
      Object.assign(advSettings.value, json.data)
      engineReady.value = true
    } else {
      throw new Error()
    }
  } catch {
    addLog('[ERROR] Tidak bisa menghubungi server untuk memuat konfigurasi')
  }
})

function addLog(msg) {
  const time = new Date().toLocaleTimeString()
  logs.value.push({ time, msg })
}

function showToast(text, type = 'success') {
  const id = Date.now()
  toasts.value.push({ id, text, type })
  setTimeout(() => dismissToast(id), 4000)
}

function dismissToast(id) {
  toasts.value = toasts.value.filter(t => t.id !== id)
}

async function handleFile(file) {
  imageFile.value = file
  imageUrl.value = URL.createObjectURL(file)
  await scan()
}

async function rescan() {
  if (imageFile.value) await scan()
}

async function scan() {
  if (!imageFile.value) return
  isScanning.value = true
  logs.value = []
  warnings.value = []
  repairLogs.value = []
  addLog(`Mengirim gambar ke server (engine: ${engine.value})...`)

  const fd = new FormData()
  fd.append('image', imageFile.value)
  fd.append('engine', engine.value)
  Object.entries(settings).forEach(([k, v]) => fd.append(k, String(v)))
  // Append advanced settings to payload
  Object.entries(advSettings.value).forEach(([k, v]) => fd.append(k, String(v)))

  try {
    const res = await fetch('/api/scan', { method: 'POST', body: fd })
    const json = await res.json()
    if (!json.success) throw new Error(json.error)

    Object.assign(formData, json.data)
    warnings.value = json.warnings || []
    repairLogs.value = json.repairLogs || []

    addLog(`[SUKSES] Data berhasil dipetakan dari engine ${json.engine}`)
    if (warnings.value.length === 0) showToast('Paspor berhasil diurai sempurna!')
    else showToast('Ada peringatan validasi, cek kembali', 'warning')

  } catch (err) {
    addLog(`[ERROR] ${err.message}`)
    showToast(err.message, 'error')
  } finally {
    isScanning.value = false
  }
}

async function saveManifest(data) {
  try {
    const res = await fetch('/api/manifest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, engine: engine.value })
    })
    const json = await res.json()
    if (json.success) showToast(`Manifest #${json.id} berhasil disimpan!`)
    else throw new Error(json.error)
  } catch (err) {
    showToast(err.message, 'error')
  }
}

function copyJSON() {
  const payload = {
    passport_number: formData.passportNumber,
    full_name: formData.fullName,
    nationality: formData.nationality,
    sex: formData.sex,
    birth_date: formData.birthDate,
    issue_date: formData.issueDate,
    expiry_date: formData.expiryDate,
    place_of_issue: formData.placeOfIssue,
    mrz: formData.mrz,
    meta: { engine: engine.value, processed_at: new Date().toISOString() }
  }
  navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
  showToast('JSON disalin ke clipboard!')
}

function resetAll() {
  imageFile.value = null
  imageUrl.value = null
  logs.value = []
  warnings.value = []
  repairLogs.value = []
  Object.assign(formData, { passportNumber:'', nationality:'', fullName:'', sex:'', birthDate:'', issueDate:'', expiryDate:'', placeOfIssue:'', mrz:'' })
  showToast('Form dibersihkan', 'info')
}
</script>
