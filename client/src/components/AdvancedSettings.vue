<template>
  <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col h-full">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-100 shrink-0">
      <div>
        <h2 class="text-base font-bold text-slate-950 flex items-center gap-2">
          <Settings2 class="text-emerald-600 w-5 h-5" />
          Dashboard Pengaturan Enterprise
        </h2>
        <p class="text-[11px] text-slate-400 mt-0.5">Konfigurasi persisten server untuk Kunci API, parameter LLM cadangan, aturan validasi manifest, dan kamus perbaikan karakter OCR.</p>
      </div>
      <div class="flex gap-2">
        <button @click="resetToDefault"
          class="flex items-center gap-1 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-colors">
          <Undo2 class="w-3.5 h-3.5" />
          Reset Default
        </button>
        <button @click="saveToServer" :disabled="saving"
          class="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50">
          <Check :class="['w-3.5 h-3.5', saving && 'animate-pulse']" />
          {{ saving ? 'Menyimpan...' : 'Simpan ke Server' }}
        </button>
      </div>
    </div>

    <!-- Layout Grid: Sub-navigation and Settings Pane -->
    <div class="flex-1 flex flex-col md:flex-row gap-6 min-h-0">
      <!-- Sub-tabs Left Menu -->
      <div class="md:w-52 shrink-0 flex flex-row md:flex-col gap-1 border-b md:border-b-0 md:border-r border-slate-100 pb-3 md:pb-0 md:pr-4">
        <button v-for="t in subTabs" :key="t.value"
          @click="activeSubTab = t.value"
          :class="['text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
            activeSubTab === t.value ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900']">
          <component :is="t.icon" class="w-4 h-4" />
          {{ t.label }}
        </button>
      </div>

      <!-- Settings Panels (Scrollable) -->
      <div class="flex-1 overflow-y-auto pr-1 min-h-0">
        
        <!-- Tab 1: API Keys & Engine -->
        <div v-show="activeSubTab === 'keys'" class="space-y-5">
          <div class="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 mb-4">
              <Key class="w-4 h-4 text-emerald-600" />
              API Credentials (API Keys)
            </h3>
            <div class="space-y-4">
              <!-- Gemini API Key -->
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1">GOOGLE GEMINI API KEY</label>
                <div class="relative">
                  <input :type="showGeminiKey ? 'text' : 'password'" v-model="settings.geminiApiKey"
                    :placeholder="settings.geminiApiKeyMasked || 'Masukkan Kunci API Gemini'"
                    class="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-emerald-500 focus:border-emerald-500 bg-white" />
                  <button @click="showGeminiKey = !showGeminiKey" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <Eye v-if="!showGeminiKey" class="w-3.5 h-3.5" />
                    <EyeOff v-else class="w-3.5 h-3.5" />
                  </button>
                </div>
                <p class="text-[9px] text-slate-400 mt-1">Digunakan untuk akses langsung ke model Google Gemini.</p>
              </div>

              <!-- OpenRouter API Key -->
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1">OPENROUTER API KEY</label>
                <div class="relative">
                  <input :type="showOpenRouterKey ? 'text' : 'password'" v-model="settings.openrouterApiKey"
                    :placeholder="settings.openrouterApiKeyMasked || 'Masukkan Kunci API OpenRouter'"
                    class="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-emerald-500 focus:border-emerald-500 bg-white" />
                  <button @click="showOpenRouterKey = !showOpenRouterKey" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <Eye v-if="!showOpenRouterKey" class="w-3.5 h-3.5" />
                    <EyeOff v-else class="w-3.5 h-3.5" />
                  </button>
                </div>
                <p class="text-[9px] text-slate-400 mt-1">Digunakan sebagai API utama OpenRouter atau backend fallback.</p>
              </div>
            </div>
          </div>

          <div class="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 mb-4">
              <Cpu class="w-4 h-4 text-emerald-600" />
              Engine & Fallback Routing
            </h3>
            <div class="space-y-4">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1">MESIN DEFAULT APLIKASI (ON STARTUP)</label>
                <select v-model="settings.defaultEngine" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white">
                  <option value="tesseract">Tesseract (Local Offline)</option>
                  <option value="gemini">Gemini AI (Cloud AI)</option>
                  <option value="openrouter">OpenRouter (Multi-model Cloud)</option>
                </select>
              </div>

              <label class="flex items-start gap-3 text-xs cursor-pointer select-none">
                <input v-model="settings.enableFallback" type="checkbox"
                  class="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                <div>
                  <span class="font-bold text-slate-700 block">Aktifkan Fallback Cloud</span>
                  <span class="text-[10px] text-slate-400 block mt-0.5">Jika Gemini Cloud mengalami kegagalan/rate-limit, otomatis alihkan pemindaian ke OpenRouter agar proses kerja tetap berlanjut.</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        <!-- Tab 2: LLM & OCR Parameters -->
        <div v-show="activeSubTab === 'llm'" class="space-y-5">
          <div class="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 mb-4">
              <Sparkles class="w-4 h-4 text-emerald-600" />
              Model & Tuning Parameter LLM
            </h3>
            <div class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-[10px] font-bold text-slate-500 mb-1">MODEL GOOGLE GEMINI</label>
                  <select v-model="settings.geminiModel" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white">
                    <option value="gemini-1.5-flash">Gemini 1.5 Flash (Cepat & Efisien)</option>
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro (Detail & Akurat Tinggi)</option>
                    <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash Exp (Terbaru)</option>
                  </select>
                </div>

                <div>
                  <label class="block text-[10px] font-bold text-slate-500 mb-1">MODEL OPENROUTER</label>
                  <input v-model="settings.openrouterModel" type="text"
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white" />
                </div>

                <div>
                  <label class="block text-[10px] font-bold text-slate-500 mb-1">BAHASA OCR TESSERACT (LOCAL)</label>
                  <select v-model="settings.tesseractLang" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white">
                    <option value="ind">Indonesian (ind)</option>
                    <option value="eng">English (eng)</option>
                    <option value="ind+eng">Indonesian + English (ind+eng)</option>
                  </select>
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between text-[10px] font-bold text-slate-500">
                    <span>TEMPERATURE (KREATIFITAS MODEL)</span>
                    <span class="text-emerald-600 font-mono">{{ settings.temperature }}</span>
                  </div>
                  <input v-model.number="settings.temperature" type="range" min="0" max="1" step="0.1"
                    class="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                </div>
              </div>

              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1">CUSTOM SYSTEM PROMPT EKSTRAKSI</label>
                <textarea v-model="settings.prompt" rows="5"
                  class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-slate-900 text-slate-100 focus:ring-emerald-500 focus:border-emerald-500 resize-y"></textarea>
                <p class="text-[9px] text-slate-400 mt-1">Mengatur cara mesin AI membaca baris teks paspor dan memetakan zona MRZ secara spesifik.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 3: Validasi & Koreksi Karakter -->
        <div v-show="activeSubTab === 'validation'" class="space-y-5">
          <!-- Aturan Validasi -->
          <div class="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 mb-4">
              <ShieldAlert class="w-4 h-4 text-emerald-600" />
              Aturan & Validasi Umrah
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1">MIN. MASA AKTIF PASPOR (BULAN)</label>
                <input v-model.number="settings.minExpiryMonths" type="number" min="1" max="60"
                  class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white" />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1">BATAS USIA ANAK (TAHUN)</label>
                <input v-model.number="settings.childAgeLimit" type="number" min="1" max="21"
                  class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white" />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1">DEFAULT KEWARGANEGARAAN</label>
                <input v-model="settings.defaultNationality" type="text" maxlength="3"
                  class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white uppercase font-mono" />
              </div>
            </div>
          </div>

          <!-- Koreksi Otomatis -->
          <div class="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 mb-4">
              <Wrench class="w-4 h-4 text-emerald-600" />
              Kamus Perbaikan Karakter OCR Dinamis
            </h3>
            <div class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label class="flex items-start gap-3 text-xs cursor-pointer select-none">
                  <input v-model="settings.autoRepairOcrErrors" type="checkbox"
                    class="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                  <div>
                    <span class="font-bold text-slate-700 block">Koreksi Otomatis Karakter</span>
                    <span class="text-[10px] text-slate-400 block mt-0.5">Memperbaiki typo akibat pembacaan optik kamera berdasarkan peta kamus karakter di bawah ini.</span>
                  </div>
                </label>
                <label class="flex items-start gap-3 text-xs cursor-pointer select-none">
                  <input v-model="settings.autoCapitalizeName" type="checkbox"
                    class="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                  <div>
                    <span class="font-bold text-slate-700 block">Paksa Kapitalisasi Nama</span>
                    <span class="text-[10px] text-slate-400 block mt-0.5">Memaksa semua nama penumpang menjadi UPPERCASE untuk mematuhi manifes penerbangan resmi.</span>
                  </div>
                </label>
              </div>

              <!-- Kamus Nama -->
              <div class="border-t border-slate-200/60 pt-4">
                <h4 class="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-wide">PETA KOREKSI NAMA PENUMPANG</h4>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                  <div v-for="(val, key) in settings.nameRepairMap" :key="key" 
                    class="flex items-center justify-between px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono">
                    <span>"{{ key }}" → "{{ val }}"</span>
                    <button @click="removeMapItem('name', key)" class="text-rose-500 hover:text-rose-700 font-bold ml-2">×</button>
                  </div>
                </div>
                <div class="flex gap-2 max-w-sm">
                  <input v-model="newMap.name.key" type="text" placeholder="Salah (ex: 0)" maxlength="1"
                    class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-center font-mono" />
                  <input v-model="newMap.name.val" type="text" placeholder="Benar (ex: O)" maxlength="1"
                    class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-center font-mono" />
                  <button @click="addMapItem('name')" class="px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold font-sans">Tambah</button>
                </div>
              </div>

              <!-- Kamus Paspor -->
              <div class="border-t border-slate-200/60 pt-4">
                <h4 class="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-wide">PETA KOREKSI NOMOR PASPOR</h4>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                  <div v-for="(val, key) in settings.passportRepairMap" :key="key" 
                    class="flex items-center justify-between px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono">
                    <span>"{{ key }}" → "{{ val }}"</span>
                    <button @click="removeMapItem('passport', key)" class="text-rose-500 hover:text-rose-700 font-bold ml-2">×</button>
                  </div>
                </div>
                <div class="flex gap-2 max-w-sm">
                  <input v-model="newMap.passport.key" type="text" placeholder="Salah (ex: O)" maxlength="1"
                    class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-center font-mono" />
                  <input v-model="newMap.passport.val" type="text" placeholder="Benar (ex: 0)" maxlength="1"
                    class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs text-center font-mono" />
                  <button @click="addMapItem('passport')" class="px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold font-sans">Tambah</button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Settings2, Key, Cpu, Sparkles, ShieldAlert, Wrench, Undo2, Check, Eye, EyeOff } from 'lucide-vue-next'

