import type { SimteleApiPort } from '@/application/ports/simtele-api.port'

export const makeSimulationUseCases = (api: SimteleApiPort) => ({
    loadModules: () => api.listModules(),
    run: api.run,
    history: api.listSimulations,
    open: api.getSimulation,
    rerun: api.rerun,
    remove: api.deleteSimulation,
})