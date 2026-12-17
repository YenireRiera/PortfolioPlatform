import { describe, expect, it } from 'vitest'
import { ApiError, request } from './client'
import { json, mockApi } from '@/test/utils'

describe('request', () => {
  it('devuelve el JSON de una respuesta correcta', async () => {
    mockApi(() => json({ ok: true }))
    await expect(request('/algo/')).resolves.toEqual({ ok: true })
  })

  it('lanza ApiError con el código y el cuerpo cuando la API responde con error', async () => {
    mockApi(() => json({ email: ['Inválido'] }, 400))
    const error = await request('/algo/').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, data: { email: ['Inválido'] } })
  })

  it('lanza ApiError con status 0 si no hay conexión', async () => {
    mockApi(() => {
      throw new TypeError('Failed to fetch')
    })
    await expect(request('/algo/')).rejects.toMatchObject({ name: 'ApiError', status: 0 })
  })

  it('tolera cuerpos vacíos o que no son JSON', async () => {
    mockApi(() => new Response('<html>Error</html>', { status: 502 }))
    await expect(request('/algo/')).rejects.toMatchObject({ status: 502, data: null })
  })

  it('los GET no envían Content-Type (evita el preflight de CORS)', async () => {
    const fetchMock = mockApi(() => json({}))
    await request('/algo/')
    const init = fetchMock.mock.calls[0][1]
    expect(new Headers(init?.headers).has('Content-Type')).toBe(false)
  })

  it('los envíos con cuerpo declaran JSON', async () => {
    const fetchMock = mockApi(() => json({}))
    await request('/algo/', { method: 'POST', body: '{}' })
    const init = fetchMock.mock.calls[0][1]
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json')
  })
})
