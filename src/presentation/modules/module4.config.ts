import type { ModuleConfig } from './module-config'
import { module4 as charts } from '@/presentation/utils/chart-builders'

export const module4Config: ModuleConfig = {
    code: 'MÓDULO 04',
    title: 'Reconstrucción de Telemetría y Sensores',
    subtitle: 'Interpolación de Lagrange, Newton y spline cúbico natural sobre registros ocultos',
    equation: 'y = f(t) + ruido  ·  P(t) por nodos conocidos',
    charts,
    fields: [
        {
            group: 'Señal', key: 'fn', label: 'Señal de referencia', options: [
                { value: 'sin', label: 'sin(t)' },
                { value: 'exp', label: 'exp(-t)' },
                { value: 'runge', label: 'Runge 1/(1+25t²)' },
            ]
        },
        { group: 'Señal', key: 'a', label: 'a · inicio del intervalo' },
        { group: 'Señal', key: 'b', label: 'b · fin del intervalo', hint: 'Debe ser mayor que a' },
        { group: 'Muestreo', key: 'n', label: 'n · subintervalos', min: 5, max: 40, step: 1 },
        { group: 'Muestreo', key: 'ocultarCada', label: 'Ocultar cada k puntos', min: 2, step: 1 },
        { group: 'Ruido', key: 'ruido', label: 'Amplitud del ruido', min: 0 },
        { group: 'Ruido', key: 'semilla', label: 'Semilla aleatoria', step: 1 },
    ],
}