<script setup lang="ts">
import ModulePage from '@/presentation/components/ModulePage.vue'
import KpiGrid from '@/presentation/components/KpiGrid.vue'
import { module4Config } from '@/presentation/modules/module4.config'
import { formatSci } from '@/presentation/utils/format'
import type { Kpi } from '@/presentation/modules/module-config'
import type { SimulationResult } from '@/domain/models/api.types'

const sci = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? formatSci(v, 2) : '—')

function kpis(r: SimulationResult): Kpi[] {
    const ms = r.methods.filter((m) => m.familia === 'INTERPOLACION')
    const best = [...ms].sort((a, b) => (a.resumen.metricaError.errMax ?? Infinity) - (b.resumen.metricaError.errMax ?? Infinity))[0]
    const lag = ms.find((m) => m.metodo === 'Lagrange')
    return [
        { label: 'Nodos conocidos / ocultos', value: `${lag?.resumen.valor?.nodos?.t.length ?? '—'} / ${lag?.resumen.valor?.ocultos?.length ?? '—'}` },
        ...ms.map((m) => ({ label: `Error máx · ${m.metodo}`, value: sci(m.resumen.metricaError.errMax) })),
        { label: 'Constante de Lebesgue', value: sci(lag?.resumen.metricaError.lebesgue), tone: (lag?.resumen.metricaError.lebesgue ?? 0) > 50 ? 'bad' : 'ok' },
        { label: 'Mejor reconstrucción', value: best?.metodo ?? '—', tone: 'ok' },
    ]
}
</script>

<template>
    <ModulePage :module-id="4" :config="module4Config">
        <template #extra="{ result }">
            <KpiGrid title="Calidad de la reconstrucción" :items="kpis(result)" />
        </template>
    </ModulePage>
</template>