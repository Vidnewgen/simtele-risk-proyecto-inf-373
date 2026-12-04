const BASE = import.meta.env.VITE_API_URL ?? ''

export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
    let res: Response
    try {
        res = await fetch(`${BASE}/api${path}`, {
            ...init,
            headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
        })
    } catch {
        throw new Error('No se pudo conectar con el backend. Puede estar iniciando, espera un minuto e intenta de nuevo.')
    }
    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        const backendDown = res.status >= 502 && !err.message
        throw new Error(
            Array.isArray(err.message)
                ? err.message.join(' · ')
                : err.message ?? (backendDown ? 'Backend no disponible, intenta de nuevo en un minuto.' : `Error HTTP ${res.status}`),
        )
    }
    return res.status === 204 ? (undefined as T) : res.json()
}