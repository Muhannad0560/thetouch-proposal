'use client'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { CoverBlockEditor } from './CoverBlockEditor'
import { TextBlockEditor } from './TextBlockEditor'
import { ConceptsBlockEditor } from './ConceptsBlockEditor'
import { BudgetBlockEditor } from './BudgetBlockEditor'
import { NotesBlockEditor } from './NotesBlockEditor'
import { GalleryBlockEditor } from './GalleryBlockEditor'
import type { Block } from '@/lib/types'

interface Props {
  block: Block
  onChange: (changes: Partial<Block>) => void
  onRemove: () => void
}

const BLOCK_LABELS: Record<Block['type'], string> = {
  cover: 'Cover',
  text: 'Vision / Text',
  concepts: 'Design Concepts',
  gallery: 'Mood Gallery',
  budget: 'Budget',
  notes: 'Notes & Terms',
  divider: 'Divider',
}

export function BlockEditor({ block, onChange, onRemove }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: block.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="block-wrapper group relative rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12] transition-colors"
    >
      {/* Block toolbar */}
      <div className="flex items-center gap-1 px-3 pt-3 pb-1">
        <button
          className="drag-handle p-1 rounded text-white/30 hover:text-white/60 touch-none"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder block"
        >
          <GripVertical size={15} />
        </button>
        <span className="text-[10px] uppercase tracking-[2px] text-white/25 font-semibold flex-1">
          {BLOCK_LABELS[block.type]}
        </span>
        {block.type !== 'cover' && (
          <Button
            variant="ghost" size="sm"
            onClick={onRemove}
            aria-label={`Remove ${BLOCK_LABELS[block.type]} block`}
            className="opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={13} />
          </Button>
        )}
      </div>

      {/* Block content */}
      <div className="px-4 pb-4">
        {block.type === 'cover'    && <CoverBlockEditor    block={block} onChange={onChange} />}
        {block.type === 'text'     && <TextBlockEditor     block={block} onChange={onChange} />}
        {block.type === 'concepts' && <ConceptsBlockEditor block={block} onChange={onChange} />}
        {block.type === 'gallery'  && <GalleryBlockEditor  block={block} onChange={onChange} />}
        {block.type === 'budget'   && <BudgetBlockEditor   block={block} onChange={onChange} />}
        {block.type === 'notes'    && <NotesBlockEditor    block={block} onChange={onChange} />}
        {block.type === 'divider'  && (
          <div className="h-px bg-white/10 my-2" aria-hidden="true" />
        )}
      </div>
    </div>
  )
}
