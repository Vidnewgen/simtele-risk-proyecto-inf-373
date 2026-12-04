import type { ModuleConfig } from './module-config'
import { module2 as charts } from '@/presentation/utils/chart-builders'

export const module2Config: ModuleConfig = {
    code: 'MÓDULO 02',
    title: 'Deterioro Mecánico y Mantenimiento',
    subtitle: 'Raíces de D(t) = umbral y sistemas lineales SPD (Jacobi, Gauss-Seidel, LU, Gradiente Conjugado)',
    equation: 'D(t) = D₀ + αt + βt²  ·  A x = b',
    charts,
    fields: [
        { group: 'Deterioro D(t)', key: 'D0', label: 'D0 · deterioro inicial' },
        { group: 'Deterioro D(t)', key: 'alpha', label: 'α · coef. lineal', min: 0.0001 },
        { group: 'Deterioro D(t)', key: 'beta', label: 'β · coef. cuadrático', min: 0 },
        { group: 'Deterioro D(t)', key: 'Dumbral', label: 'Umbral de inspección', hint: 'Debe ser mayor que D0' },
        { group: 'Deterioro D(t)', key: 'retrasoDias', label: 'Retraso de mantenimiento (u.t.)', min: 0 },
        {
            group: 'Sistema lineal SPD', key: 'matriz', label: 'Matriz del sistema', options: [
                { value: 'dominante', label: 'Diagonal dominante (4,-1)' },
                { value: 'debil', label: 'Débil (2,-1)' },
                { value: 'hilbert', label: 'Hilbert (mal condicionada)' },
            ]
        },
        { group: 'Sistema lineal SPD', key: 'n', label: 'n · tamaño de la matriz', min: 4, max: 12, step: 1 },
        { group: 'Control numérico', key: 'tolRaiz', label: 'Tolerancia de raíces', hint: 'ej. 1e-10' },
        { group: 'Control numérico', key: 'tol', label: 'Tolerancia sistemas lineales', hint: 'ej. 1e-10' },
        { group: 'Control numérico', key: 'maxIter', label: 'Iteraciones máx.', min: 1, max: 10000, step: 1 },
    ],
}