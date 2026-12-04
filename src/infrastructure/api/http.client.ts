export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
    let res: Response
    try {
        res = await fetch(`/api${path}`, {
            ...init,
            headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
        })
    } catch {
        throw new Error('No se pudo conectar con el backend. Verifica que esté corriendo en http://localhost:3001')
    }
    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        const backendDown = res.status >= 502 && !err.message
        throw new Error(
            Array.isArray(err.message)
                ? err.message.join(' · ')
                : err.message ?? (backendDown ? 'Backend no disponible (¿está encendido en el puerto 3001?)' : `Error HTTP ${res.status}`),
        )
    }
    return res.status === 204 ? (undefined as T) : res.json()
}