<template>
  <div class="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm">
    <transition-group name="toast">
      <div v-for="t in toasts" :key="t.id"
        :class="['flex items-start gap-3 p-3 rounded-xl shadow-lg text-sm font-semibold text-white cursor-pointer border',
          t.type === 'success' ? 'bg-emerald-600 border-emerald-500' :
          t.type === 'warning' ? 'bg-amber-500 border-amber-400' :
          t.type === 'error' ? 'bg-red-500 border-red-400' : 'bg-slate-700 border-slate-600']"
        @click="$emit('dismiss', t.id)">
        <CheckCircle v-if="t.type === 'success'" class="w-4 h-4 shrink-0 mt-0.5" />
        <AlertTriangle v-else-if="t.type === 'warning'" class="w-4 h-4 shrink-0 mt-0.5" />
        <XCircle v-else-if="t.type === 'error'" class="w-4 h-4 shrink-0 mt-0.5" />
        <Info v-else class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ t.text }}</span>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-vue-next'
defineProps({ toasts: Array })
defineEmits(['dismiss'])
</script>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(100%); }
</style>