const emit = defineEmits(['save'])

const activeSubTab = ref('keys')
const showGeminiKey = ref(false)
const showOpenRouterKey = ref(false)
const saving = ref(false)

const subTabs = [
  { value: 'keys', label: 'API Keys & Mesin', icon: Key },
  { value: 'llm', label: 'Model & Parameter LLM', icon: Sparkles },
  { value: 'validation', label: 'Validasi & Kamus OCR', icon: ShieldAlert }
]

const settings = reactive({
  geminiApiKey: '',
  geminiApiKeyMasked: '',
  openrouterApiKey: '',
  openrouterApiKeyMasked: '',
  defaultEngine: 'tesseract',
  enableFallback: true,
  geminiModel: 'gemini-1.5-flash',
  openrouterModel: 'google/gemini-flash-1.5',
  tesseractLang: 'ind',
  prompt: '',
  temperature: 0.1,
  minExpiryMonths: 6,
  defaultNationality: 'IDN',
  childAgeLimit: 12,
  autoRepairOcrErrors: true,
  autoCapitalizeName: true,
  nameRepairMap: {},
  passportRepairMap: {}
})

const newMap = reactive({
  name: { key: '', val: '' },
  passport: { key: '', val: '' }
})

async function loadFromServer() {
  try {
    const res = await fetch('/api/config')
    const json = await res.json()
    if (json.success) {
      Object.assign(settings, json.data)
      emit('save', { ...settings })
    }
  } catch (err) {
    console.error('Gagal mengambil konfigurasi dari server:', err)
  }
}

