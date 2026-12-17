import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import Home from './Home'
import { json, mockApi, page, project, renderAt, service, technology } from '@/test/utils'

describe('Inicio', () => {
  it('muestra los servicios y enlaza al contacto con el servicio preseleccionado', async () => {
    mockApi((url) => {
      if (url.pathname.endsWith('/services/')) {
        return json(page([service(1, 'Desarrollo web'), service(2, 'Automatización')]))
      }
      if (url.pathname.endsWith('/technologies/')) return json([technology(1, 'Python')])
      return json(page([project(1)]))
    })
    renderAt(<Home />, '/')

    const links = await screen.findAllByRole('link', { name: /Consultar este servicio/ })
    expect(links).toHaveLength(2)
    expect(links[1]).toHaveAttribute('href', '/contacto?servicio=2')
  })

  it('oculta la sección de servicios cuando no hay ninguno', async () => {
    mockApi((url) => (url.pathname.endsWith('/technologies/') ? json([]) : json(page([]))))
    renderAt(<Home />, '/')
    await screen.findByText('Pronto habrá nuevos proyectos.')
    expect(screen.queryByText('Cómo puedo ayudarte')).not.toBeInTheDocument()
  })

  it('muestra los proyectos destacados', async () => {
    const fetchMock = mockApi((url) => {
      if (url.pathname.endsWith('/services/')) return json(page([]))
      if (url.pathname.endsWith('/technologies/')) return json([])
      return json(page([project(1, { title: 'Destacado uno', featured: true })]))
    })
    renderAt(<Home />, '/')
    expect(await screen.findByText('Destacado uno')).toBeInTheDocument()
    const projectCalls = fetchMock.mock.calls.map(([url]) => new URL(String(url)))
    expect(projectCalls.some((u) => u.searchParams.get('featured') === 'true')).toBe(true)
  })
})
