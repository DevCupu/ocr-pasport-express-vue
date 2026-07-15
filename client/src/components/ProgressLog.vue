<template>
  <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
    <div class="flex items-center gap-2 mb-2">
      <Terminal class="w-4 h-4 text-emerald-600" />
      <span class="text-xs font-bold text-slate-900">OCR Log</span>
      <span v-if="isScanning" class="ml-auto text-[10px] text-amber-500 font-semibold animate-pulse">Memproses...</span>
    </div>
    <div class="bg-slate-900 text-emerald-400 font-mono text-[10px] p-3 rounded-lg h-24 overflow-y-auto custom-scrollbar border border-slate-800">
      <div v-for="(log, i) in logs" :key="i">
        <span class="text-slate-500">[{{ log.time }}]</span> <span v-html="log.msg"></span>
      </div>
    </div>

    <div v-if="repairLogs.length > 0" class="mt-3 bg-slate-900 text-emerald-400 border border-emerald-500/30 rounded-xl p-3 font-mono text-xs">
      <div class="flex items-center gap-2 mb-2 border-b border-emerald-500/20 pb-1.5">
        <Cpu class="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
        <span class="font-bold tracking-wider text-[10px]">AUTO-REPAIR ENGINE LOG</span>
      </div>
      <div class="space-y-1 max-h-20 overflow-y-auto custom-scrollbar">
        <div v-for="(r, i) in repairLogs" :key="i" class="flex items-center gap-1 text-[11px] border-b border-emerald-500/10 pb-1">
          <span class="text-emerald-500 font-bold">[{{ r.source }}]</span>
          <span>{{ r.desc }}</span>
          <span class="text-slate-400 line-through ml-1">{{ r.raw }}</span>
          <span class="text-white font-bold bg-emerald-600/30 px-1 rounded ml-1">{{ r.repaired }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Terminal, Cpu } from 'lucide-vue-next'
defineProps({ logs: Array, repairLogs: Array, isScanning: Boolean })
</script>
