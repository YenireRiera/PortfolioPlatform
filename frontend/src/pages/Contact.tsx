import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import ContactForm from '@/features/contact/ContactForm'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function Contact() {
  useDocumentTitle('Contacto')

  return (
    <section className="py-16">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
          <div>
            <SectionHeading
              eyebrow="Contacto"
              title="Cuéntame tu caso"
              description="Describe el proceso que quieres ordenar o la idea que tienes. Cuanto más contexto me des, mejor podré orientarte."
            />
          </div>
          <ContactForm />
        </div>
      </Container>
    </section>
  )
}
