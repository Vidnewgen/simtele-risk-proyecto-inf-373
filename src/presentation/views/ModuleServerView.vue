<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LineChart from '@/presentation/components/LineChart.vue'
import { simteleApi } from '@/infrastructure/api/simtele.api.adapter'
import { makeSimulationUseCases } from '@/application/use-cases/simulation.use-cases'
import { buildCharts } from '@/presentation/utils/chart-builders'
import type { ModuleId, ModuleInfo, RerunResult, ScenarioType, SimulationResult, SimulationSummary } from '@/domain/models/api.types'

const props = defineProps<{ moduleId: ModuleId }>()
const router = useRouter()
const uc = makeSimulationUseCases(simteleApi)

const SCENARIOS: { type: ScenarioType; label: string }[] = [
    { type: 'NORMAL', label: 'Normal' },
    { type: 'ESTRES', label: 'Estrés' },
    { type: 'MAL_CONDICIONADO', label: 'Mal condicionado' },
]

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

const charts = computed(() => (result.value ? buildCharts(result.value) : []))
const method = computed(() => result.value?.methods[methodShown.value] ?? null)
const sci = (v: number | null | undefined) =>
    v === null || v === undefined || !Number.isFinite(v) ? '—' : v === 0 ? '0' : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e5 ? v.toExponential(3) : v.toFixed(6)
const fmtDate = (iso: string) => new Date(iso).toLocaleString()

async function run<T>(fn: () => Promise<T>): Promise<T | undefined> {
    loading.value = true
    error.value = ''
    message.value = ''
    try { return await fn() }
    catch (e) { error.value = (e as Error).message }
    finally { loading.value = false }
}

async function init() {
    result.value = null
    rerunReport.value = null
    tab.value = 'sim'
    await run(async () => {
        const mods = await uc.loadModules()
        info.value = mods.find((m) => m.id === props.moduleId) ?? null
        chooseScenario('NORMAL')
        await refreshHistory()
    })
}

function chooseScenario(s: ScenarioType) {
    scenario.value = s
    params.value = { ...(info.value?.defaults[s] ?? {}) }
    result.value = null
    rerunReport.value = null
}

async function execute(guardar: boolean) {
    rerunReport.value = null
    const r = await run(() => uc.run(props.moduleId, { scenario: scenario.value, params: params.value, equipo: equipo.value || undefined, guardar }))
    if (!r) return
    result.value = r
    methodShown.value = 0
    message.value = guardar ? `Simulación #${r.id} guardada en PostgreSQL` : 'Calculado sin guardar'
    if (guardar) await refreshHistory()
}

async function refreshHistory() {
    history.value = await uc.history({ moduleId: props.moduleId, q: search.value })
}

async function openSim(id: number) {
    const r = await run(() => uc.open(id))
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
    const rep = await run(() => uc.rerun(id, { tolerancia: 1e-9 }))
    if (rep) rerunReport.value = rep
}

async function removeSim(id: number) {
    if (!window.confirm(`¿Eliminar la simulación #${id}?`)) return
    await run(async () => { await uc.remove(id); await refreshHistory() })
}

watch(() => props.moduleId, init, { immediate: true })
</script>

