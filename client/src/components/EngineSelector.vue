<template>
  <div class="bg-slate-50 rounded-xl p-3 border border-slate-100">
    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Pilih Engine OCR</p>
    <div class="grid grid-cols-2 gap-1.5">
      <button v-for="e in engineList" :key="e.value"
        @click="!e.disabled && $emit('update:modelValue', e.value)"
        :title="e.disabled ? 'Konfigurasi API key di .env server' : ''"
        :class="['text-center px-2 py-2.5 rounded-lg border text-[11px] font-bold transition-all',
          e.disabled ? 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed' :
          modelValue === e.value ? 'border-emerald-500 bg-emerald-50 text-emerald-700 cursor-pointer' :
          'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 cursor-pointer']">
        <component :is="e.icon" class="w-3.5 h-3.5 mx-auto mb-1" />
        {{ e.label }}
        <div :class="['text-[9px] font-normal mt-0.5',
          e.disabled ? 'text-slate-300' : modelValue === e.value ? 'text-emerald-600' : 'text-slate-400']">
          {{ e.disabled ? 'Perlu .env' : e.desc }}
        </div>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Cpu, Sparkles, Zap } from 'lucide-vue-next'

const props = defineProps({ modelValue: String, available: Object })
defineEmits(['update:modelValue'])

const engineList = computed(() => [
  { value: 'tesseract', label: 'Tesseract', desc: 'Offline / Gratis', icon: Cpu, disabled: false },
  { value: 'gemini', label: 'Gemini AI', desc: '+ OR Fallback', icon: Sparkles, disabled: !props.available?.gemini },
  { value: 'openrouter', label: 'OpenRouter', desc: 'API Langsung', icon: Zap, disabled: !props.available?.openrouter },
])
</script>
