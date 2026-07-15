<template>
  <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col h-full">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-100">
      <div>
        <h2 class="text-base font-bold text-slate-950 flex items-center gap-2">
          <Database class="text-emerald-600 w-5 h-5" />
          Database Manifest Umrah
        </h2>
        <p class="text-[11px] text-slate-400 mt-0.5">Daftar paspor yang telah dipindai dan disimpan ke database lokal.</p>
      </div>
      <div class="flex items-center gap-2">
        <button @click="fetchManifests" :disabled="loading"
          class="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl transition-colors disabled:opacity-50"
          title="Refresh Data">
          <RefreshCw :class="['w-4 h-4', loading && 'animate-spin']" />
        </button>
        <button @click="exportCSV" :disabled="filteredManifests.length === 0"
          class="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50">
          <FileSpreadsheet class="w-3.5 h-3.5" />
          Ekspor CSV
        </button>
        <button @click="exportJSON" :disabled="filteredManifests.length === 0"
          class="flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-colors disabled:opacity-50">
          <FileJson class="w-3.5 h-3.5" />
          Ekspor JSON
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
      <div class="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl flex items-center gap-3">
        <div class="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
          <Database class="w-5 h-5" />
        </div>
        <div>
          <p class="text-[10px] font-bold text-slate-400 uppercase">Total Manifest</p>
          <p class="text-xl font-extrabold text-slate-900">{{ manifests.length }}</p>
        </div>
      </div>
      <div class="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl flex items-center gap-3">
        <div class="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
          <Users class="w-5 h-5" />
        </div>
        <div>
          <p class="text-[10px] font-bold text-slate-400 uppercase">Laki-Laki (M)</p>
          <p class="text-xl font-extrabold text-slate-900">{{ countGender('M') }}</p>
        </div>
      </div>
      <div class="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl flex items-center gap-3">
        <div class="p-2.5 bg-pink-100 text-pink-700 rounded-xl">
          <Users class="w-5 h-5" />
        </div>
        <div>
          <p class="text-[10px] font-bold text-slate-400 uppercase">Perempuan (F)</p>
          <p class="text-xl font-extrabold text-slate-900">{{ countGender('F') }}</p>
        </div>
      </div>
    </div>

    <!-- Filter & Search -->
    <div class="relative mb-4">
      <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
      <input v-model="searchQuery" type="text" placeholder="Cari berdasarkan nama atau nomor paspor..."
        class="w-full pl-10 pr-4 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 rounded-xl text-sm transition-all outline-none" />
    </div>

    <!-- Table Container -->
    <div class="flex-1 overflow-x-auto border border-slate-200 rounded-2xl custom-scrollbar">
      <table class="w-full text-left border-collapse text-xs">
        <thead>
          <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
            <th class="px-4 py-3">ID</th>
            <th class="px-4 py-3">Nomor Paspor</th>
            <th class="px-4 py-3">Nama Lengkap</th>
            <th class="px-4 py-3">Kewarganegaraan</th>
            <th class="px-4 py-3">JK</th>
            <th class="px-4 py-3">Tanggal Lahir</th>
            <th class="px-4 py-3">Masa Berlaku</th>
            <th class="px-4 py-3">Kantor Penerbit</th>
            <th class="px-4 py-3">Engine</th>
            <th class="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 font-medium text-slate-700">
          <tr v-for="item in filteredManifests" :key="item.id" class="hover:bg-slate-50/50 transition-colors">
            <td class="px-4 py-3 font-mono text-slate-400">#{{ item.id }}</td>
            <td class="px-4 py-3 font-bold text-slate-900 uppercase">{{ item.passport_number }}</td>
            <td class="px-4 py-3 uppercase">{{ item.full_name }}</td>
            <td class="px-4 py-3 uppercase font-mono">{{ item.nationality }}</td>
            <td class="px-4 py-3">
              <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold', 
                item.sex === 'M' ? 'bg-blue-50 text-blue-600' : item.sex === 'F' ? 'bg-pink-50 text-pink-600' : 'bg-slate-50 text-slate-600']">
                {{ item.sex || '-' }}
              </span>
            </td>
            <td class="px-4 py-3 font-mono">{{ item.birth_date || '-' }}</td>
            <td class="px-4 py-3 font-mono">
              <span :class="[isExpiredSoon(item.expiry_date) ? 'text-rose-600 font-bold' : 'text-slate-700']">
                {{ item.expiry_date || '-' }}
              </span>
            </td>
            <td class="px-4 py-3 uppercase">{{ item.place_of_issue || '-' }}</td>
            <td class="px-4 py-3">
              <span class="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-full font-mono text-[9px] uppercase">
                {{ item.engine }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <button @click="deleteItem(item.id)" 
                class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                title="Hapus Data">
                <Trash2 class="w-4 h-4" />
              </button>
            </td>
          </tr>
          <tr v-if="filteredManifests.length === 0">
            <td colspan="10" class="text-center py-10 text-slate-400 font-medium bg-slate-50/20">
              <Database class="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-500" />
              Tidak ada data manifest ditemukan
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Database, Search, Trash2, RefreshCw, FileSpreadsheet, FileJson, Users } from 'lucide-vue-next'

