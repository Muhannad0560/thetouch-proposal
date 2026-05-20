'use client'
import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { formatSAR, calcBudget, nowInRiyadh } from '@/lib/utils'
import type { Proposal, Block, CoverBlock, TextBlock, ConceptsBlock, GalleryBlock, BudgetBlock, NotesBlock } from '@/lib/types'
import { CheckCircle2, ChevronLeft, ChevronRight, X, Share2 } from 'lucide-react'

interface Props { proposal: Proposal }

// ─── Presentation mode ────────────────────────────────────────────────────────

function buildSlides(blocks: Block[]): Array<{ title: string; body: string; imageUrl?: string | null }> {
  const slides: Array<{ title: string; body: string; imageUrl?: string | null }> = []
  for (const block of blocks) {
    if (block.type === 'cover') {
      slides.push({ title: block.title, body: `${block.date ? `📅 ${block.date}` : ''}  ${block.venue ? `📍 ${block.venue}` : ''}  ${block.guests ? `👥 ${block.guests} Guests` : ''}`.trim(), imageUrl: block.imageUrl })
    } else if (block.type === 'text') {
      slides.push({ title: block.heading, body: block.body })
    } else if (block.type === 'concepts') {
      for (const card of block.cards) {
        slides.push({ title: card.title, body: card.description, imageUrl: card.imageUrl })
      }
    } else if (block.type === 'budget') {
      const { total } = calcBudget(block)
      slides.push({ title: 'Investment', body: `Total: SAR ${formatSAR(total)} (incl. VAT)\n\nThis covers all services and vendor coordination managed by The Touch.` })
    }
  }
  return slides
}

function PresentationMode({ blocks, onClose }: { blocks: Block[]; onClose: () => void }) {
  const slides = buildSlides(blocks)
  const [current, setCurrent] = useState(0)
  const slide = slides[current]

  const prev = useCallback(() => setCurrent(c => Math.max(0, c - 1)), [])
  const next = useCallback(() => setCurrent(c => Math.min(slides.length - 1, c + 1)), [slides.length])

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next()
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev()
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [next, prev, onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Presentation mode"
      className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center"
    >
      {/* Logo */}
      <div className="absolute top-6 left-8">
        <Logo size={24} />
      </div>

      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-5 right-6 text-white/30 hover:text-white transition-colors p-2"
        aria-label="Exit presentation"
      >
        <X size={20} />
      </button>

      {/* Slide */}
      <div className="max-w-3xl w-full px-8 text-center" key={current} aria-live="polite">
        {slide.imageUrl && (
          <div className="relative w-full max-w-lg mx-auto h-64 mb-8 rounded-2xl overflow-hidden">
            <Image src={slide.imageUrl} alt={slide.title} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        )}
        {!slide.imageUrl && (
          <div className="w-20 h-20 rounded-2xl gradient-bg mx-auto mb-8 flex items-center justify-center opacity-60">
            <span className="text-3xl">✦</span>
          </div>
        )}
        <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight">{slide.title}</h2>
        <p className="text-white/60 text-base md:text-lg leading-relaxed max-w-xl mx-auto whitespace-pre-line">{slide.body}</p>
      </div>

      {/* Navigation */}
      <nav className="absolute bottom-8 flex items-center gap-4" aria-label="Slide navigation">
        <button
          onClick={prev}
          disabled={current === 0}
          className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 disabled:opacity-30 transition-all"
          aria-label="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="text-xs text-white/30 tabular-nums" aria-live="polite">
          {current + 1} / {slides.length}
        </span>
        <button
          onClick={next}
          disabled={current === slides.length - 1}
          className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 disabled:opacity-30 transition-all"
          aria-label="Next slide"
        >
          <ChevronRight size={20} />
        </button>
      </nav>
    </div>
  )
}

// ─── Block renderers ──────────────────────────────────────────────────────────

