import type { MethodRun, SimulationResult } from '@/domain/models/api.types'
import type { ChartSeries } from '@/presentation/components/chart.types'

export interface ChartSpec {
    title: string
    series: ChartSeries[]
    xLabel: string
    yLabel: string
    logX?: boolean
    logY?: boolean
}

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#64748b']

const find = (r: SimulationResult, prefix: string): MethodRun | undefined =>
    r.methods.find((m) => m.metodo.startsWith(prefix))

function thin<T>(a: T[], max = 400): T[] {
    const step = Math.ceil(a.length / max)
    return step <= 1 ? a : a.filter((_, i) => i % step === 0 || i === a.length - 1)
}

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export function module1(r: SimulationResult): ChartSpec[] {
    const rk4 = find(r, 'RK4')
    const out: ChartSpec[] = []
    if (rk4) {
        const it = thin(rk4.iteraciones)
        out.push({
            title: 'Posición y velocidad (RK4)', xLabel: 't (s)', yLabel: 'x (m), v (m/s)',
            series: [
                { name: 'x(t)', color: COLORS[0], points: it.map((i) => ({ x: i.aproximacion.t, y: i.aproximacion.x })) },
                { name: 'v(t)', color: COLORS[1], dashed: true, points: it.map((i) => ({ x: i.aproximacion.t, y: i.aproximacion.v })) },
            ],
        })
    }
    out.push({
        title: 'Error en la posición: RK2 vs RK4', xLabel: 't (s)', yLabel: '|x − x_ref| (m)',
        series: ['RK2', 'RK4'].flatMap((p, k) => {
            const m = find(r, p)
            return m ? [{ name: m.metodo, color: COLORS[k], points: thin(m.iteraciones).map((i) => ({ x: i.aproximacion.t, y: i.errorAbs ?? 0 })) }] : []
        }),
    })
    out.push({
        title: 'Convergencia de la integración de v(t)', xLabel: 'Subintervalos', yLabel: 'Error absoluto (m)', logX: true, logY: true,
        series: r.methods.filter((m) => m.familia === 'INTEGRACION').map((m, k) => ({
            name: m.metodo, color: COLORS[k], points: m.iteraciones.map((i) => ({ x: i.aproximacion.subintervalos, y: i.errorAbs ?? 0 })),
        })),
    })
    return out
}

export function module2(r: SimulationResult): ChartSpec[] {
    const p = r.params
    const raiz = find(r, 'Newton')?.resumen.valor?.raiz
    const tmax = Math.max((num(raiz) ? raiz : 0) * 1.3, 10)
    const curve = Array.from({ length: 101 }, (_, i) => {
        const t = (tmax * i) / 100
        return { x: t, y: p.D0 + p.alpha * t + p.beta * t * t }
    })
    const solution: ChartSeries[] = [
        { name: 'D(t)', color: COLORS[0], points: curve },
        { name: `Umbral = ${p.Dumbral}`, color: COLORS[1], dashed: true, points: [{ x: 0, y: p.Dumbral }, { x: tmax, y: p.Dumbral }] },
    ]
    if (num(raiz)) solution.push({ name: `t* ≈ ${raiz.toFixed(2)}`, color: COLORS[2], dots: true, points: [{ x: raiz, y: p.Dumbral }] })
    return [
        { title: 'Deterioro D(t) y umbral de inspección', xLabel: 't', yLabel: 'D(t)', series: solution },
        {
            title: 'Convergencia de raíces', xLabel: 'Iteración', yLabel: 'Error absoluto', logY: true,
            series: r.methods.filter((m) => m.familia === 'RAICES').map((m, k) => ({
                name: m.metodo, color: COLORS[k], points: m.iteraciones.map((i) => ({ x: i.numero, y: i.errorAbs ?? 0 })),
            })),
        },
        {
            title: 'Residual de los métodos iterativos', xLabel: 'Iteración', yLabel: '‖b − Ax‖', logY: true,
            series: r.methods.filter((m) => m.familia === 'SISTEMAS_LINEALES' && m.iteraciones.length > 1).map((m, k) => ({
                name: m.metodo, color: COLORS[k + 3], points: m.iteraciones.map((i) => ({ x: i.numero, y: i.residual ?? 0 })),
            })),
        },
    ]
}

export function module3(r: SimulationResult): ChartSpec[] {
    const edo = r.methods.filter((m) => m.familia === 'EDO')
    return [
        {
            title: 'Trayectoria de oscilación x(t)', xLabel: 't (s)', yLabel: 'x (m)',
            series: edo.map((m, k) => ({ name: m.metodo, color: COLORS[k], dashed: k > 0, points: thin(m.iteraciones).map((i) => ({ x: i.aproximacion.t, y: i.aproximacion.x })) })),
        },
        {
            title: 'Error respecto a la referencia', xLabel: 't (s)', yLabel: '|x − x_ref| (m)', logY: true,
            series: edo.map((m, k) => ({ name: m.metodo, color: COLORS[k], points: thin(m.iteraciones).map((i) => ({ x: i.aproximacion.t, y: i.errorAbs ?? 0 })) })),
        },
        {
            title: 'Convergencia de ∫x² dt', xLabel: 'Subintervalos', yLabel: 'Error absoluto', logX: true, logY: true,
            series: r.methods.filter((m) => m.familia === 'INTEGRACION').map((m, k) => ({
                name: m.metodo, color: COLORS[k + 2], points: m.iteraciones.map((i) => ({ x: i.aproximacion.subintervalos, y: i.errorAbs ?? 0 })),
            })),
        },
    ]
}

export function module4(r: SimulationResult): ChartSpec[] {
    const interp = r.methods.filter((m) => m.familia === 'INTERPOLACION')
    const base = interp[0]?.resumen.valor
    const solution: ChartSeries[] = []
    if (base) {
        solution.push({ name: 'Referencia', color: '#16a34a', dashed: true, points: base.t.map((t: number, i: number) => ({ x: t, y: base.yRef[i] })) })
        interp.forEach((m, k) => {
            const v = m.resumen.valor
            solution.push({ name: m.metodo, color: COLORS[k], points: v.t.map((t: number, i: number) => ({ x: t, y: v.yHat[i] })) })
        })
        solution.push({ name: 'Nodos conocidos', color: '#0f172a', dots: true, points: base.nodos.t.map((t: number, i: number) => ({ x: t, y: base.nodos.y[i] })) })
    }
    return [
        { title: 'Reconstrucción de la señal', xLabel: 't', yLabel: 'y(t)', series: solution },
        {
            title: 'Error en los puntos ocultos', xLabel: 't', yLabel: 'Error absoluto', logY: true,
            series: interp.map((m, k) => ({ name: m.metodo, color: COLORS[k], dots: true, points: m.iteraciones.map((i) => ({ x: i.aproximacion.t, y: i.errorAbs ?? 0 })) })),
        },
    ]
}

export function buildCharts(r: SimulationResult): ChartSpec[] {
    switch (r.moduleId) {
        case 1: return module1(r)
        case 2: return module2(r)
        case 3: return module3(r)
        case 4: return module4(r)
    }
}
