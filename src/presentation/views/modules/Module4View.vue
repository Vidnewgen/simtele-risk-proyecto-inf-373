<script setup lang="ts">
import ModulePage from '@/presentation/components/ModulePage.vue'
import KpiGrid from '@/presentation/components/KpiGrid.vue'
import { module1Config } from '@/presentation/modules/module1.config'
import type { Kpi } from '@/presentation/modules/module-config'
import type { SimulationResult } from '@/domain/models/api.types'

const n = (v: unknown, d = 3) => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(d) : '—')

function kpis(r: SimulationResult): Kpi[] {
    const rk4 = r.methods.find((m) => m.metodo === 'RK4')
    const frenado = rk4?.resumen.referencia ?? NaN
    const reaccion = r.params.v0 * r.params.tReaccion
    const total = reaccion + frenado
    const margen = r.params.distDisponible - total
    const ok = margen >= 0
    return [
        { label: 'Tiempo de detención (s)', value: n(rk4?.resumen.valor?.tDetencion) },
        { label: 'Distancia de frenado (m)', value: n(frenado) },
        { label: 'Distancia de reacción (m)', value: n(reaccion) },
        { label: 'Distancia total (m)', value: n(total), tone: ok ? 'ok' : 'bad' },
        { label: 'Distancia disponible (m)', value: n(r.params.distDisponible) },
        { label: ok ? 'Margen disponible (m)' : 'Exceso sobre lo disponible (m)', value: n(Math.abs(margen)), tone: ok ? 'ok' : 'bad' },
    ]
}
</script>

<template>
    <ModulePage :module-id="1" :config="module1Config">
        <template #extra="{ result }">
            <KpiGrid title="Indicadores de detención" :items="kpis(result)" />
        </template>
    </ModulePage>
</template>