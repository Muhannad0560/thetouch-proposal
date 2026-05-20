// ─── Block Types ──────────────────────────────────────────────────────────────

export type BlockType =
  | 'cover'
  | 'text'
  | 'concepts'
  | 'gallery'
  | 'budget'
  | 'notes'
  | 'divider'

export interface CoverBlock {
  type: 'cover'
  id: string
  imageUrl: string | null
  title: string
  date: string
  venue: string
  guests: string
  clientName: string
}

export interface TextBlock {
  type: 'text'
  id: string
  heading: string
  body: string
}

export interface ConceptCard {
  id: string
  imageUrl: string | null
  title: string
  description: string
}

export interface ConceptsBlock {
  type: 'concepts'
  id: string
  cards: ConceptCard[]
}

export interface GalleryBlock {
  type: 'gallery'
  id: string
  images: string[]
}

export interface LineItem {
  id: string
  service: string
  vendor: string
  amountSAR: number
}

export interface BudgetBlock {
  type: 'budget'
  id: string
  items: LineItem[]
  showVatLine: boolean
}

export interface NotesBlock {
  type: 'notes'
  id: string
  content: string
}

export interface DividerBlock {
  type: 'divider'
  id: string
}

export type Block =
  | CoverBlock
  | TextBlock
  | ConceptsBlock
  | GalleryBlock
  | BudgetBlock
  | NotesBlock
  | DividerBlock

// ─── Proposal ────────────────────────────────────────────────────────────────

export type ProposalStatus = 'draft' | 'sent' | 'approved'

export interface Proposal {
  id: string
  internal_title: string
  client_name: string
  event_name: string
  blocks: Block[]
  status: ProposalStatus
  approved_at: string | null
  expires_at: string | null
  created_at: string
  updated_at: string
  user_id: string
}

// ─── Account Settings ─────────────────────────────────────────────────────────

export interface AccountSettings {
  logo_url: string | null
  accent_from: string
  accent_to: string
  company_name: string
  show_branding: boolean
}
