<template>
  <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex-1 flex flex-col">
    <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
      <div>
        <h2 class="text-base font-bold text-slate-950 flex items-center gap-2">
          <ClipboardList class="text-emerald-600 w-5 h-5" />
          Review Manifest Paspor
        </h2>
        <p class="text-[11px] text-slate-400 mt-0.5">Edit dan validasi sebelum disimpan.</p>
      </div>
      <button @click="$emit('reset')" class="text-xs flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-600 font-medium transition-colors">
        <RotateCcw class="w-3.5 h-3.5" /> Clear
      </button>
    </div>

    <form @submit.prevent="submit" class="space-y-4 flex-1">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <Field label="NOMOR PASPOR" v-model="local.passportNumber" :filled="!!data.passportNumber" class-name="uppercase tracking-wider" />
        <Field label="KEWARGANEGARAAN" v-model="local.nationality" :filled="!!data.nationality" placeholder="IDN" class-name="uppercase" />

        <div class="sm:col-span-2">
          <Field label="NAMA LENGKAP" v-model="local.fullName" :filled="!!data.fullName" class-name="uppercase" />
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 mb-1">JENIS KELAMIN</label>
          <select v-model="local.sex" :class="['w-full px-3 py-2 border rounded-lg text-sm font-semibold focus:ring-emerald-500 focus:border-emerald-500 bg-white',
            data.sex ? 'border-emerald-500' : 'border-slate-300']">
            <option value="">PILIH</option>
            <option value="M">LAKI-LAKI (M)</option>
            <option value="F">PEREMPUAN (F)</option>
          </select>
        </div>

        <Field label="TANGGAL LAHIR" v-model="local.birthDate" :filled="!!data.birthDate" type="date" />
        <Field label="TANGGAL TERBIT" v-model="local.issueDate" :filled="!!data.issueDate" type="date" />
        <Field label="TANGGAL KADALUARSA" v-model="local.expiryDate" :filled="!!data.expiryDate" type="date" />

        <div class="sm:col-span-2">
          <Field label="KANTOR PENERBIT" v-model="local.placeOfIssue" :filled="!!data.placeOfIssue" class-name="uppercase" />
        </div>

        <div class="sm:col-span-2">
          <label class="block text-[11px] font-bold text-slate-600 mb-1">MRZ RAW</label>
          <textarea v-model="local.mrz" rows="2"
            class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-slate-900 text-emerald-400 focus:ring-emerald-500 focus:border-emerald-500 resize-none"></textarea>
        </div>
      </div>

      <div class="flex gap-3 pt-2 border-t border-slate-100">
        <button type="submit" :disabled="scanning"
          class="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50">
          <Save class="w-4 h-4" />
          Simpan ke Database
        </button>
        <button type="button" @click="$emit('copy', local)"
          class="flex items-center gap-2 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-sm font-semibold text-slate-700 transition-colors">
          <Copy class="w-4 h-4" />
          JSON
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, watch, h } from 'vue'
import { ClipboardList, RotateCcw, Save, Copy } from 'lucide-vue-next'

const props = defineProps({ data: Object, engine: String, scanning: Boolean })
const emit = defineEmits(['save', 'reset', 'copy'])

const local = reactive({ ...props.data })

watch(() => props.data, (val) => Object.assign(local, val), { deep: true })

function submit() {
  emit('save', {
    passport_number: local.passportNumber,
    full_name: local.fullName,
    nationality: local.nationality,
    sex: local.sex,
    birth_date: local.birthDate,
    issue_date: local.issueDate,
    expiry_date: local.expiryDate,
    place_of_issue: local.placeOfIssue,
    mrz: local.mrz,
  })
}

// Inline component using render function to avoid requiring the runtime template compiler
const Field = {
  props: ['label', 'modelValue', 'filled', 'type', 'placeholder', 'className'],
  emits: ['update:modelValue'],
  render() {
    return h('label', { class: 'block' }, [
      h('span', { class: 'block text-[11px] font-bold text-slate-600 mb-1' }, this.label),
      h('input', {
        type: this.type || 'text',
        value: this.modelValue,
        placeholder: this.placeholder || '',
        onInput: (event) => this.$emit('update:modelValue', event.target.value),
        class: [
          'w-full px-3 py-2 border rounded-lg text-sm font-semibold focus:ring-emerald-500 focus:border-emerald-500 transition-all bg-white',
          this.filled ? 'border-emerald-500 bg-emerald-50/10' : 'border-slate-300',
          this.className || ''
        ]
      })
    ])
  }
}
</script>