const props = defineProps({
  minExpiryMonths: { type: Number, default: 6 }
})

const manifests = ref([])
const loading = ref(false)
const searchQuery = ref('')

async function fetchManifests() {
  loading.value = true
  try {
    const res = await fetch('/api/manifest')
    const json = await res.json()
    if (json.success) {
      manifests.value = json.data
    }
  } catch (err) {
    console.error('Gagal memuat manifest:', err)
  } finally {
    loading.value = false
  }
}

async function deleteItem(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus data manifest ini dari database?')) return
  try {
    const res = await fetch(`/api/manifest/${id}`, { method: 'DELETE' })
    const json = await res.json()
    if (json.success) {
      manifests.value = manifests.value.filter(m => m.id !== id)
    } else {
      alert('Gagal menghapus data: ' + json.error)
    }
  } catch (err) {
    alert('Gagal menghapus data: ' + err.message)
  }
}

const filteredManifests = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return manifests.value
  return manifests.value.filter(m => 
    (m.full_name && m.full_name.toLowerCase().includes(q)) ||
    (m.passport_number && m.passport_number.toLowerCase().includes(q)) ||
    (m.nationality && m.nationality.toLowerCase().includes(q))
  )
})

function countGender(g) {
  return manifests.value.filter(m => m.sex === g).length
}

function isExpiredSoon(dateStr) {
  if (!dateStr) return false
  const exp = new Date(dateStr)
  const today = new Date()
  const diffTime = exp - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays < (props.minExpiryMonths * 30)
}

function exportCSV() {
  if (filteredManifests.value.length === 0) return
  
  const headers = ['ID', 'Nomor Paspor', 'Nama Lengkap', 'Kewarganegaraan', 'Jenis Kelamin', 'Tanggal Lahir', 'Tanggal Terbit', 'Tanggal Kadaluarsa', 'Kantor Penerbit', 'Engine', 'Tanggal Disimpan']
  const rows = filteredManifests.value.map(m => [
    m.id,
    m.passport_number,
    m.full_name,
    m.nationality,
    m.sex,
    m.birth_date,
    m.issue_date,
    m.expiry_date,
    m.place_of_issue,
    m.engine,
    m.created_at
  ])

  let csvContent = "data:text/csv;charset=utf-8," 
    + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n')
  
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", `manifest_paspor_umrah_${Date.now()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function exportJSON() {
  if (filteredManifests.value.length === 0) return
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredManifests.value, null, 2))
  const link = document.createElement("a")
  link.setAttribute("href", dataStr)
  link.setAttribute("download", `manifest_paspor_umrah_${Date.now()}.json`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

onMounted(() => {
  fetchManifests()
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
