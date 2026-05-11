<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="close" />

        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 class="text-base font-bold text-slate-900">
              {{ isEditing ? 'Editar comida' : 'Nueva comida' }}
            </h2>
            <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-400">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Form -->
          <form @submit.prevent="onSubmit" class="px-6 py-5 space-y-4">
            <!-- Name -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Nombre <span class="text-red-500">*</span></label>
              <input
                v-model="form.name"
                type="text"
                placeholder="Nombre de la comida"
                maxlength="255"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                :class="errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'"
              />
              <p v-if="errors.name" class="text-xs text-red-500">{{ errors.name }}</p>
            </div>

            <!-- Clasificacion -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Clasificación</label>
              <input
                v-model="form.clasification"
                type="text"
                placeholder="ej: Entrada, Principal, Postre"
                maxlength="100"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 transition-colors"
              />
            </div>

            <!-- Description -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Descripción</label>
              <textarea
                v-model="form.description"
                placeholder="Descripción opcional"
                rows="3"
                maxlength="5000"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 resize-none transition-colors"
              />
              <p class="text-xs text-slate-400 text-right">{{ form.description?.length ?? 0 }}/5000</p>
            </div>

            <!-- Image URL -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">URL de imagen</label>
              <input
                v-model="form.imageUrl"
                type="url"
                placeholder="https://..."
                maxlength="500"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 transition-colors"
              />
              <!-- Preview -->
              <div v-if="form.imageUrl" class="mt-2">
                <img
                  :src="form.imageUrl"
                  alt="preview"
                  class="h-24 w-full object-cover rounded-xl border border-slate-200"
                  @error="($event.target as HTMLImageElement).style.display = 'none'"
                />
              </div>
            </div>

            <!-- Server error -->
            <div v-if="serverError" class="flex items-start gap-2 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
              {{ serverError }}
            </div>

            <!-- Actions -->
            <div class="flex gap-2 pt-1">
              <button
                type="button"
                @click="close"
                class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                :disabled="loading"
                class="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {{ loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear comida' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, AlertCircle } from 'lucide-vue-next'
import { adminCreateMeal, adminUpdateMeal } from '../../services/adminMealService'
import type { Meal, MealRequestDto } from '../../types/menu'

interface Props {
  modelValue: boolean
  editMeal?: Meal | null
}

const props = withDefaults(defineProps<Props>(), { editMeal: null })

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved', meal: Meal): void
}>()

const isEditing = ref(false)
const loading = ref(false)
const serverError = ref<string | null>(null)

interface Form {
  name: string
  clasification: string
  description: string
  imageUrl: string
}

const form = ref<Form>({ name: '', clasification: '', description: '', imageUrl: '' })
const errors = ref<Partial<Record<keyof Form, string>>>({})

watch(() => props.modelValue, (open) => {
  if (!open) return
  serverError.value = null
  errors.value = {}
  if (props.editMeal) {
    isEditing.value = true
    form.value = {
      name: props.editMeal.name,
      clasification: props.editMeal.clasification ?? '',
      description: props.editMeal.description ?? '',
      imageUrl: props.editMeal.imageUrl ?? '',
    }
  } else {
    isEditing.value = false
    form.value = { name: '', clasification: '', description: '', imageUrl: '' }
  }
})

function validate(): boolean {
  errors.value = {}
  if (!form.value.name || form.value.name.trim().length < 2) {
    errors.value.name = 'El nombre debe tener al menos 2 caracteres.'
  }
  return Object.keys(errors.value).length === 0
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  serverError.value = null
  try {
    const body: MealRequestDto = {
      name: form.value.name.trim(),
      clasification: form.value.clasification.trim() || undefined,
      description: form.value.description.trim() || undefined,
      imageUrl: form.value.imageUrl.trim() || undefined,
    }
    let result: Meal
    if (isEditing.value && props.editMeal) {
      result = await adminUpdateMeal(props.editMeal.id, body)
    } else {
      result = await adminCreateMeal(body)
    }
    emit('saved', result)
    close()
  } catch (e) {
    serverError.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function close() {
  emit('update:modelValue', false)
}
</script>
