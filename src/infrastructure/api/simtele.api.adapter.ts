import type { SimteleApiPort } from '@/application/ports/simtele-api.port'
import { http } from '@/infrastructure/api/http.client'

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