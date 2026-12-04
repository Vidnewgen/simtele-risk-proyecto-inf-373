<script setup lang="ts">
import type { Kpi } from '@/presentation/modules/module-config'
defineProps<{ title: string; items: Kpi[] }>()
</script>

<template>
    <section class="metrics-grid" :aria-label="title">
        <div v-for="k in items" :key="k.label" class="metric-card" :class="k.tone ? `tone-${k.tone}` : ''">
            <span class="metric-title">{{ k.label }}</span>
            <div class="metric-value-wrap">
                <span class="metric-number">{{ k.value }}</span>
                <span v-if="k.unit" class="metric-unit">{{ k.unit }}</span>
            </div>
            <span v-if="k.desc" class="metric-desc">{{ k.desc }}</span>
        </div>
    </section>
</template>