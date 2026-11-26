import type { ModuleId, ModuleInfo, RerunResult, ScenarioType, SimulationResult, SimulationSummary } from '@/domain/models/api.types'

export interface SimteleApiPort {
    listModules(): Promise<ModuleInfo[]>
    run(moduleId: ModuleId, body: { scenario: ScenarioType; params?: Record<string, any>; equipo?: string; guardar?: boolean }): Promise<SimulationResult>
    listSimulations(f?: { moduleId?: number; scenario?: string; q?: string }): Promise<SimulationSummary[]>
    getSimulation(id: number): Promise<SimulationResult>
    rerun(id: number, body?: { tolerancia?: number; guardarNueva?: boolean }): Promise<RerunResult>
    deleteSimulation(id: number): Promise<void>
}