async function saveToServer() {
  saving.value = true
  try {
    const payload = { ...settings }
    // Clean keys placeholders
    if (payload.geminiApiKey === '') {
      payload.geminiApiKey = '';
    }
    if (payload.openrouterApiKey === '') {
      payload.openrouterApiKey = '';
    }

    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const json = await res.json()
    if (json.success) {
      alert('Pengaturan berhasil disimpan di server!')
      await loadFromServer()
    } else {
      alert('Gagal menyimpan: ' + json.error)
    }
  } catch (err) {
    alert('Gagal menghubungi server: ' + err.message)
  } finally {
    saving.value = false
  }
}

async function resetToDefault() {
  if (!confirm('Apakah Anda yakin ingin mengembalikan seluruh pengaturan server ke nilai default?')) return
  
  const defaultPrompt = `Extract all text visible in this passport image. Output raw text only, line by line.
For the MRZ zone (two lines at the bottom containing < characters), reproduce every character exactly including all < symbols.
No labels, no explanations, no markdown. Raw extracted text only.`

  const defaults = {
    geminiApiKey: '',
    openrouterApiKey: '',
    defaultEngine: 'tesseract',
    enableFallback: true,
    geminiModel: 'gemini-1.5-flash',
    openrouterModel: 'google/gemini-flash-1.5',
    tesseractLang: 'ind',
    prompt: defaultPrompt,
    temperature: 0.1,
    minExpiryMonths: 6,
    defaultNationality: 'IDN',
    childAgeLimit: 12,
    autoRepairOcrErrors: true,
    autoCapitalizeName: true,
    nameRepairMap: {
      '0': 'O', '1': 'I', '2': 'Z', '5': 'S', '8': 'B', '6': 'G'
    },
    passportRepairMap: {
      'O': '0', 'I': '1', 'L': '1', 'S': '5', 'B': '8', 'G': '6', 'Z': '2'
    }
  }

  saving.value = true
  try {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(defaults)
    })
    const json = await res.json()
    if (json.success) {
      alert('Konfigurasi default berhasil disimpan!')
      await loadFromServer()
    }
  } catch (err) {
    alert('Gagal mereset: ' + err.message)
  } finally {
    saving.value = false
  }
}

function addMapItem(type) {
  const mapKey = newMap[type].key.toUpperCase().trim()
  const mapVal = newMap[type].val.toUpperCase().trim()
  if (!mapKey || !mapVal) {
    alert('Karakter asal dan tujuan tidak boleh kosong!')
    return
  }
  if (type === 'name') {
    settings.nameRepairMap[mapKey] = mapVal
  } else {
    settings.passportRepairMap[mapKey] = mapVal
  }
  newMap[type].key = ''
  newMap[type].val = ''
}

function removeMapItem(type, key) {
  if (type === 'name') {
    delete settings.nameRepairMap[key]
  } else {
    delete settings.passportRepairMap[key]
  }
}

onMounted(() => {
  loadFromServer()
})
</script>
