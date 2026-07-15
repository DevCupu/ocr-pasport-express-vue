<template>
  <div
    @click="$refs.input.click()"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop.prevent="onDrop"
    :class="['border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2.5 group',
      dragging ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/20']">
    <input ref="input" type="file" class="hidden" accept="image/*" @change="onInput">
    <div class="p-3 bg-white rounded-full shadow-sm text-slate-400 group-hover:text-emerald-600 group-hover:scale-110 transition-transform">
      <Loader2 v-if="scanning" class="w-8 h-8 animate-spin text-emerald-600" />
      <UploadCloud v-else class="w-8 h-8" />
    </div>
    <div>
      <p class="text-xs font-semibold text-slate-700">
        {{ scanning ? 'Memproses...' : 'Tarik gambar paspor ke sini, atau ' }}
        <span v-if="!scanning" class="text-emerald-600">pilih berkas</span>
      </p>
      <p class="text-[10px] text-slate-400 mt-0.5">JPEG, PNG, WebP — Maks. 10MB</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { UploadCloud, Loader2 } from 'lucide-vue-next'

defineProps({ scanning: Boolean })
const emit = defineEmits(['file'])
const dragging = ref(false)

function onInput(e) {
  if (e.target.files[0]) emit('file', e.target.files[0])
}
function onDrop(e) {
  dragging.value = false
  if (e.dataTransfer.files[0]) emit('file', e.dataTransfer.files[0])
}
</script>
