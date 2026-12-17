import { useLocation } from 'react-router-dom'

/** Muestra la ruta actual para poder comprobar la URL en los tests. */
export default function LocationDisplay() {
  const { pathname, search } = useLocation()
  return <div data-testid="location">{pathname + search}</div>
}
