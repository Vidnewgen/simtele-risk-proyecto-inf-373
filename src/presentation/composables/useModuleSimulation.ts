import { onMounted, ref, watch } from 'vue'
import { simteleApi } from '@/infrastructure/api/simtele.api.adapter'
import { makeSimulationUseCases } from '@/application/use-cases/simulation.use-cases'
import type {
    ModuleId, ModuleInfo, RerunResult, ScenarioType, SimulationResult, SimulationSummary,
} from '@/domain/models/api.types'

const uc = makeSimulationUseCases(simteleApi)

export function useModuleSimulation(moduleId: ModuleId, onParamsChange?: (p: Record<string, any>) => void) {
    const tab = ref<'sim' | 'hist'>('sim')
    const info = ref<ModuleInfo | null>(null)
    const scenario = ref<ScenarioType>('NORMAL')
    const params = ref<Record<string, any>>({})
    const equipo = ref('')
    const result = ref<SimulationResult | null>(null)
    const rerunReport = ref<RerunResult | null>(null)
    const methodShown = ref(0)
    const history = ref<SimulationSummary[]>([])
    const search = ref('')
    const loading = ref(false)
    const error = ref('')
    const message = ref('')

    async function guarded<T>(fn: () => Promise<T>): Promise<T | undefined> {
        loading.value = true
        error.value = ''
        message.value = ''
        try { return await fn() }
        catch (e) { error.value = (e as Error).message }
        finally { loading.value = false }
    }

    /** Quita campos vacíos para que el backend use sus valores por defecto. */
    const cleanParams = () =>
        Object.fromEntries(Object.entries(params.value).filter(([, v]) => v !== '' && v !== null && v !== undefined))

    function chooseScenario(s: ScenarioType) {
        scenario.value = s
        params.value = { ...(info.value?.defaults[s] ?? {}) }
        result.value = null
        rerunReport.value = null
    }

    async function refreshHistory() {
        history.value = await uc.history({ moduleId, q: search.value })
    }

    async function init() {
        await guarded(async () => {
            const mods = await uc.loadModules()
            info.value = mods.find((m) => m.id === moduleId) ?? null
            chooseScenario('NORMAL')
            await refreshHistory()
        })
    }

    async function execute(guardar: boolean) {
        rerunReport.value = null
        const r = await guarded(() =>
            uc.run(moduleId, { scenario: scenario.value, params: cleanParams(), equipo: equipo.value || undefined, guardar }),
        )
        if (!r) return
        result.value = r
        methodShown.value = 0
        message.value = guardar ? `Simulación #${r.id} guardada en PostgreSQL` : 'Calculado sin guardar'
        if (guardar) await guarded(refreshHistory)
        if (guardar) message.value = `Simulación #${r.id} guardada en PostgreSQL`
    }

    async function openSim(id: number) {
        const r = await guarded(() => uc.open(id))
        if (!r) return
        result.value = r
        scenario.value = r.scenario
        params.value = { ...r.params }
        equipo.value = r.equipo ?? ''
        methodShown.value = 0
        rerunReport.value = null
        tab.value = 'sim'
        message.value = `Simulación #${id} recuperada de la base de datos`
    }

    async function relaunch(id: number) {
        await openSim(id)
        const rep = await guarded(() => uc.rerun(id, { tolerancia: 1e-9 }))
        if (rep) rerunReport.value = rep
    }

    async function removeSim(id: number) {
        if (!window.confirm(`¿Eliminar la simulación #${id}?`)) return
        await guarded(async () => { await uc.remove(id); await refreshHistory() })
    }

    watch(params, (p) => onParamsChange?.(p), { deep: true })
    onMounted(init)

    return {
        tab, info, scenario, params, equipo, result, rerunReport, methodShown,
        history, search, loading, error, message,
        chooseScenario, execute, refreshHistory, openSim, relaunch, removeSim,
    }
}