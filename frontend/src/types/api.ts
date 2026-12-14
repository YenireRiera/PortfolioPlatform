export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export type TechCategory = 'language' | 'framework' | 'database' | 'tool'
export type TechLevel = 'learning' | 'comfortable' | 'proficient'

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
  status: 'in_progress' | 'completed'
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
