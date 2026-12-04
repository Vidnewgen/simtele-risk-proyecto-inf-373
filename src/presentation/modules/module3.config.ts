import type { ModuleConfig } from './module-config'
import { module3 as charts } from '@/presentation/utils/chart-builders'

export const module3Config: ModuleConfig = {
    code: 'MÓDULO 03',
    title: 'Oscilaciones por Ráfagas de Viento',
    subtitle: 'Oscilador 1-GDL con RK2/RK4, integral ∫x² (Trapecio, Simpson, Romberg) y sensibilidad al amortiguamiento',
    equation: 'm x″ + c x′ + k x = F₀ sin(ωt)',
    charts,
    fields: [
        { group: 'Estructura', key: 'm', label: 'm · masa (kg)', min: 0.001 },
        { group: 'Estructura', key: 'k', label: 'k · rigidez (N/m)', min: 0.001 },
        { group: 'Estructura', key: 'c', label: 'c · amortiguamiento (N·s/m)', min: 0 },
        { group: 'Viento', key: 'F0', label: 'F0 · amplitud del viento (N)', min: 0, hint: '0 = vibración libre' },
        { group: 'Viento', key: 'omega', label: 'ω · frecuencia del viento (rad/s)', min: 0 },
        { group: 'Simulación', key: 'T', label: 'T · duración (s)', min: 0.1 },
        { group: 'Simulación', key: 'pot', label: 'pot · N = 2^pot pasos', min: 3, max: 12, step: 1 },
        { group: 'Simulación', key: 'x0', label: 'x0 · posición inicial (m)' },
        { group: 'Simulación', key: 'v0', label: 'v0 · velocidad inicial (m/s)' },
    ],
}