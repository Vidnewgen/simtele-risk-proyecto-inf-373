<script setup lang="ts">
import ModulePage from '@/presentation/components/ModulePage.vue'
import KpiGrid from '@/presentation/components/KpiGrid.vue'
import { module2Config } from '@/presentation/modules/module2.config'
import { formatSci } from '@/presentation/utils/format'
import type { Kpi } from '@/presentation/modules/module-config'
import type { SimulationResult } from '@/domain/models/api.types'

const n = (v: unknown, d = 3) => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(d) : '—')
const sci = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? formatSci(v, 2) : '—')

function kpis(r: SimulationResult): Kpi[] {
    const lin = r.methods.filter((m) => m.familia === 'SISTEMAS_LINEALES')
    const raiz = r.methods.find((m) => m.metodo.startsWith('Newton'))?.resumen.valor?.raiz
    const margen = typeof raiz === 'number' ? raiz - r.params.retrasoDias : NaN
    const noConv = lin.filter((m) => !m.convergio).map((m) => m.metodo)
    return [
        { label: 'κ(A) número de condición', value: sci(lin[0]?.resumen.metricaError.kappa) },
        { label: 't* al umbral', value: n(raiz) },
        { label: 'Retraso de mantenimiento', value: n(r.params.retrasoDias, 1) },
        { label: margen >= 0 ? 'Margen antes del umbral' : 'Pasa del umbral por', value: n(Math.abs(margen)), tone: margen >= 0 ? 'ok' : 'bad' },
        { label: 'Iterativos sin convergencia', value: noConv.length ? noConv.join(', ') : 'Ninguno', tone: noConv.length ? 'bad' : 'ok' },
    ]
}
</script>

<template>
    <ModulePage :module-id="2" :config="module2Config">
        <template #extra="{ result }">
            <KpiGrid title="Indicadores de deterioro y condicionamiento" :items="kpis(result)" />
        </template>
    </ModulePage>
</template>