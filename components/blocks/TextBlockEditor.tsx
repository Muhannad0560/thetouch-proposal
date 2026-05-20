'use client'
import type { TextBlock } from '@/lib/types'

interface Props { block: TextBlock; onChange: (c: Partial<TextBlock>) => void }

const inputCls = "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors w-full"

export function TextBlockEditor({ block, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <label htmlFor={`text-heading-${block.id}`} className="text-[10px] uppercase tracking-[1.5px] text-white/30 font-semibold block mb-1.5">Heading</label>
        <input
          id={`text-heading-${block.id}`}
          type="text"
          className={inputCls}
          value={block.heading}
          onChange={e => onChange({ heading: e.target.value })}
          placeholder="Section heading..."
        />
      </div>
      <div>
        <label htmlFor={`text-body-${block.id}`} className="text-[10px] uppercase tracking-[1.5px] text-white/30 font-semibold block mb-1.5">Body</label>
        <textarea
          id={`text-body-${block.id}`}
          className={`${inputCls} resize-none`}
          rows={4}
          value={block.body}
          onChange={e => onChange({ body: e.target.value })}
          placeholder="Describe the event concept, theme, or creative direction..."
        />
      </div>
    </div>
  )
}
