const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200">
      <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-neutral-500">
        © {YEAR} Sicot Technology. Todos los derechos reservados.
      </div>
    </footer>
  )
}
