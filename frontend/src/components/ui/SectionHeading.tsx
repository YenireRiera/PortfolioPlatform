interface Props {
  eyebrow?: string
  title: string
  description?: string
}

export default function SectionHeading({ eyebrow, title, description }: Props) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="text-sm font-medium text-accent">{eyebrow}</p>}
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance">{title}</h2>
      {description && <p className="mt-4 text-neutral-600">{description}</p>}
    </div>
  )
}
