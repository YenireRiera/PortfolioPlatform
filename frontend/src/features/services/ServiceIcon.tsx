import { createElement } from 'react'
import {
  Boxes,
  Code,
  Database,
  Globe,
  Settings,
  Smartphone,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react'

// El campo `icon` del servicio guarda nombres tipo "fa-code". Se traducen a íconos de lucide.
const ICONS: Record<string, LucideIcon> = {
  'fa-code': Code,
  'fa-globe': Globe,
  'fa-mobile': Smartphone,
  'fa-database': Database,
  'fa-cogs': Settings,
  'fa-gears': Settings,
}

export default function ServiceIcon({ name, ...props }: { name: string } & LucideProps) {
  return createElement(ICONS[name] ?? Boxes, props)
}
