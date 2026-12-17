import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contact from './Contact'
import { isPost, json, mockApi, page, renderAt, service } from '@/test/utils'

const services = page([service(1, 'Desarrollo web'), service(2, 'Automatización')])

type User = ReturnType<typeof userEvent.setup>

async function fillForm(user: User, overrides: Record<string, string> = {}) {
  const values = {
    Nombre: 'Ana Pérez',
    'Correo electrónico': 'ana@correo.co',
    Asunto: 'Cotización',
    Mensaje: 'Necesito un sistema',
    ...overrides,
  }
  for (const [label, value] of Object.entries(values)) {
    const field = screen.getByLabelText(new RegExp(`^${label}`))
    await user.clear(field)
    if (value) await user.type(field, value)
  }
}

const submit = (user: User) => user.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

describe('Formulario de contacto', () => {
  it('valida en el navegador: muestra errores, enfoca el primero y no llama a la API', async () => {
    const fetchMock = mockApi(() => json(services))
    renderAt(<Contact />, '/contacto')
    await screen.findByRole('option', { name: 'Desarrollo web' })

    const user = userEvent.setup()
    await submit(user)

    expect(screen.getByText('Escribe tu nombre.')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu correo electrónico.')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Nombre/)).toHaveFocus()
    expect(screen.getByLabelText(/^Nombre/)).toHaveAttribute('aria-invalid', 'true')
    expect(fetchMock.mock.calls.some(([, init]) => isPost(init))).toBe(false)

    await user.type(screen.getByLabelText(/^Nombre/), 'A')
    expect(screen.queryByText('Escribe tu nombre.')).not.toBeInTheDocument()
  })

  it('rechaza un correo mal formado', async () => {
    mockApi(() => json(services))
    renderAt(<Contact />, '/contacto')
    const user = userEvent.setup()
    await fillForm(user, { 'Correo electrónico': 'no-es-correo' })
    await submit(user)
    expect(screen.getByText('Ese correo no parece válido.')).toBeInTheDocument()
  })

  it('envía los datos correctos (servicio como número) y muestra la confirmación', async () => {
    const fetchMock = mockApi((_url, init) =>
      isPost(init) ? json({ id: 7 }, 201) : json(services),
    )
    renderAt(<Contact />, '/contacto?servicio=2')

    const select = await screen.findByLabelText(/Servicio de interés/)
    await waitFor(() => expect(select).toHaveValue('2'))
    const user = userEvent.setup()
    await fillForm(user)
    await submit(user)

    expect(await screen.findByText('¡Mensaje enviado!')).toBeInTheDocument()
    const post = fetchMock.mock.calls.find(([, init]) => isPost(init))?.[1]
    expect(JSON.parse(String(post?.body))).toEqual({
      name: 'Ana Pérez',
      email: 'ana@correo.co',
      phone: '',
      company: '',
      service: 2,
      subject: 'Cotización',
      message: 'Necesito un sistema',
    })

    await user.click(screen.getByRole('button', { name: 'Enviar otro mensaje' }))
    expect(screen.getByLabelText(/^Nombre/)).toHaveValue('')
  })

  it('ignora un ?servicio= que no existe', async () => {
    mockApi(() => json(services))
    renderAt(<Contact />, '/contacto?servicio=999')
    expect(await screen.findByLabelText(/Servicio de interés/)).toHaveValue('')
  })

  it('muestra en su campo los errores 400 del servidor', async () => {
    mockApi((_url, init) =>
      isPost(init) ? json({ email: ['Correo rechazado por el servidor.'] }, 400) : json(services),
    )
    renderAt(<Contact />, '/contacto')
    const user = userEvent.setup()
    await fillForm(user)
    await submit(user)
    expect(await screen.findByText('Correo rechazado por el servidor.')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Correo electrónico/)).toHaveFocus()
  })

  it('ante el límite de envíos (429) avisa y conserva lo escrito', async () => {
    mockApi((_url, init) => (isPost(init) ? json({ detail: 'throttled' }, 429) : json(services)))
    renderAt(<Contact />, '/contacto')
    const user = userEvent.setup()
    await fillForm(user)
    await submit(user)
    expect(await screen.findByText(/Has enviado varios mensajes seguidos/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Mensaje/)).toHaveValue('Necesito un sistema')
  })

  it('ante una caída de red muestra un error genérico', async () => {
    mockApi((_url, init) => {
      if (isPost(init)) throw new TypeError('Failed to fetch')
      return json(services)
    })
    renderAt(<Contact />, '/contacto')
    const user = userEvent.setup()
    await fillForm(user)
    await submit(user)
    expect(await screen.findByText(/No pudimos enviar tu mensaje/)).toBeInTheDocument()
  })

  it('funciona aunque falle la lista de servicios (el campo opcional se oculta)', async () => {
    mockApi((_url, init) => (isPost(init) ? json({ id: 1 }, 201) : json({}, 500)))
    renderAt(<Contact />, '/contacto')
    const user = userEvent.setup()
    await fillForm(user)
    expect(screen.queryByLabelText(/Servicio de interés/)).not.toBeInTheDocument()
    await submit(user)
    expect(await screen.findByText('¡Mensaje enviado!')).toBeInTheDocument()
  })
})
