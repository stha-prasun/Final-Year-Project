export type Role = 'ADMIN'

export type User = {
  id: string
  email: string
  name: string
  role: Role
}

export type PageStatus = 'draft' | 'published'

export type PageElementType =
  | 'heading'
  | 'text'
  | 'button'
  | 'box'
  | 'image'
  | 'collection'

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
  contentTypeId: string | null
  layout: string | null
  columns: number | null
  limit: number | null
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

export type CanvasElement = {
  id: string
  type: PageElementType
  text: string
  x: number
  y: number
  width: number
  height: number
  mobileX?: number | null
  mobileY?: number | null
  mobileWidth?: number | null
  mobileHeight?: number | null
  backgroundColor?: string | null
  textColor?: string | null
  borderColor?: string | null
  borderWidth?: number | null
  cornerRadius?: number | null
  src?: string | null
  alt?: string | null
  href?: string | null
  contentTypeId?: string | null
  layout?: string | null
  columns?: number | null
  limit?: number | null
}

export type ContentFieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'number'
  | 'date'
  | 'boolean'
  | 'select'
  | 'email'
  | 'url'
  | 'image'

export type ContentField = {
  id: string
  label: string
  slug: string
  type: ContentFieldType
  required: boolean
  options: string[] | null
  sortOrder: number
}

export type ContentType = {
  id: string
  name: string
  slug: string
  createdAt: string
  updatedAt: string
  fields: ContentField[]
}

export type ContentEntry = {
  id: string
  contentTypeId: string
  title: string
  slug: string
  status: 'draft' | 'published'
  data: Record<string, unknown>
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export type PageCreateInput = {
  title: string
  slug: string
  description: string
  metaTitle: string
  metaDescription: string
  status: PageStatus
  noindex: boolean
}

export type NavbarItemType = 'link' | 'drop' | 'btn'

export type NavbarKid = {
  label: string
  url: string
}

export type NavbarItem = {
  id: number
  type: NavbarItemType
  label: string
  url?: string
  sortOrder: number
  kids?: NavbarKid[]
}

export type Navbar = {
  brand: string
  logo: string
  align: 'flex-start' | 'center' | 'flex-end'
  bg: string
  fg: string
  accent: string
  items: NavbarItem[]
}

export type BackupCounts = {
  pages: number
  contentTypes: number
  contentEntries: number
  navbarItems: number
}

export type BackupStatus = {
  lastBackupAt: string | null
  counts: BackupCounts
}

export type BackupRestoreSummary = BackupCounts & {
  restoredAt: string
}
