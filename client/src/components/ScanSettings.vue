<template>
  <div>
    <button @click="open = !open" class="w-full flex items-center justify-between text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors">
      <span class="flex items-center gap-1.5">
        <SlidersHorizontal class="w-4 h-4 text-emerald-600" />
        PREPROCESSING EDITOR
      </span>
      <ChevronDown :class="['w-4 h-4 transition-transform', open && 'rotate-180']" />
    </button>

    <div v-if="open" class="mt-3 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
      <div v-for="toggle in toggles" :key="toggle.key" class="flex items-center justify-between text-xs">
        <span class="font-semibold text-slate-600">{{ toggle.label }}</span>
        <input type="checkbox" v-model="modelValue[toggle.key]" @change="$emit('change')" class="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4">
      </div>
      <div v-for="slider in sliders" :key="slider.key" class="space-y-1">
        <div class="flex justify-between text-[11px] text-slate-600 font-medium">
          <span>{{ slider.label }}</span>
          <span class="font-bold text-emerald-600">{{ modelValue[slider.key] }}{{ slider.unit }}</span>
        </div>
        <input type="range" v-model="modelValue[slider.key]" :min="slider.min" :max="slider.max" :step="slider.step"
          @change="$emit('change')" class="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer">
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { SlidersHorizontal, ChevronDown } from 'lucide-vue-next'

defineProps({ modelValue: Object })
defineEmits(['update:modelValue', 'change'])

const open = ref(false)

const toggles = [
  { key: 'grayscale', label: 'Convert Grayscale (Direkomendasikan)' },
  { key: 'sharpen', label: 'Sharpen Edge Filter' },
  { key: 'threshold', label: "Otsu's Adaptive Binarization" },
]
const sliders = [
  { key: 'contrast', label: 'Kontras', min: 0.5, max: 3.0, step: 0.1, unit: 'x' },
  { key: 'brightness', label: 'Kecerahan', min: -100, max: 100, step: 5, unit: '' },
  { key: 'rotate', label: 'Rotasi', min: -180, max: 180, step: 90, unit: '°' },
]
</script>
