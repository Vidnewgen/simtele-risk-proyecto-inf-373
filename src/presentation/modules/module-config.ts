import type { SimulationResult } from '@/domain/models/api.types'
import type { ChartSpec } from '@/presentation/utils/chart-builders'

export interface FieldDef {
    key: string
    label: string
    group?: string                                   // título del grupo (param-group-title)
    hint?: string
    options?: { value: string; label: string }[]     // si existe => <select>
    min?: number
    max?: number
    step?: number | 'any'
    visible?: (p: Record<string, any>) => boolean
}

export interface Kpi {
    label: string
    value: string
    unit?: string
    desc?: string
    tone?: 'ok' | 'bad'
}

export interface ModuleConfig {
    code: string            // 'MÓDULO 01'
    title: string
    subtitle: string
    equation: string        // modelo que se muestra en la barra de escenario
    fields: FieldDef[]
    charts: (r: SimulationResult) => ChartSpec[]
    onChange?: (p: Record<string, any>) => void
}