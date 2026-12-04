<script setup lang="ts">
import '@/presentation/styles/module-theme.css'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import LineChart from '@/presentation/components/LineChart.vue'
import ParamForm from '@/presentation/components/ParamForm.vue'
import { useModuleSimulation } from '@/presentation/composables/useModuleSimulation'
import type { ModuleConfig } from '@/presentation/modules/module-config'
import type { ModuleId, ScenarioType } from '@/domain/models/api.types'

const props = defineProps<{ moduleId: ModuleId; config: ModuleConfig }>()
const router = useRouter()

const SCENARIOS: { type: ScenarioType; label: string }[] = [
    { type: 'NORMAL', label: 'Normal' },
    { type: 'ESTRES', label: 'Estrés' },
    { type: 'MAL_CONDICIONADO', label: 'Mal Condicionado' },
]

const {
    tab, info, scenario, params, equipo, result, rerunReport, methodShown,
    history, search, loading, error, message,
    chooseScenario, execute, refreshHistory, openSim, relaunch, removeSim,
} = useModuleSimulation(props.moduleId, props.config.onChange)

const charts = computed(() => (result.value ? props.config.charts(result.value) : []))
const method = computed(() => result.value?.methods[methodShown.value] ?? null)
const sci = (v: number | null | undefined) =>
    v === null || v === undefined || !Number.isFinite(v) ? '—'
        : v === 0 ? '0'
            : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e5 ? v.toExponential(3) : v.toFixed(6)
const fmtDate = (iso: string) => new Date(iso).toLocaleString()
const connection = computed(() => (info.value ? 'Backend conectado' : loading.value ? 'Conectando…' : 'Sin conexión'))
</script>

