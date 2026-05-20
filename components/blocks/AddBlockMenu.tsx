'use client'
import { useState } from 'react'
import { Plus, Image, Type, Grid2X2, LayoutGrid, DollarSign, FileText, Minus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { Block } from '@/lib/types'

interface Props { onAdd: (block: Block) => void }

const BLOCK_OPTIONS = [
  { type: 'text',     label: 'Vision / Text',     icon: Type,       desc: 'Event concept and narrative' },
  { type: 'concepts', label: 'Design Concepts',    icon: Grid2X2,    desc: 'Cards with images and descriptions' },
  { type: 'gallery',  label: 'Mood Gallery',       icon: LayoutGrid, desc: '1–3 photo grid' },
  { type: 'budget',   label: 'Budget Table',       icon: DollarSign, desc: 'Vendor quotes with VAT' },
  { type: 'notes',    label: 'Notes & Terms',      icon: FileText,   desc: 'Deposit terms and conditions' },
  { type: 'divider',  label: 'Divider',            icon: Minus,      desc: 'Visual separator' },
] as const

function makeBlock(type: Block['type']): Block {
  const id = crypto.randomUUID()
  switch (type) {
    case 'text':     return { type, id, heading: 'Section Title', body: 'Add your content here...' }
    case 'concepts': return { type, id, cards: [
      { id: crypto.randomUUID(), imageUrl: null, title: 'Concept 1', description: 'Describe this concept...' },
      { id: crypto.randomUUID(), imageUrl: null, title: 'Concept 2', description: 'Describe this concept...' },
    ]}
    case 'gallery':  return { type, id, images: [] }
    case 'budget':   return { type, id, showVatLine: true, items: [
      { id: crypto.randomUUID(), service: 'Service', vendor: '', amountSAR: 0 },
    ]}
    case 'notes':    return { type, id, content: 'Add your terms here...' }
    case 'divider':  return { type, id }
    default:         return { type: 'divider', id }
  }
}

export function AddBlockMenu({ onAdd }: Props) {
  const [open, setOpen] = useState(false)

  function handleAdd(type: Block['type']) {
    onAdd(makeBlock(type))
    setOpen(false)
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(o => !o)}
        className="w-full border-dashed"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Plus size={14} /> Add block
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            role="menu"
            className="absolute bottom-full mb-2 left-0 right-0 z-20 rounded-xl border border-white/10 bg-[#1a1a38] shadow-2xl overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-1 p-2" role="group" aria-label="Block types">
              {BLOCK_OPTIONS.map(({ type, label, icon: Icon, desc }) => (
                <button
                  key={type}
                  role="menuitem"
                  onClick={() => handleAdd(type as Block['type'])}
                  className="flex items-start gap-3 p-3 rounded-lg text-left hover:bg-white/5 transition-colors group/item cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center flex-shrink-0 opacity-70 group-hover/item:opacity-100 transition-opacity">
                    <Icon size={15} className="text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white/80 group-hover/item:text-white">{label}</div>
                    <div className="text-[11px] text-white/35">{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
