import type { SimteleApiPort } from '@/application/ports/simtele-api.port'

async function http<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init })
    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(Array.isArray(err.message) ? err.message.join(' · ') : (err.message ?? `Error HTTP ${res.status}`))
    }
    return res.status === 204 ? (undefined as T) : res.json()
}

export const simteleApi: SimteleApiPort = {
    listModules: () => http('/modules'),
    run: (id, body) => http(`/modules/${id}/run`, { method: 'POST', body: JSON.stringify(body) }),
    listSimulations: (f = {}) => {
        const q = new URLSearchParams(
            Object.entries(f).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)]),
        )
        return http(`/simulations?${q}`)
    },
    getSimulation: (id) => http(`/simulations/${id}`),
    rerun: (id, body = {}) => http(`/simulations/${id}/rerun`, { method: 'POST', body: JSON.stringify(body) }),
    deleteSimulation: (id) => http(`/simulations/${id}`, { method: 'DELETE' }),
}