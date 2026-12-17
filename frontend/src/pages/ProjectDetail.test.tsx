import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import ProjectDetail from './ProjectDetail'
import { json, mockApi, projectDetail, renderAt } from '@/test/utils'

const open = (slug = 'mi-proyecto') =>
  renderAt(<ProjectDetail />, `/proyectos/${slug}`, '/proyectos/:slug')

describe('Detalle de proyecto', () => {
  it('muestra el caso de estudio y omite las secciones vacías', async () => {
    const fetchMock = mockApi(() =>
      json(projectDetail({ repo_url: 'https://github.com/x/y', lessons_learned: '   ' })),
    )
    open()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Mi Proyecto' }),
    ).toBeInTheDocument()
    expect(String(fetchMock.mock.calls[0][0])).toContain('/projects/mi-proyecto/')
    for (const title of ['El problema', 'El objetivo', 'La solución', 'El resultado']) {
      expect(screen.getByText(title)).toBeInTheDocument()
    }
    expect(screen.queryByText('Impacto')).not.toBeInTheDocument()
    expect(screen.queryByText('Lecciones aprendidas')).not.toBeInTheDocument()
    expect(document.title).toBe('Mi Proyecto | Sicot Technology')
  })

  it('los enlaces externos se abren de forma segura', async () => {
    mockApi(() =>
      json(projectDetail({ repo_url: 'https://github.com/x/y', demo_url: 'https://demo.example' })),
    )
    open()
    for (const name of [/Ver demo/, /Ver código/]) {
      const link = await screen.findByRole('link', { name })
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('los enlaces externos solo aparecen si el proyecto los tiene', async () => {
    mockApi(() => json(projectDetail({ repo_url: 'https://github.com/x/y', demo_url: '' })))
    open()
    expect(await screen.findByRole('link', { name: /Ver código/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Ver demo/ })).not.toBeInTheDocument()
  })

  it('un slug inexistente muestra "Proyecto no encontrado" sin reintentar', async () => {
    const fetchMock = mockApi(() => json({ detail: 'No encontrado.' }, 404))
    open('nada')
    expect(
      await screen.findByRole('heading', { name: 'Proyecto no encontrado' }),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('un error de servidor ofrece reintentar (tras un reintento automático)', async () => {
    mockApi(() => json({}, 500))
    open('x')
    expect(
      await screen.findByRole('button', { name: 'Reintentar' }, { timeout: 3000 }),
    ).toBeInTheDocument()
  })
})
