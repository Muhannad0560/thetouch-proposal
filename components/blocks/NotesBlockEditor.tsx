'use client'
import type { NotesBlock } from '@/lib/types'

interface Props { block: NotesBlock; onChange: (c: Partial<NotesBlock>) => void }

export function NotesBlockEditor({ block, onChange }: Props) {
  return (
    <textarea
      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors resize-none"
      rows={3}
      value={block.content}
      onChange={e => onChange({ content: e.target.value })}
      placeholder="50% deposit required upon approval. Final headcount to be confirmed 7 days before event."
      aria-label="Notes and terms"
    />
  )
}
