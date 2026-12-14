import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import { buttonStyles } from '@/components/ui/buttonStyles'

export default function CtaSection() {
  return (
    <section className="py-20">
      <Container>
        <div className="rounded-3xl bg-neutral-900 px-8 py-16 text-center sm:px-16">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-balance text-white">
            ¿Tienes un proceso que quieras ordenar o automatizar?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-neutral-300">
            Cuéntame tu caso y revisamos juntos cómo convertirlo en software.
          </p>
          <Link
            to="/contacto"
            className={buttonStyles(
              'primary',
              'mt-8 bg-white text-neutral-900 hover:bg-neutral-100',
            )}
          >
            Escríbeme
          </Link>
        </div>
      </Container>
    </section>
  )
}
