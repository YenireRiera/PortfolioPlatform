import { describe, expect, it } from 'vitest'
import { contactErrorsFromApi, EMPTY_CONTACT, validateContact } from './validation'

const valid = {
  ...EMPTY_CONTACT,
  name: 'Ana',
  email: 'ana@correo.co',
  subject: 'Hola',
  message: 'Texto',
}

describe('validateContact', () => {
  it('acepta un formulario válido (teléfono, empresa y servicio son opcionales)', () => {
    expect(validateContact(valid)).toEqual({})
  })

  it('exige nombre, correo, asunto y mensaje', () => {
    expect(Object.keys(validateContact(EMPTY_CONTACT))).toEqual([
      'name',
      'email',
      'subject',
      'message',
    ])
  })

  it('trata los espacios como vacío', () => {
    expect(validateContact({ ...valid, name: '   ' }).name).toBeDefined()
  })

  it.each(['sin-arroba', 'a@b', 'a b@c.co', '@c.co'])('rechaza el correo "%s"', (email) => {
    expect(validateContact({ ...valid, email }).email).toBeDefined()
  })

  it.each(['ana@correo.co', 'a.b+c@dominio.com.co'])('acepta el correo "%s"', (email) => {
    expect(validateContact({ ...valid, email }).email).toBeUndefined()
  })
})

describe('contactErrorsFromApi', () => {
  it('toma el primer mensaje de cada campo', () => {
    expect(contactErrorsFromApi({ email: ['Uno', 'Dos'], name: ['Falta'] })).toEqual({
      email: 'Uno',
      name: 'Falta',
    })
  })

  it('ignora campos desconocidos y formatos inesperados', () => {
    expect(contactErrorsFromApi({ detail: 'x', email: 'texto', phone: [] })).toEqual({})
    expect(contactErrorsFromApi(null)).toEqual({})
    expect(contactErrorsFromApi('error')).toEqual({})
  })
})