function CoverRenderer({ block }: { block: CoverBlock }) {
  return (
    <div className="relative overflow-hidden min-h-[260px] flex flex-col justify-end">
      {block.imageUrl ? (
        <Image src={block.imageUrl} alt={block.title} fill className="object-cover" priority sizes="700px" />
      ) : (
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,#1e1040,#2d0a50 50%,#3a0a30)' }} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#12122A] via-[#12122A]/40 to-transparent" />
      <div className="relative px-8 pb-8 pt-16">
        <p className="text-[10px] uppercase tracking-[3px] text-white/40 mb-2 flex items-center gap-2">
          <span className="inline-block w-4 h-0.5 gradient-bg rounded" />
          Event Proposal
        </p>
        <h1 className="text-3xl font-black leading-tight mb-4">{block.title}</h1>
        <div className="flex flex-wrap gap-2">
          {block.date && <span className="chip">📅 {block.date}</span>}
          {block.venue && <span className="chip">📍 {block.venue}</span>}
          {block.guests && <span className="chip">👥 {block.guests} Guests</span>}
        </div>
      </div>
    </div>
  )
}

function TextRenderer({ block }: { block: TextBlock }) {
  return (
    <div className="px-8 py-7 border-b border-white/[0.06]">
      <p className="text-[10px] uppercase tracking-[2.5px] text-white/30 font-semibold mb-3">{block.heading}</p>
      <p className="text-white/70 text-sm leading-relaxed">{block.body}</p>
    </div>
  )
}

function ConceptsRenderer({ block }: { block: ConceptsBlock }) {
  return (
    <div className="px-8 py-7 border-b border-white/[0.06]">
      <p className="text-[10px] uppercase tracking-[2.5px] text-white/30 font-semibold mb-4">Design Concepts</p>
      <div className="grid grid-cols-2 gap-3">
        {block.cards.map(card => (
          <div key={card.id} className="rounded-xl border border-white/[0.07] bg-white/[0.03] overflow-hidden">
            {card.imageUrl ? (
              <div className="relative h-28">
                <Image src={card.imageUrl} alt={card.title} fill className="object-cover" sizes="300px" />
              </div>
            ) : (
              <div className="h-20 gradient-bg opacity-20 flex items-center justify-center text-2xl">✦</div>
            )}
            <div className="p-3">
              <p className="font-semibold text-sm mb-1">{card.title}</p>
              <p className="text-white/45 text-xs leading-relaxed">{card.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function GalleryRenderer({ block }: { block: GalleryBlock }) {
  if (!block.images.filter(Boolean).length) return null
  const imgs = block.images.filter(Boolean)
  return (
    <div className="px-8 py-7 border-b border-white/[0.06]">
      <p className="text-[10px] uppercase tracking-[2.5px] text-white/30 font-semibold mb-4">Mood &amp; Atmosphere</p>
      <div className={`grid gap-2 ${imgs.length > 1 ? 'grid-cols-[2fr_1fr]' : 'grid-cols-1'}`}>
        {imgs.map((url, i) => (
          <div key={i} className={`relative rounded-xl overflow-hidden ${i === 0 ? 'h-48' : 'h-[90px]'}`}>
            <Image src={url} alt={`Mood image ${i + 1}`} fill className="object-cover" sizes="400px" />
          </div>
        ))}
      </div>
    </div>
  )
}

function BudgetRenderer({ block }: { block: BudgetBlock }) {
  const { subtotal, vat, total } = calcBudget(block)
  return (
    <div className="px-8 py-7 border-b border-white/[0.06]">
      <p className="text-[10px] uppercase tracking-[2.5px] text-white/30 font-semibold mb-4">Budget Breakdown</p>
      <table className="w-full" role="table" aria-label="Budget breakdown">
        <tbody>
          {block.items.map(item => (
            <tr key={item.id} className="border-b border-white/[0.05]">
              <td className="py-2.5 text-sm font-medium">{item.service}</td>
              <td className="py-2.5 text-xs text-white/35 px-2 hidden sm:table-cell">{item.vendor}</td>
              <td className="py-2.5 text-sm text-right tabular-nums">SAR&nbsp;{formatSAR(item.amountSAR)}</td>
            </tr>
          ))}
          <tr className="border-t border-white/10">
            <td colSpan={2} className="pt-3 pb-1 text-xs text-white/35">Subtotal</td>
            <td className="pt-3 pb-1 text-xs text-right tabular-nums text-white/35">SAR&nbsp;{formatSAR(subtotal)}</td>
          </tr>
          {block.showVatLine && (
            <tr>
              <td colSpan={2} className="py-1 text-xs text-white/35">VAT (15%)</td>
              <td className="py-1 text-xs text-right tabular-nums text-white/35">SAR&nbsp;{formatSAR(vat)}</td>
            </tr>
          )}
          <tr>
            <td colSpan={2} className="pt-2 text-base font-black">Total</td>
            <td className="pt-2 text-right tabular-nums font-black text-lg gradient-text">SAR&nbsp;{formatSAR(total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function NotesRenderer({ block }: { block: NotesBlock }) {
  return (
    <div className="px-8 py-7 border-b border-white/[0.06]">
      <p className="text-[10px] uppercase tracking-[2.5px] text-white/30 font-semibold mb-3">Terms &amp; Notes</p>
      <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-4 text-sm text-white/60 leading-relaxed" role="note">
        {block.content}
      </div>
    </div>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'cover':    return <CoverRenderer block={block} />
    case 'text':     return <TextRenderer block={block} />
    case 'concepts': return <ConceptsRenderer block={block} />
    case 'gallery':  return <GalleryRenderer block={block} />
    case 'budget':   return <BudgetRenderer block={block} />
    case 'notes':    return <NotesRenderer block={block} />
    case 'divider':  return <hr className="border-white/[0.06] mx-8" />
    default:         return null
  }
}

// ─── Main view ────────────────────────────────────────────────────────────────

export function ProposalView({ proposal }: Props) {
  const supabase = createClient()
  const [presenting, setPresenting] = useState(false)
  const [approved, setApproved] = useState(!!proposal.approved_at)
  const [approvedAt, setApprovedAt] = useState(proposal.approved_at)
  const [approving, setApproving] = useState(false)

  const isExpired = proposal.expires_at && new Date(proposal.expires_at) < new Date()

  async function handleApprove() {
    if (approved || approving) return
    setApproving(true)
    const now = new Date().toISOString()
    await supabase.from('proposals').update({ status: 'approved', approved_at: now }).eq('id', proposal.id)
    setApproved(true)
    setApprovedAt(now)
    setApproving(false)
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: 'Event Proposal — The Touch', url: window.location.href })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <>
      {presenting && (
        <PresentationMode blocks={proposal.blocks} onClose={() => setPresenting(false)} />
      )}

      <div className="min-h-screen" style={{ paddingBottom: 'env(safe-area-inset-bottom, 32px)' }}>
        {/* Sticky header */}
        <header className="sticky top-0 z-20 glass border-b border-white/[0.06]">
          <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
            <Logo size={24} />
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleShare} aria-label="Share proposal">
                <Share2 size={14} />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPresenting(true)}>
                ▶ Present
              </Button>
            </div>
          </div>
        </header>

        {/* Proposal blocks */}
        <div className="max-w-2xl mx-auto">
          {proposal.blocks.map(block => (
            <div key={block.id} className="animate-fade-up">
              <BlockView block={block} />
            </div>
          ))}
        </div>

        {/* Client name line */}
        {proposal.client_name && (
          <p className="max-w-2xl mx-auto px-8 pt-2 text-xs text-white/25">
            Prepared for: <span className="text-white/40 font-medium">{proposal.client_name}</span>
          </p>
        )}

        {/* CTA */}
        <div className="max-w-2xl mx-auto px-8 pt-8 pb-12">
          {isExpired ? (
            <div className="text-center py-6 text-white/35 text-sm">
              This proposal has expired. Please contact The Touch for an updated version.
            </div>
          ) : approved ? (
            <div
              className="flex items-center justify-center gap-3 w-full py-4 rounded-xl border border-green-500/20 bg-green-500/10 text-green-400 font-semibold"
              role="status"
              aria-live="polite"
            >
              <CheckCircle2 size={18} />
              Approved — {approvedAt ? new Intl.DateTimeFormat('en-SA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Riyadh' }).format(new Date(approvedAt)) : ''}
            </div>
          ) : (
            <button
              onClick={handleApprove}
              disabled={approving}
              className="w-full py-4 rounded-xl gradient-bg text-white font-bold text-base tracking-wide transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 touch-manipulation"
              aria-label="Approve this event proposal"
            >
              {approving ? 'Recording approval…' : '✓  Approve this Proposal'}
            </button>
          )}
          <p className="text-center text-[11px] text-white/25 mt-3">
            Your approval is recorded with a timestamp. No account needed.
          </p>
        </div>

        {/* Footer */}
        <footer className="max-w-2xl mx-auto px-8 pb-6 flex justify-between items-center border-t border-white/[0.05] pt-5">
          <span className="text-xs font-bold gradient-text">THE TOUCH</span>
          <span className="text-xs text-white/25">Riyadh, Saudi Arabia</span>
        </footer>
      </div>

      <style jsx global>{`
        .chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 12px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 9999px;
          font-size: 11px;
          color: rgba(255,255,255,0.65);
          backdrop-filter: blur(8px);
        }
      `}</style>
    </>
  )
}
