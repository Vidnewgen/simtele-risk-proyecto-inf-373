import type { ModuleConfig } from './module-config'
import { module1 as charts } from '@/presentation/utils/chart-builders'

export const module1Config: ModuleConfig = {
    code: 'MÓDULO 01',
    title: 'Detención de Emergencia',
    subtitle: 'Resolución de EDO (RK2, RK4), Integración Compuesta (Trapecio, Simpson 1/3, Romberg) y Raíces',
    equation: "x″ = −a(t) · x(0)=0 · x′(0)=v₀",
    charts,
    fields: [
        {
            group: 'Modelo de frenado', key: 'perfil', label: 'Perfil de desaceleración', options: [
                { value: 'constante', label: 'Constante' },
                { value: 'cubico', label: 'Cúbico (raíz triple)' },
            ]
        },
        { group: 'Modelo de frenado', key: 'v0', label: 'v0 · velocidad inicial (m/s)', min: 0.1 },
        { group: 'Modelo de frenado', key: 'a', label: 'a · desaceleración (m/s²)', min: 0.01, visible: (p) => p.perfil !== 'cubico' },
        { group: 'Modelo de frenado', key: 'T', label: 'T · tiempo de detención (s)', min: 0.1, visible: (p) => p.perfil === 'cubico' },
        { group: 'Operación', key: 'tReaccion', label: 'Tiempo de reacción (s)', min: 0 },
        { group: 'Operación', key: 'distDisponible', label: 'Distancia disponible (m)', min: 1 },
        { group: 'Discretización y raíces', key: 'm', label: 'm · n = 2^m subintervalos', min: 2, max: 12, step: 1 },
        { group: 'Discretización y raíces', key: 'tol', label: 'Tolerancia de raíces', hint: 'ej. 1e-10' },
        { group: 'Discretización y raíces', key: 'maxIter', label: 'Iteraciones máx.', min: 1, max: 10000, step: 1 },
    ],
    onChange: (p) => {
        if (p.perfil === 'cubico' && p.T == null) p.T = 9.17
        if (p.perfil !== 'cubico' && p.a == null) p.a = 1.2
    },
}