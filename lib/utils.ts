import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Block, BudgetBlock } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatSAR(amount: number): string {
  return new Intl.NumberFormat('en-SA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function calcBudget(block: BudgetBlock) {
  const subtotal = block.items.reduce((sum, item) => sum + item.amountSAR, 0)
  const vat = Math.round(subtotal * 0.15)
  const total = subtotal + vat
  return { subtotal, vat, total }
}

export function getProposalCover(blocks: Block[]): string | null {
  const cover = blocks.find((b) => b.type === 'cover') as import('./types').CoverBlock | undefined
  return cover?.imageUrl ?? null
}

export function getProposalTitle(blocks: Block[]): string {
  const cover = blocks.find((b) => b.type === 'cover') as import('./types').CoverBlock | undefined
  return cover?.title ?? 'Untitled Proposal'
}

export function nowInRiyadh(): string {
  return new Intl.DateTimeFormat('en-SA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Riyadh',
  }).format(new Date())
}

export function makeDefaultBlocks(): Block[] {
  return [
    {
      type: 'cover',
      id: crypto.randomUUID(),
      imageUrl: null,
      title: 'Event Name',
      date: '',
      venue: '',
      guests: '',
      clientName: '',
    },
    {
      type: 'text',
      id: crypto.randomUUID(),
      heading: 'Event Concept & Vision',
      body: 'Describe the theme, atmosphere, and creative direction of the event...',
    },
    {
      type: 'concepts',
      id: crypto.randomUUID(),
      cards: [
        { id: crypto.randomUUID(), imageUrl: null, title: 'Stage Design', description: 'Describe the stage concept...' },
        { id: crypto.randomUUID(), imageUrl: null, title: 'Entrance', description: 'Describe the entrance experience...' },
        { id: crypto.randomUUID(), imageUrl: null, title: 'Dining Experience', description: 'Describe the catering setup...' },
        { id: crypto.randomUUID(), imageUrl: null, title: 'Photo Moments', description: 'Describe the photo opportunities...' },
      ],
    },
    {
      type: 'budget',
      id: crypto.randomUUID(),
      showVatLine: true,
      items: [
        { id: crypto.randomUUID(), service: 'Venue Rental', vendor: '', amountSAR: 0 },
        { id: crypto.randomUUID(), service: 'Catering', vendor: '', amountSAR: 0 },
        { id: crypto.randomUUID(), service: 'AV & Stage', vendor: '', amountSAR: 0 },
        { id: crypto.randomUUID(), service: 'Event Management Fee', vendor: 'The Touch', amountSAR: 0 },
      ],
    },
    {
      type: 'notes',
      id: crypto.randomUUID(),
      content: '50% deposit required upon approval. Final headcount to be confirmed 7 days before event.',
    },
  ]
}
