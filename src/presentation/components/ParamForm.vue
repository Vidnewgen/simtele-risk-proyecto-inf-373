<script setup lang="ts">
import { computed } from 'vue'
import type { FieldDef } from '@/presentation/modules/module-config'

const props = defineProps<{ fields: FieldDef[]; params: Record<string, any> }>()

const groups = computed(() => {
    const out: { title: string; fields: FieldDef[] }[] = []
    for (const f of props.fields) {
        if (f.visible && !f.visible(props.params)) continue
        const title = f.group ?? 'Parámetros'
        let g = out.find((x) => x.title === title)
        if (!g) { g = { title, fields: [] }; out.push(g) }
        g.fields.push(f)
    }
    return out
})
</script>

<template>
    <div v-for="g in groups" :key="g.title" class="param-group">
        <h3 class="param-group-title">{{ g.title }}</h3>
        <div class="fields-grid">
            <div v-for="f in g.fields" :key="f.key" class="field-item">
                <label :for="`f-${f.key}`" class="field-label">{{ f.label }}</label>
                <select v-if="f.options" :id="`f-${f.key}`" v-model="params[f.key]" class="field-select">
                    <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
                </select>
                <input v-else :id="`f-${f.key}`" v-model.number="params[f.key]" type="number" :min="f.min" :max="f.max"
                    :step="f.step ?? 'any'" class="field-input" />
                <span v-if="f.hint" class="field-hint">{{ f.hint }}</span>
            </div>
        </div>
    </div>
</template>