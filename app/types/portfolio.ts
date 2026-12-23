export interface Project {
    id: string
    title: string
    category: string
    year: string
    summary: string
    role: string
    challenge: string
    approach: string
    outcome: string
    tags: string[]
    techStack: string[]
    demoUrl?: string
    href?: string
    images: { src: string; alt: string; label: string }[]
    draft?: boolean
}

export interface AboutPhoto {
    src: string
    alt: string
    caption: string
    draft?: boolean
}

export interface Experience {
    company: string
    role: string
    period: string
    description: string
    draft?: boolean
}