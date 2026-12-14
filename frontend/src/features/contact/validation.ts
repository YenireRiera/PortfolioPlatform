export interface ContactValues {
  name: string
  email: string
  phone: string
  company: string
  service: string
  subject: string
  message: string
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>

export const EMPTY_CONTACT: ContactValues = {
  name: '',
  email: '',
  phone: '',
  company: '',
  service: '',
  subject: '',
  message: '',
}

// Orden en que aparecen los campos: sirve para enfocar el primero con error.
export const CONTACT_FIELD_ORDER: (keyof ContactValues)[] = [
  'name',
  'email',
  'phone',
  'company',
  'service',
  'subject',
  'message',
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {}
  if (!values.name.trim()) errors.name = 'Escribe tu nombre.'
  if (!values.email.trim()) errors.email = 'Escribe tu correo electrónico.'
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Ese correo no parece válido.'
  if (!values.subject.trim()) errors.subject = 'Escribe un asunto.'
  if (!values.message.trim()) errors.message = 'Cuéntame en qué te puedo ayudar.'
  return errors
}

/** Convierte la respuesta 400 de DRF ({ campo: ["mensaje"] }) en un error por campo. */
export function contactErrorsFromApi(data: unknown): ContactErrors {
  const errors: ContactErrors = {}
  if (typeof data !== 'object' || data === null) return errors

  for (const field of CONTACT_FIELD_ORDER) {
    const messages = (data as Record<string, unknown>)[field]
    if (Array.isArray(messages) && typeof messages[0] === 'string') {
      errors[field] = messages[0]
    }
  }
  return errors
}
