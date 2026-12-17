import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Projects from './Projects'
import { json, lastRequestUrl, mockApi, page, project, renderAt } from '@/test/utils'

describe('Página Proyectos', () => {
  it('lista los proyectos y muestra el total', async () => {
    mockApi(() => json(page([project(1), project(2)])))
    renderAt(<Projects />, '/proyectos')
    expect(await screen.findByText('Proyecto 1')).toBeInTheDocument()
    expect(screen.getByText('2 proyectos')).toBeInTheDocument()
  })

  it('busca al dejar de escribir y conserva el filtro de estado en la URL', async () => {
    const fetchMock = mockApi((url) =>
      json(page(url.searchParams.get('search') === 'zzz' ? [] : [project(1)])),
    )
    renderAt(<Projects />, '/proyectos')
    await screen.findByText('Proyecto 1')

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Completados' }))
    await user.type(screen.getByLabelText('Buscar proyectos'), 'zzz')

    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('q=zzz'))
    expect(screen.getByTestId('location')).toHaveTextContent('estado=completed')
    await screen.findByText(/No encontramos proyectos con esos filtros/)

    const url = lastRequestUrl(fetchMock)
    expect(url.searchParams.get('search')).toBe('zzz')
    expect(url.searchParams.get('status')).toBe('completed')
    expect(url.searchParams.get('page_size')).toBe('9')
  })

  it('"Limpiar filtros" deja la URL limpia y no vuelve a escribir el texto anterior', async () => {
    mockApi((url) => json(page(url.searchParams.get('search') ? [] : [project(1)])))
    renderAt(<Projects />, '/proyectos?q=zzz&estado=in_progress')
    await screen.findByText(/No encontramos proyectos/)

    await userEvent.setup().click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await screen.findByText('Proyecto 1')
    await new Promise((resolve) => setTimeout(resolve, 600))

    expect(screen.getByTestId('location')).toHaveTextContent(/^\/proyectos$/)
    expect(screen.getByLabelText('Buscar proyectos')).toHaveValue('')
  })

  it('pagina: pide la página siguiente y desactiva Siguiente en la última', async () => {
    const fetchMock = mockApi((url) =>
      json(page([project(Number(url.searchParams.get('page') ?? 1))], 12)),
    )
    renderAt(<Projects />, '/proyectos')
    await screen.findByText('Página 1 de 2')
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Siguiente' }))
    await screen.findByText('Página 2 de 2')
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
    expect(lastRequestUrl(fetchMock).searchParams.get('page')).toBe('2')
  })

  it('al cambiar de filtro vuelve a la primera página', async () => {
    mockApi(() => json(page([project(1)], 12)))
    renderAt(<Projects />, '/proyectos?page=2')
    await screen.findByText('Página 2 de 2')

    await userEvent.setup().click(screen.getByRole('button', { name: 'En progreso' }))

    await screen.findByText('Página 1 de 2')
    expect(screen.getByTestId('location')).toHaveTextContent('estado=in_progress')
    expect(screen.getByTestId('location')).not.toHaveTextContent('page=')
  })

  it('una página inexistente (404) ofrece volver a la primera', async () => {
    mockApi((url) =>
      url.searchParams.get('page')
        ? json({ detail: 'Página inválida.' }, 404)
        : json(page([project(1)])),
    )
    renderAt(<Projects />, '/proyectos?page=99')
    await screen.findByText('Esa página no existe.')

    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    await screen.findByText('Proyecto 1')
  })

  it('ignora valores inválidos en la URL', async () => {
    const fetchMock = mockApi(() => json(page([project(1)])))
    renderAt(<Projects />, '/proyectos?estado=inventado&page=abc')
    await screen.findByText('Proyecto 1')
    const url = lastRequestUrl(fetchMock)
    expect(url.searchParams.has('status')).toBe(false)
    expect(url.searchParams.has('page')).toBe(false)
  })

  it('muestra un error con reintento cuando el servidor falla', async () => {
    mockApi(() => json({}, 500))
    renderAt(<Projects />, '/proyectos')
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar')
  })
})
