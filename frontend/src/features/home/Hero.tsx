import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import { buttonStyles } from '@/components/ui/buttonStyles'

export default function Hero() {
  return (
    <section className="border-b border-neutral-200">
      <Container className="py-24 sm:py-32">
        <p className="text-accent text-sm font-medium">Sicot Technology</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Software a la medida que resuelve problemas reales.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-neutral-600">
          Diseño y desarrollo aplicaciones web con Django y React: claras de usar, sólidas por
          dentro y pensadas para que tu operación sea más ordenada.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/proyectos" className={buttonStyles('primary')}>
            Ver proyectos
          </Link>
          <Link to="/contacto" className={buttonStyles('secondary')}>
            Hablemos
          </Link>
        </div>
      </Container>
    </section>
  )
}
