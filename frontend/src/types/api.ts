export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export type TechCategory = 'language' | 'framework' | 'database' | 'tool'
export type TechLevel = 'learning' | 'comfortable' | 'proficient'
export type ProjectStatus = 'in_progress' | 'completed'

export interface Technology {
  id: number
  name: string
  category: TechCategory
  level: TechLevel
  logo: string
  color: string
}

export interface Project {
  id: number
  title: string
  slug: string
  client: string
  main_image: string | null
  short_description: string
  technologies: Technology[]
  status: ProjectStatus
  featured: boolean
  created_at: string
}

export interface ProjectDetail extends Project {
  full_description: string
  problem: string
  goal: string
  solution: string
  result: string
  impact: string
  lessons_learned: string
  repo_url: string
  demo_url: string
}

export interface ServiceCategory {
  id: number
  name: string
  slug: string
  description: string
  active: boolean
}

export interface ServiceFeature {
  id: number
  name: string
}

export type ServiceTechnology = Pick<Technology, 'id' | 'name' | 'category'>

export interface Service {
  id: number
  category: ServiceCategory
  name: string
  slug: string
  icon: string
  short_description: string
  description: string
  process: string
  benefits: string
  target_audience: string
  features: ServiceFeature[]
  technologies: ServiceTechnology[]
  image: string | null
  featured: boolean
  active: boolean
  created_at: string
}

export interface ContactPayload {
  name: string
  email: string
  phone: string
  company: string
  service: number | null
  subject: string
  message: string
}
