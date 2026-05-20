'use client'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { ConceptsBlock, ConceptCard } from '@/lib/types'

interface Props { block: ConceptsBlock; onChange: (c: Partial<ConceptsBlock>) => void }

const inputCls = "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors w-full"

export function ConceptsBlockEditor({ block, onChange }: Props) {
  function updateCard(id: string, changes: Partial<ConceptCard>) {
    onChange({ cards: block.cards.map(c => c.id === id ? { ...c, ...changes } : c) })
  }

  function addCard() {
    onChange({ cards: [...block.cards, { id: crypto.randomUUID(), imageUrl: null, title: 'New Concept', description: '' }] })
  }

  function removeCard(id: string) {
    onChange({ cards: block.cards.filter(c => c.id !== id) })
  }

  return (
    <div className="flex flex-col gap-4">
      {block.cards.map((card, i) => (
        <div key={card.id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[1.5px] text-white/25 font-semibold">Card {i + 1}</span>
            <Button variant="danger" size="sm" onClick={() => removeCard(card.id)} aria-label={`Remove card ${i + 1}`}>
              <Trash2 size={12} />
            </Button>
          </div>
          <input type="text" className={inputCls} placeholder="Stage Design" value={card.title}
            onChange={e => updateCard(card.id, { title: e.target.value })} aria-label={`Card ${i + 1} title`} />
          <textarea className={`${inputCls} resize-none`} rows={2} placeholder="Describe this concept..."
            value={card.description} onChange={e => updateCard(card.id, { description: e.target.value })}
            aria-label={`Card ${i + 1} description`} />
          <input type="url" className={inputCls} placeholder="Image URL (upload coming soon)"
            value={card.imageUrl ?? ''} onChange={e => updateCard(card.id, { imageUrl: e.target.value || null })}
            aria-label={`Card ${i + 1} image URL`} />
        </div>
      ))}
      {block.cards.length < 8 && (
        <Button variant="outline" size="sm" onClick={addCard} className="border-dashed">
          <Plus size={13} /> Add concept card
        </Button>
      )}
    </div>
  )
}
