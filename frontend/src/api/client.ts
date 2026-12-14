const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api'

/** Error de la API: conserva el código HTTP y el cuerpo de la respuesta. */
export class ApiError extends Error {
  status: number
  data: unknown

  constructor(message: string, status: number, data: unknown = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  // Solo se declara Content-Type cuando se envía cuerpo: así los GET no generan preflight CORS.
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError('No se pudo conectar con el servidor.', 0)
  }

  const data = await parseBody(response)
  if (!response.ok) {
    throw new ApiError(`Error ${response.status} en ${path}`, response.status, data)
  }
  return data as T
}