<template>
    <div class="module-page">
        <!-- ── Header ── -->
        <header class="module-header">
            <div class="header-inner">
                <div class="header-nav">
                    <button class="back-link" @click="router.push('/')">
                        <svg viewBox="0 0 20 20" fill="currentColor" class="back-icon" aria-hidden="true">
                            <path fill-rule="evenodd"
                                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                                clip-rule="evenodd" />
                        </svg>
                        <span>Panel Principal</span>
                    </button>
                    <div class="academic-badge">UMSA · INF-373</div>
                </div>

                <div class="header-title-row">
                    <div class="header-titles">
                        <div class="code-badge">{{ config.code }}</div>
                        <h1 class="page-title">{{ config.title }}</h1>
                        <p class="page-subtitle">{{ config.subtitle }}</p>
                    </div>
                    <div class="header-meta">
                        <span class="status-indicator" :class="{ 'is-off': !info }">{{ connection }}</span>
                    </div>
                </div>

                <nav class="main-tabs" aria-label="Secciones del módulo">
                    <button class="tab-btn" :class="{ 'is-active': tab === 'sim' }" @click="tab = 'sim'">
                        Simulador Numérico
                    </button>
                    <button class="tab-btn" :class="{ 'is-active': tab === 'hist' }"
                        @click="tab = 'hist'; refreshHistory()">
                        Historial de Persistencia ({{ history.length }})
                    </button>
                </nav>
            </div>
        </header>

        <main class="module-main">
            <div v-if="error" class="alert-banner alert-error" role="alert"><span class="alert-text">{{ error }}</span>
            </div>
            <div v-if="message" class="alert-banner alert-success" role="status"><span class="alert-text">{{ message
                    }}</span></div>

            <!-- ══════════ TAB: SIMULADOR ══════════ -->
            <template v-if="tab === 'sim'">
                <section class="control-bar" aria-label="Selector de Escenario">
                    <div class="scenario-group">
                        <span class="control-label">Escenario Sintético:</span>
                        <div class="scenario-buttons">
                            <button v-for="s in SCENARIOS" :key="s.type" class="scenario-pill"
                                :class="{ 'is-active': scenario === s.type }" @click="chooseScenario(s.type)">
                                {{ s.label }}
                            </button>
                        </div>
                    </div>
                    <div class="equation-tag">
                        <span class="eq-label">Modelo:</span>
                        <code class="eq-code">{{ config.equation }}</code>
                    </div>
                </section>

                <section class="card form-card">
                    <div class="card-header">
                        <h2 class="card-title">Parámetros del Sistema</h2>
                        <span class="card-caption">Valores por defecto cargados desde el backend para el escenario
                            elegido</span>
                    </div>
                    <div class="card-body">
                        <ParamForm :fields="config.fields" :params="params" />

                        <div class="param-group">
                            <h3 class="param-group-title">Registro</h3>
                            <div class="fields-grid">
                                <div class="field-item">
                                    <label for="f-equipo" class="field-label">Equipo / Investigador</label>
                                    <input id="f-equipo" v-model="equipo" type="text" class="field-input"
                                        placeholder="Opcional (ej. Grupo 1)" />
                                </div>
                            </div>
                        </div>

                        <div class="form-actions">
                            <button class="primary-btn" :disabled="loading" @click="execute(true)">
                                {{ loading ? 'Procesando...' : 'Ejecutar y Guardar' }}
                            </button>
                            <button class="secondary-btn" :disabled="loading" @click="execute(false)">Calcular sin
                                Guardar</button>
                        </div>
                    </div>
                </section>

                <template v-if="result">
                    <!-- indicadores propios de cada módulo -->
                    <slot name="extra" :result="result" />

                    <section class="charts-layout" aria-label="Visualización Gráfica">
                        <div v-for="c in charts" :key="c.title" class="chart-wrapper">
                            <LineChart :title="c.title" :series="c.series" :x-label="c.xLabel" :y-label="c.yLabel"
                                :log-x="c.logX" :log-y="c.logY" />
                        </div>
                    </section>

                    <section class="card table-card" aria-label="Resultados por método">
                        <div class="card-header">
                            <h2 class="card-title">Matriz de Resultados y Estimación de Error</h2>
                            <span class="card-caption">
                                {{ result.id ? `Simulación #${result.id}` : 'Sin guardar' }} · clic en un método para
                                ver sus iteraciones
                            </span>
                        </div>
                        <div class="table-container">
                            <table class="data-table">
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
                                    <tr v-for="(m, i) in result.methods" :key="m.metodo" class="is-clickable"
                                        :class="{ 'is-selected': i === methodShown }" @click="methodShown = i">
                                        <td class="font-medium">{{ m.metodo }}</td>
                                        <td><span class="scenario-tag">{{ m.familia }}</span></td>
                                        <td><span class="status-badge-inline" :class="{ 'is-bad': !m.convergio }">{{
                                                m.convergio ? 'Sí' : 'No' }}</span></td>
                                        <td class="tabular-num">{{ m.iteraciones.length }}</td>
                                        <td class="tabular-num">{{ sci(m.resumen.metricaError.errAbs ??
                                            m.resumen.metricaError.errMax ?? m.resumen.metricaError.errMaxX) }}</td>
                                        <td class="tabular-num">{{ sci(m.resumen.metricaError.errRel) }}</td>
                                        <td class="tabular-num">{{ sci(m.resumen.metricaError.residual) }}</td>
                                        <td class="tabular-num text-muted">{{ m.tiempoMs.toFixed(2) }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section v-if="method" class="card table-card" aria-label="Iteraciones">
                        <div class="card-header">
                            <h2 class="card-title">Iteraciones · {{ method.metodo }}</h2>
                            <span class="card-caption">{{ method.resumen.interpretacion }}</span>
                        </div>
                        <div class="table-container scrollable-table">
                            <table class="data-table">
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
                                        <td class="tabular-num">{{ it.numero }}</td>
                                        <td class="tabular-num text-muted">{{ JSON.stringify(it.aproximacion).slice(0,
                                            90) }}</td>
                                        <td class="tabular-num">{{ sci(it.residual) }}</td>
                                        <td class="tabular-num">{{ sci(it.errorAbs) }}</td>
                                        <td class="tabular-num">{{ sci(it.errorRel) }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div class="card-body" v-if="method.iteraciones.length > 60">
                            <p class="table-footnote">Mostrando 60 de {{ method.iteraciones.length }} filas.</p>
                        </div>
                    </section>

                    <section class="conclusions-grid" aria-label="Conclusiones Técnicas">
                        <div class="conclusion-card conclusion-numeric">
                            <div class="conclusion-badge">Análisis Numérico</div>
                            <h3 class="conclusion-title">Conclusión Numérica</h3>
                            <p class="conclusion-text">{{ result.conclusionNumerica }}</p>
                        </div>
                        <div class="conclusion-card conclusion-phenomenon">
                            <div class="conclusion-badge">Fenomenología del Problema</div>
                            <h3 class="conclusion-title">Conclusión del Problema</h3>
                            <p class="conclusion-text">{{ result.conclusionProblema }}</p>
                        </div>
                    </section>

                    <section v-if="rerunReport" class="card table-card" aria-label="Reproducibilidad">
                        <div class="card-header">
                            <h2 class="card-title">Prueba de Reproducibilidad · Simulación #{{
                                rerunReport.simulacionOriginal }}</h2>
                            <span class="card-caption">Tolerancia relativa {{ rerunReport.tolerancia }}</span>
                        </div>
                        <div class="card-body">
                            <div class="alert-banner" :class="rerunReport.coincide ? 'alert-success' : 'alert-error'">
                                {{ rerunReport.coincide ? 'Lo recalculado coincide con lo guardado en la base de datos'
                                    : 'Hay diferencias entre lo guardado y lo recalculado' }}
                            </div>
                        </div>
                        <div class="table-container scrollable-table">
                            <table class="data-table">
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
                                        <td class="font-medium">{{ c.metodo }}</td>
                                        <td>{{ c.metrica }}</td>
                                        <td class="tabular-num">{{ sci(c.guardado) }}</td>
                                        <td class="tabular-num">{{ sci(c.nuevo) }}</td>
                                        <td class="tabular-num">{{ sci(c.dif) }}</td>
                                        <td :class="c.ok ? 'text-success' : 'text-danger'">{{ c.ok ? '✓' : '✗' }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>
                </template>
            </template>

            <!-- ══════════ TAB: HISTORIAL ══════════ -->
            <section v-else class="card history-card" aria-label="Historial de Simulaciones">
                <div class="card-header">
                    <div>
                        <h2 class="card-title">Simulaciones Persistidas — {{ config.code.replace('MÓDULO', 'Módulo') }}
                        </h2>
                        <span class="card-caption">Auditoría y reproducibilidad de corridas experimentales en
                            PostgreSQL</span>
                    </div>
                    <div class="history-search">
                        <input v-model="search" type="text" class="field-input search-input"
                            placeholder="Buscar por equipo o conclusión" @keyup.enter="refreshHistory" />
                        <button class="secondary-btn" @click="refreshHistory">Buscar</button>
                    </div>
                </div>

                <div class="card-body">
                    <div v-if="history.length === 0" class="empty-state">
                        <div class="empty-icon-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                                class="empty-svg" aria-hidden="true">
                                <path
                                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                            </svg>
                        </div>
                        <p class="empty-title">No hay simulaciones guardadas</p>
                        <p class="empty-text">Ejecute una simulación en la pestaña "Simulador Numérico" y guárdela para
                            consultarla
                            aquí.</p>
                    </div>

                    <div v-else class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Equipo</th>
                                    <th>Escenario</th>
                                    <th>Estado</th>
                                    <th>Fecha</th>
                                    <th class="text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="h in history" :key="h.id">
                                    <td class="tabular-num font-mono">#{{ h.id }}</td>
                                    <td class="font-medium">{{ h.equipo || '—' }}</td>
                                    <td><span class="scenario-tag">{{ h.scenario }}</span></td>
                                    <td><span class="status-badge-inline">{{ h.estado }}</span></td>
                                    <td class="text-muted">{{ fmtDate(h.fecha) }}</td>
                                    <td class="text-right">
                                        <div class="action-buttons">
                                            <button class="action-btn action-open" @click="openSim(h.id)">Abrir</button>
                                            <button class="action-btn action-relaunch"
                                                @click="relaunch(h.id)">Relanzar</button>
                                            <button class="action-btn action-delete"
                                                @click="removeSim(h.id)">Eliminar</button>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </main>
    </div>
</template>