<template>
    <main class="wrap">
        <header class="top">
            <button class="btn ghost" @click="router.push('/')">← Panel general</button>
            <h1>Módulo {{ moduleId }} · {{ info?.nombre }}</h1>
        </header>

        <nav class="tabs">
            <button :class="{ on: tab === 'sim' }" @click="tab = 'sim'">Simulación</button>
            <button :class="{ on: tab === 'hist' }" @click="tab = 'hist'; refreshHistory()">Historial</button>
        </nav>

        <p v-if="error" class="msg err">{{ error }}</p>
        <p v-if="message" class="msg ok">{{ message }}</p>

        <!-- ============ SIMULACIÓN ============ -->
        <section v-if="tab === 'sim'">
            <div class="card">
                <h2>Escenario</h2>
                <div class="row">
                    <button v-for="s in SCENARIOS" :key="s.type" class="btn" :class="{ on: scenario === s.type }"
                        @click="chooseScenario(s.type)">{{ s.label }}</button>
                </div>

                <h2>Parámetros</h2>
                <div class="grid">
                    <label v-for="(_, key) in params" :key="key">
                        <span>{{ key }}</span>
                        <input v-if="typeof params[key] === 'number'" v-model.number="params[key]" type="number"
                            step="any" />
                        <input v-else v-model="params[key]" type="text" />
                    </label>
                    <label><span>equipo</span><input v-model="equipo" type="text" placeholder="Opcional" /></label>
                </div>

                <div class="row">
                    <button class="btn primary" :disabled="loading" @click="execute(true)">Ejecutar y guardar</button>
                    <button class="btn" :disabled="loading" @click="execute(false)">Calcular sin guardar</button>
                </div>
            </div>

            <template v-if="result">
                <div class="card">
                    <h2>Resultados por método {{ result.id ? `· simulación #${result.id}` : '' }}</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Método</th>
                                <th>Familia</th>
                                <th>Convergió</th>
                                <th>Filas</th>
                                <th>Error abs.</th>
                                <th>Error rel.</th>
                                <th>Residual</th>
                                <th>ms</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(m, i) in result.methods" :key="m.metodo" :class="{ sel: i === methodShown }"
                                @click="methodShown = i">
                                <td>{{ m.metodo }}</td>
                                <td>{{ m.familia }}</td>
                                <td>{{ m.convergio ? 'Sí' : 'No' }}</td>
                                <td>{{ m.iteraciones.length }}</td>
                                <td>{{ sci(m.resumen.metricaError.errAbs ?? m.resumen.metricaError.errMax ??
                                    m.resumen.metricaError.errMaxX) }}</td>
                                <td>{{ sci(m.resumen.metricaError.errRel) }}</td>
                                <td>{{ sci(m.resumen.metricaError.residual) }}</td>
                                <td>{{ m.tiempoMs.toFixed(2) }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <p class="hint">Haz clic en un método para ver su tabla de iteraciones.</p>
                </div>

                <div class="charts">
                    <LineChart v-for="c in charts" :key="c.title" :title="c.title" :series="c.series"
                        :x-label="c.xLabel" :y-label="c.yLabel" :log-x="c.logX" :log-y="c.logY" />
                </div>

                <div v-if="method" class="card">
                    <h2>Iteraciones · {{ method.metodo }}</h2>
                    <p class="hint">{{ method.resumen.interpretacion }}</p>
                    <div class="scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Aproximación</th>
                                    <th>Residual</th>
                                    <th>Error abs.</th>
                                    <th>Error rel.</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="it in method.iteraciones.slice(0, 60)" :key="it.numero">
                                    <td>{{ it.numero }}</td>
                                    <td class="mono">{{ JSON.stringify(it.aproximacion).slice(0, 90) }}</td>
                                    <td>{{ sci(it.residual) }}</td>
                                    <td>{{ sci(it.errorAbs) }}</td>
                                    <td>{{ sci(it.errorRel) }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p v-if="method.iteraciones.length > 60" class="hint">Mostrando 60 de {{ method.iteraciones.length
                        }} filas.</p>
                </div>

                <div class="two">
                    <div class="card">
                        <h2>Conclusión numérica</h2>
                        <p>{{ result.conclusionNumerica }}</p>
                    </div>
                    <div class="card">
                        <h2>Conclusión del problema</h2>
                        <p>{{ result.conclusionProblema }}</p>
                    </div>
                </div>

                <div v-if="rerunReport" class="card">
                    <h2>Prueba de reproducibilidad (simulación #{{ rerunReport.simulacionOriginal }})</h2>
                    <p :class="rerunReport.coincide ? 'ok' : 'err'">
                        {{ rerunReport.coincide ? 'Coincide' : 'Hay diferencias' }} dentro de la tolerancia {{
                        rerunReport.tolerancia }}
                    </p>
                    <div class="scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>Método</th>
                                    <th>Métrica</th>
                                    <th>Guardado</th>
                                    <th>Recalculado</th>
                                    <th>Dif.</th>
                                    <th>OK</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(c, i) in rerunReport.comparaciones" :key="i">
                                    <td>{{ c.metodo }}</td>
                                    <td>{{ c.metrica }}</td>
                                    <td>{{ sci(c.guardado) }}</td>
                                    <td>{{ sci(c.nuevo) }}</td>
                                    <td>{{ sci(c.dif) }}</td>
                                    <td>{{ c.ok ? '✓' : '✗' }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </template>
        </section>

        <!-- ============ HISTORIAL ============ -->
        <section v-else class="card">
            <h2>Simulaciones guardadas</h2>
            <div class="row">
                <input v-model="search" type="text" placeholder="Buscar por equipo o conclusión"
                    @keyup.enter="refreshHistory" />
                <button class="btn" @click="refreshHistory">Buscar</button>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Escenario</th>
                        <th>Equipo</th>
                        <th>Fecha</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="h in history" :key="h.id">
                        <td>#{{ h.id }}</td>
                        <td>{{ h.scenario }}</td>
                        <td>{{ h.equipo ?? '—' }}</td>
                        <td>{{ fmtDate(h.fecha) }}</td>
                        <td class="row">
                            <button class="btn" @click="openSim(h.id)">Abrir</button>
                            <button class="btn" @click="relaunch(h.id)">Relanzar</button>
                            <button class="btn danger" @click="removeSim(h.id)">Eliminar</button>
                        </td>
                    </tr>
                    <tr v-if="!history.length">
                        <td colspan="5">No hay simulaciones guardadas.</td>
                    </tr>
                </tbody>
            </table>
        </section>
    </main>
</template>

<style scoped>
.wrap {
    max-width: 1100px;
    margin: 0 auto;
    padding: 24px 16px;
    font-family: system-ui, sans-serif;
    color: #0f172a;
}

.top {
    display: flex;
    align-items: center;
    gap: 16px;
}

.top h1 {
    font-size: 1.4rem;
    margin: 0;
}

.tabs {
    display: flex;
    gap: 8px;
    margin: 16px 0;
}

.tabs button {
    padding: 8px 16px;
    border: 1px solid #cbd5e1;
    background: #fff;
    border-radius: 8px;
    cursor: pointer;
}

.tabs button.on,
.btn.on {
    background: #2563eb;
    color: #fff;
    border-color: #2563eb;
}

.card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 16px;
}

.card h2 {
    font-size: 1rem;
    margin: 0 0 12px;
}

.row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    margin: 8px 0;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 10px;
    margin-bottom: 12px;
}

.grid label {
    display: flex;
    flex-direction: column;
    font-size: .8rem;
    gap: 4px;
}

input {
    padding: 6px 8px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
}

.btn {
    padding: 8px 14px;
    border: 1px solid #cbd5e1;
    background: #fff;
    border-radius: 8px;
    cursor: pointer;
}

.btn.primary {
    background: #16a34a;
    color: #fff;
    border-color: #16a34a;
}

.btn.danger {
    color: #dc2626;
    border-color: #dc2626;
}

.btn.ghost {
    border: none;
    background: none;
    color: #2563eb;
}

.btn:disabled {
    opacity: .5;
    cursor: wait;
}

table {
    width: 100%;
    border-collapse: collapse;
    font-size: .85rem;
}

th,
td {
    padding: 6px 8px;
    border-bottom: 1px solid #e2e8f0;
    text-align: left;
}

tbody tr {
    cursor: default;
}

tr.sel {
    background: #eff6ff;
}

.mono {
    font-family: ui-monospace, monospace;
    font-size: .75rem;
}

.scroll {
    overflow-x: auto;
    max-height: 360px;
    overflow-y: auto;
}

.charts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
    gap: 16px;
    margin-bottom: 16px;
}

.two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.hint {
    color: #64748b;
    font-size: .8rem;
}

.msg {
    padding: 8px 12px;
    border-radius: 8px;
}

.msg.err,
.err {
    color: #b91c1c;
}

.msg.err {
    background: #fef2f2;
}

.msg.ok,
.ok {
    color: #166534;
}

.msg.ok {
    background: #f0fdf4;
}

@media (max-width: 760px) {
    .two {
        grid-template-columns: 1fr;
    }
}
</style>