'use client'
import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, sortableKeyboardCoordinates,
  verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { BlockEditor } from '@/components/blocks/BlockEditor'
import { AddBlockMenu } from '@/components/blocks/AddBlockMenu'
import type { Proposal, Block } from '@/lib/types'
import {
  ArrowLeft, ExternalLink, Copy, Eye, CheckCircle2,
} from 'lucide-react'

interface Props { proposal: Proposal }

export function ProposalBuilder({ proposal: initial }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [proposal, setProposal] = useState(initial)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // Debounced auto-save
  const save = useCallback(async (updated: Proposal) => {
    setSaveStatus('saving')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      await supabase.from('proposals').update({
        blocks: updated.blocks,
        internal_title: updated.internal_title,
        client_name: updated.client_name,
        event_name: updated.event_name,
        status: updated.status,
        updated_at: new Date().toISOString(),
      }).eq('id', updated.id)
      setSaveStatus('saved')
    }, 800)
  }, [supabase])

  function updateBlocks(blocks: Block[]) {
    const updated = { ...proposal, blocks }
    setProposal(updated)
    setSaveStatus('unsaved')
    save(updated)
  }

  function updateBlock(id: string, changes: Partial<Block>) {
    updateBlocks(proposal.blocks.map(b => b.id === id ? { ...b, ...changes } as Block : b))
  }

  function removeBlock(id: string) {
    updateBlocks(proposal.blocks.filter(b => b.id !== id))
  }

  function addBlock(block: Block) {
    updateBlocks([...proposal.blocks, block])
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = proposal.blocks.findIndex(b => b.id === active.id)
    const newIndex = proposal.blocks.findIndex(b => b.id === over.id)
    updateBlocks(arrayMove(proposal.blocks, oldIndex, newIndex))
  }

  async function markAsSent() {
    const updated = { ...proposal, status: 'sent' as const }
    setProposal(updated)
    await supabase.from('proposals').update({ status: 'sent' }).eq('id', proposal.id)
  }

  function copyClientLink() {
    navigator.clipboard.writeText(`${window.location.origin}/p/${proposal.id}`)
  }

  function openClientLink() {
    window.open(`${window.location.origin}/p/${proposal.id}`, '_blank')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 glass border-b border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard')}>
            <ArrowLeft size={15} /> Back
          </Button>

          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={proposal.internal_title}
              onChange={e => {
                const updated = { ...proposal, internal_title: e.target.value }
                setProposal(updated)
                save(updated)
              }}
              className="bg-transparent text-sm font-semibold text-white/80 focus:outline-none focus:text-white w-full max-w-[220px] truncate"
              placeholder="Proposal title..."
              aria-label="Internal proposal title"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Save indicator */}
            <span className="text-[11px] text-white/30 hidden sm:block">
              {saveStatus === 'saved' && '✓ Saved'}
              {saveStatus === 'saving' && 'Saving…'}
              {saveStatus === 'unsaved' && '●'}
            </span>

            <StatusBadge status={proposal.status} />

            {proposal.status === 'draft' && (
              <Button variant="outline" size="sm" onClick={markAsSent}>
                <CheckCircle2 size={13} /> Mark Sent
              </Button>
            )}

            <Button variant="outline" size="sm" onClick={copyClientLink} aria-label="Copy client link">
              <Copy size={13} /> Copy link
            </Button>

            <Button size="sm" onClick={openClientLink} aria-label="Preview client view">
              <Eye size={13} /> Preview
            </Button>
          </div>
        </div>
      </header>

      {/* Builder canvas */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        {/* Client name field */}
        <div className="mb-6 flex flex-col gap-2">
          <label className="text-[10px] uppercase tracking-[2px] text-white/30 font-semibold">Client / Company</label>
          <input
            type="text"
            value={proposal.client_name}
            onChange={e => {
              const updated = { ...proposal, client_name: e.target.value }
              setProposal(updated)
              save(updated)
            }}
            placeholder="e.g. Saudi Aramco — HR Division"
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
            aria-label="Client company name"
          />
        </div>

        {/* Block list with drag-and-drop */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={proposal.blocks.map(b => b.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col gap-3">
              {proposal.blocks.map(block => (
                <BlockEditor
                  key={block.id}
                  block={block}
                  onChange={(changes) => updateBlock(block.id, changes)}
                  onRemove={() => removeBlock(block.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {/* Add block menu */}
        <div className="mt-4">
          <AddBlockMenu onAdd={addBlock} />
        </div>

        {/* Share section */}
        <div className="mt-10 p-5 rounded-xl border border-white/[0.07] bg-white/[0.02]">
          <p className="text-xs uppercase tracking-[2px] text-white/30 font-semibold mb-3">Share with client</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs text-white/50 bg-white/5 rounded-lg px-3 py-2.5 truncate font-mono">
              {typeof window !== 'undefined' ? `${window.location.origin}/p/${proposal.id}` : `/p/${proposal.id}`}
            </code>
            <Button variant="outline" size="sm" onClick={copyClientLink}>
              <Copy size={13} /> Copy
            </Button>
            <Button size="sm" onClick={openClientLink}>
              <ExternalLink size={13} /> Open
            </Button>
          </div>
          <p className="text-[11px] text-white/25 mt-2">
            Anyone with this link can view and approve the proposal. No login required.
          </p>
        </div>
      </main>
    </div>
  )
}
