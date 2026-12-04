export type ScenarioType = 'NORMAL' | 'ESTRES' | 'MAL_CONDICIONADO'
export type ModuleId = 1 | 2 | 3 | 4

export interface IterationRow {
    numero: number
    aproximacion: Record<string, any>
    residual: number | null
    errorAbs: number | null
    errorRel: number | null
}
export interface MethodRun {
    metodo: string
    familia: string
    tolerancia: number | null
    paso: number | null
    maxIter: number | null
    convergio: boolean
    tiempoMs: number
    iteraciones: IterationRow[]
    resumen: {
        referencia: number | null
        valor: any
        metricaError: Record<string, number | null>
        interpretacion: string
    }
}
export interface SimulationResult {
    id: number | null
    moduleId: ModuleId
    scenario: ScenarioType
    params: Record<string, any>
    fecha?: string
    equipo?: string | null
    conclusionNumerica: string
    conclusionProblema: string
    methods: MethodRun[]
    fuenteDatos?: string
    estado?: string
}
export interface SimulationSummary {
    id: number
    moduleId: ModuleId
    moduleName: string
    scenario: ScenarioType
    fecha: string
    equipo: string | null
    estado: string
}
export interface ModuleInfo {
    id: ModuleId
    nombre: string
    defaults: Record<ScenarioType, Record<string, any>>
}
export interface RerunResult {
    simulacionOriginal: number
    tolerancia: number
    coincide: boolean
    nuevaSimulacionId: number | null
    comparaciones: { metodo: string; metrica: string; guardado: number; nuevo: number; dif: number; ok: boolean }[]
}