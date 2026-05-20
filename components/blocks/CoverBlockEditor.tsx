'use client'
import type { CoverBlock } from '@/lib/types'

interface Props { block: CoverBlock; onChange: (c: Partial<CoverBlock>) => void }

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[10px] uppercase tracking-[1.5px] text-white/30 font-semibold">{label}</label>
      {children}
    </div>
  )
}

const inputCls = "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"

export function CoverBlockEditor({ block, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <Field label="Event Name" id="cover-title">
          <input id="cover-title" type="text" className={inputCls} placeholder="Annual Leadership Summit 2025"
            value={block.title} onChange={e => onChange({ title: e.target.value })} />
        </Field>
      </div>
      <Field label="Event Date" id="cover-date">
        <input id="cover-date" type="date" className={inputCls}
          value={block.date} onChange={e => onChange({ date: e.target.value })} />
      </Field>
      <Field label="Guest Count" id="cover-guests">
        <input id="cover-guests" type="number" className={inputCls} placeholder="250"
          value={block.guests} onChange={e => onChange({ guests: e.target.value })} />
      </Field>
      <div className="col-span-2">
        <Field label="Venue" id="cover-venue">
          <input id="cover-venue" type="text" className={inputCls} placeholder="Riyadh Marriott Hotel"
            value={block.venue} onChange={e => onChange({ venue: e.target.value })} />
        </Field>
      </div>
      <div className="col-span-2">
        <Field label="Cover Image URL" id="cover-img">
          <input id="cover-img" type="url" className={inputCls} placeholder="https://... (or upload coming soon)"
            value={block.imageUrl ?? ''} onChange={e => onChange({ imageUrl: e.target.value || null })} />
        </Field>
      </div>
    </div>
  )
}
