import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Página no encontrada')

  return (
    <section className="py-16">
      <Container className="space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Página no encontrada</h1>
        <p className="text-neutral-600">La dirección que buscas no existe o fue movida.</p>
        <Link to="/" className={buttonStyles('primary')}>
          Volver al inicio
        </Link>
      </Container>
    </section>
  )
}
