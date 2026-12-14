import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import { sendContactMessage } from '@/api/contact'
import { ApiError } from '@/api/client'
import { servicesQuery } from '@/api/queries'
import FormField from '@/components/ui/FormField'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { inputStyles } from '@/components/ui/formStyles'
import {
  CONTACT_FIELD_ORDER,
  EMPTY_CONTACT,
  contactErrorsFromApi,
  validateContact,
  type ContactErrors,
  type ContactValues,
} from './validation'

const GENERIC_ERROR = 'No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos.'
const THROTTLED_ERROR =
  'Has enviado varios mensajes seguidos. Espera un rato antes de intentarlo de nuevo.'

export default function ContactForm() {
  const [searchParams] = useSearchParams()
  const [values, setValues] = useState<ContactValues>(() => ({
    ...EMPTY_CONTACT,
    // Permite llegar desde una tarjeta de servicio con ese servicio ya elegido.
    service: searchParams.get('servicio') ?? '',
  }))
  const [errors, setErrors] = useState<ContactErrors>({})
  const [formError, setFormError] = useState('')

  const { data: services } = useQuery(servicesQuery)
  const serviceOptions = services?.results ?? []
  // Si el id de la URL no corresponde a un servicio real, se ignora.
  const selectedService = serviceOptions.some((service) => String(service.id) === values.service)
    ? values.service
    : ''

  const mutation = useMutation({ mutationFn: sendContactMessage })

  const setField = (field: keyof ContactValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const focusFirstError = (found: ContactErrors) => {
    const first = CONTACT_FIELD_ORDER.find((field) => found[field])
    if (first) document.getElementById(`contact-${first}`)?.focus()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    const found = validateContact(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      focusFirstError(found)
      return
    }

    mutation.mutate(
      {
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        company: values.company.trim(),
        service: selectedService ? Number(selectedService) : null,
        subject: values.subject.trim(),
        message: values.message.trim(),
      },
      {
        onError: (error) => {
          if (error instanceof ApiError && error.status === 400) {
            const serverErrors = contactErrorsFromApi(error.data)
            setErrors(serverErrors)
            if (Object.keys(serverErrors).length > 0) {
              focusFirstError(serverErrors)
              return
            }
          }
          setFormError(
            error instanceof ApiError && error.status === 429 ? THROTTLED_ERROR : GENERIC_ERROR,
          )
        },
      },
    )
  }

  const sendAnother = () => {
    mutation.reset()
    setValues(EMPTY_CONTACT)
    setErrors({})
    setFormError('')
  }

  if (mutation.isSuccess) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center"
      >
        <CircleCheck aria-hidden className="text-accent mx-auto size-10" />
        <h2 className="mt-4 text-xl font-semibold tracking-tight">¡Mensaje enviado!</h2>
        <p className="mt-2 text-neutral-600">
          Gracias por escribir. Revisaré tu mensaje y te responderé por correo.
        </p>
        <button type="button" onClick={sendAnother} className={buttonStyles('secondary', 'mt-6')}>
          Enviar otro mensaje
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-name" label="Nombre" required error={errors.name}>
          {(control) => (
            <input
              {...control}
              type="text"
              name="name"
              autoComplete="name"
              maxLength={150}
              value={values.name}
              onChange={(event) => setField('name', event.target.value)}
              className={inputStyles(Boolean(errors.name))}
            />
          )}
        </FormField>

        <FormField id="contact-email" label="Correo electrónico" required error={errors.email}>
          {(control) => (
            <input
              {...control}
              type="email"
              name="email"
              autoComplete="email"
              maxLength={254}
              value={values.email}
              onChange={(event) => setField('email', event.target.value)}
              className={inputStyles(Boolean(errors.email))}
            />
          )}
        </FormField>

        <FormField id="contact-phone" label="Teléfono" error={errors.phone}>
          {(control) => (
            <input
              {...control}
              type="tel"
              name="phone"
              autoComplete="tel"
              maxLength={30}
              value={values.phone}
              onChange={(event) => setField('phone', event.target.value)}
              className={inputStyles(Boolean(errors.phone))}
            />
          )}
        </FormField>

        <FormField id="contact-company" label="Empresa" error={errors.company}>
          {(control) => (
            <input
              {...control}
              type="text"
              name="company"
              autoComplete="organization"
              maxLength={150}
              value={values.company}
              onChange={(event) => setField('company', event.target.value)}
              className={inputStyles(Boolean(errors.company))}
            />
          )}
        </FormField>
      </div>

      {serviceOptions.length > 0 && (
        <FormField id="contact-service" label="Servicio de interés" error={errors.service}>
          {(control) => (
            <select
              {...control}
              name="service"
              value={selectedService}
              onChange={(event) => setField('service', event.target.value)}
              className={inputStyles(Boolean(errors.service))}
            >
              <option value="">Aún no lo sé</option>
              {serviceOptions.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
      )}

      <FormField id="contact-subject" label="Asunto" required error={errors.subject}>
        {(control) => (
          <input
            {...control}
            type="text"
            name="subject"
            maxLength={200}
            value={values.subject}
            onChange={(event) => setField('subject', event.target.value)}
            className={inputStyles(Boolean(errors.subject))}
          />
        )}
      </FormField>

      <FormField id="contact-message" label="Mensaje" required error={errors.message}>
        {(control) => (
          <textarea
            {...control}
            name="message"
            rows={6}
            value={values.message}
            onChange={(event) => setField('message', event.target.value)}
            className={inputStyles(Boolean(errors.message))}
          />
        )}
      </FormField>

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className={buttonStyles(
          'primary',
          'w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto',
        )}
      >
        {mutation.isPending ? 'Enviando…' : 'Enviar mensaje'}
      </button>
    </form>
  )
}
