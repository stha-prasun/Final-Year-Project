export type Role = 'ADMIN'

export type User = {
  id: string
  email: string
  name: string
  role: Role
}

export type PageStatus = 'draft' | 'published'

export type PageElementType = 'heading' | 'text' | 'button' | 'box' | 'image'

export type PageElement = {
  id: string
  type: PageElementType
  text: string
  x: number
  y: number
  width: number
  height: number
  backgroundColor: string | null
  textColor: string | null
  borderColor: string | null
  borderWidth: number | null
  cornerRadius: number | null
  src: string | null
  alt: string | null
  href: string | null
  createdAt: string
  updatedAt: string
}

export type PageListItem = {
  id: string
  title: string
  slug: string
  description: string
  metaTitle: string
  metaDescription: string
  status: PageStatus
  noindex: boolean
  canvasWidth: number
  canvasHeight: number
  canvasBackground: string
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export type Page = PageListItem & {
  elements: PageElement[]
}
